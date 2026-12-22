import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { getClassroomClient } from "./classroomClient.js";
import { runTool } from "./toolHelpers.js";
import { allTools } from "./tools/index.js";
import { looksLikeJwt, protectedResourceMetadata, protectedResourceMetadataPath, verifyOidcToken, wwwAuthenticateHeader } from "./oidcAuth.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";

/**
 * Streamable-HTTP transport for remote MCP clients. Requires a bearer token on
 * every request - once Google credentials are configured, this process can act
 * on a real Classroom account.
 */
const PORT = Number(process.env.PORT ?? 8420);
const TOKEN = process.env.MCP_HTTP_TOKEN;

if (!TOKEN) {
  console.error("MCP_HTTP_TOKEN is not set. Refusing to start an unauthenticated public HTTP server.");
  process.exit(1);
}

// Per-session transports keyed by the Mcp-Session-Id header. The SDK requires
// one transport AND one server instance per client session — sharing a single
// transport means the first client to initialize owns it and every later client
// is rejected with "Server already initialized"; a single McpServer likewise
// refuses to connect() twice ("Already connected to a transport"). Each client
// now gets its own pair; stateless requests (no session id) are rejected per
// the MCP spec.
const transports = new Map<string, StreamableHTTPServerTransport>();

function buildMcpServer(): McpServer {
  const server = new McpServer({ name: "google-classroom-mcp", version: "1.0.0" });
  for (const tool of allTools) {
    server.registerTool(
      tool.name,
      { description: tool.description, inputSchema: tool.inputShape },
      async (args) =>
        runTool(async () => {
          const classroom = await getClassroomClient();
          return tool.handler(classroom, args);
        }),
    );
  }
  return server;
}

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      try {
        resolve(raw ? JSON.parse(raw) : undefined);
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

async function handleMcpRequest(req: IncomingMessage, res: ServerResponse) {
  const sessionId = req.headers["mcp-session-id"] as string | undefined;
  let transport = sessionId ? transports.get(sessionId) : undefined;

  if (!transport) {
    if (sessionId) {
      // Client presented a session ID this process doesn't recognize - almost
      // always because the server restarted since that session was minted
      // (the transports map is in-memory only). Per the MCP Streamable HTTP
      // spec this must be 404, not 400: a spec-compliant client treats 404 as
      // "reinitialize" and transparently opens
      // a fresh session, whereas 400 looks like a fatal error and surfaces as
      // a broken/disconnected connector even though the underlying OAuth
      // grant is still valid.
      res.writeHead(404, { "content-type": "application/json" }).end(
        JSON.stringify({ error: "session_not_found", message: "Unknown Mcp-Session-Id; reinitialize." }),
      );
      return;
    }
    // New session: only an initialize may create one. The body must be
    // parsed to check that, then handed to the transport pre-consumed.
    const parsedBody = await readJsonBody(req);
    if (!isInitializeRequest(parsedBody)) {
      res.writeHead(400, { "content-type": "application/json" }).end(
        JSON.stringify({ error: "bad_request", message: "Missing or invalid Mcp-Session-Id; initialize first." }),
      );
      return;
    }
    transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
      onsessionclosed: (id) => {
        transports.delete(id);
      },
    });
    await buildMcpServer().connect(transport);
    // The SDK assigns transport.sessionId while processing the initialize,
    // so registration must happen AFTER this first handleRequest returns.
    await transport.handleRequest(req, res, parsedBody);
    if (transport.sessionId) {
      transports.set(transport.sessionId, transport);
    }
    return;
  }
  await transport.handleRequest(req, res);
}

function isStaticToken(header: string): boolean {
  const expected = `Bearer ${TOKEN}`;
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Accepts either the static MCP_HTTP_TOKEN (for clients that can set a fixed
 * header) or a bearer JWT issued by the OIDC provider configured in
 * oidcAuth.ts (for OAuth-capable MCP clients).
 */
async function isAuthorized(req: IncomingMessage): Promise<boolean> {
  const header = req.headers.authorization ?? "";
  if (isStaticToken(header)) return true;

  const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : "";
  if (token && looksLikeJwt(token)) return verifyOidcToken(token);
  return false;
}

function logRequest(req: IncomingMessage, outcome: string) {
  const ua = req.headers["user-agent"] ?? "-";
  const hasAuthHeader = req.headers.authorization ? "present" : "absent";
  console.error(`[req] ${req.method} ${req.url} auth=${hasAuthHeader} outcome=${outcome} ua="${ua}"`);
}

async function handleRequest(req: IncomingMessage, res: ServerResponse) {
  if (req.url === "/healthz") {
    res.writeHead(200, { "content-type": "text/plain" }).end("ok");
    return;
  }
  if (req.url === protectedResourceMetadataPath) {
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(protectedResourceMetadata));
    return;
  }
  if (!(await isAuthorized(req))) {
    logRequest(req, "401");
    res
      .writeHead(401, { "content-type": "application/json", "www-authenticate": wwwAuthenticateHeader() })
      .end(JSON.stringify({ error: "unauthorized" }));
    return;
  }
  logRequest(req, "authorized");
  await handleMcpRequest(req, res);
}

const httpServer = createServer((req, res) => {
  handleRequest(req, res).catch((error) => {
    console.error("Unhandled error handling request:", error);
    if (!res.headersSent) {
      res.writeHead(500, { "content-type": "application/json" }).end(JSON.stringify({ error: "internal_error" }));
    }
  });
});

httpServer.listen(PORT, "127.0.0.1", () => {
  console.error(`google-classroom-mcp: ${allTools.length} tools, HTTP transport listening on 127.0.0.1:${PORT}/mcp`);
});
