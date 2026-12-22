import { createServer } from "node:http";
import { google } from "googleapis";
import { SCOPES } from "./auth.js";

/**
 * One-time helper: runs the OAuth2 loopback flow to mint a refresh token for
 * GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET. Register an "OAuth 2.0 Client ID"
 * of type "Desktop app" (or a Web app client with this redirect URI added)
 * in Google Cloud Console, then run:
 *
 *   GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... npm run authorize
 */
const PORT = 8765;
const REDIRECT_URI = `http://localhost:${PORT}/oauth2callback`;

async function main() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    console.error("Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET before running this script.");
    process.exit(1);
  }

  const oauth2Client = new google.auth.OAuth2(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, REDIRECT_URI);
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
  });

  console.log("Open this URL in a browser and approve access:\n");
  console.log(authUrl, "\n");
  console.log(`Waiting for the redirect on ${REDIRECT_URI} ...`);

  const code = await new Promise<string>((resolve, reject) => {
    const server = createServer((req, res) => {
      const url = new URL(req.url ?? "/", REDIRECT_URI);
      const authCode = url.searchParams.get("code");
      const error = url.searchParams.get("error");
      res.end(error ? "Authorization failed - you can close this tab." : "Authorization received - you can close this tab.");
      server.close();
      if (error) reject(new Error(error));
      else if (authCode) resolve(authCode);
      else reject(new Error("No authorization code in redirect."));
    });
    server.listen(PORT);
  });

  const { tokens } = await oauth2Client.getToken(code);
  if (!tokens.refresh_token) {
    console.error(
      "No refresh_token returned. Revoke prior access at https://myaccount.google.com/permissions and re-run this script.",
    );
    process.exit(1);
  }

  console.log("\nSuccess. Set this in your MCP client config:\n");
  console.log(`GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID}`);
  console.log(`GOOGLE_CLIENT_SECRET=${GOOGLE_CLIENT_SECRET}`);
  console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
