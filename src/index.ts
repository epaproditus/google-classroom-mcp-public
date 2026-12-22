import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { getClassroomClient } from "./classroomClient.js";
import { runTool } from "./toolHelpers.js";
import { allTools } from "./tools/index.js";

const server = new McpServer({
  name: "google-classroom-mcp",
  version: "1.0.0",
});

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

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`google-classroom-mcp: ${allTools.length} tools registered, listening on stdio`);
}

main().catch((error) => {
  console.error("Fatal error starting google-classroom-mcp:", error);
  process.exit(1);
});
