import { createRemoteJWKSet, decodeJwt, jwtVerify } from "jose";

/**
 * Resource-server half of the MCP Authorization spec (OAuth 2.1 +
 * RFC 9728 Protected Resource Metadata): validates bearer tokens issued by
 * an external OIDC provider instead of running our own authorization server.
 *
 * Works against any external OIDC provider. Providers without Dynamic Client
 * Registration require provisioning the OAuth client (client_id/redirect URI)
 * once in their admin UI; this module only verifies tokens they issue.
 */
const ISSUER = process.env.OIDC_ISSUER ?? "https://auth.example.com";
const RESOURCE_URL = process.env.MCP_RESOURCE_URL ?? "https://classroom-mcp.example.com";
// Optional until a client is provisioned: restrict accepted tokens to ones
// minted for this specific client/audience. Left unset, any valid token from
// the issuer is accepted (fine while ISSUER is a single-tenant instance you
// control, but tighten this once OIDC_AUDIENCE is known).
const AUDIENCE = process.env.OIDC_AUDIENCE;

const jwks = createRemoteJWKSet(new URL(`${ISSUER}/.well-known/jwks.json`));

export const protectedResourceMetadata = {
  resource: RESOURCE_URL,
  authorization_servers: [ISSUER],
  bearer_methods_supported: ["header"],
};

export const protectedResourceMetadataPath = "/.well-known/oauth-protected-resource";

export function wwwAuthenticateHeader(): string {
  return `Bearer resource_metadata="${RESOURCE_URL}${protectedResourceMetadataPath}"`;
}

/** Looks like a JWT (three base64url segments) - cheap pre-filter before the network JWKS check. */
export function looksLikeJwt(token: string): boolean {
  return token.split(".").length === 3;
}

export async function verifyOidcToken(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, jwks, { issuer: ISSUER, audience: AUDIENCE });
    return true;
  } catch (error) {
    // Log the rejection reason (never the token itself) so a wrong
    // OIDC_AUDIENCE is diagnosable instead of a silent, unexplained 401.
    const reason = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    let claimsNote = "";
    try {
      const { aud, iss, exp } = decodeJwt(token);
      claimsNote = ` (unverified claims: aud=${JSON.stringify(aud)} iss=${iss} exp=${exp})`;
    } catch {
      // token wasn't even well-formed enough to decode; nothing more to add
    }
    console.error(`[oidc] token rejected: ${reason}${claimsNote}`);
    return false;
  }
}
