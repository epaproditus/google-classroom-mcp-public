import test from "node:test";
import assert from "node:assert/strict";

process.env.OIDC_ISSUER = "https://auth.example.com";
process.env.MCP_RESOURCE_URL = "https://classroom-mcp.example.com";
const {
  protectedResourceMetadata,
  protectedResourceMetadataPath,
  wwwAuthenticateHeader,
  looksLikeJwt,
} = await import("../dist/oidcAuth.js");

test("protected resource metadata advertises the configured issuer and resource", () => {
  assert.equal(protectedResourceMetadata.resource, "https://classroom-mcp.example.com");
  assert.deepEqual(protectedResourceMetadata.authorization_servers, ["https://auth.example.com"]);
  assert.deepEqual(protectedResourceMetadata.bearer_methods_supported, ["header"]);
});

test("WWW-Authenticate header points at the protected resource metadata", () => {
  assert.equal(protectedResourceMetadataPath, "/.well-known/oauth-protected-resource");
  assert.equal(
    wwwAuthenticateHeader(),
    'Bearer resource_metadata="https://classroom-mcp.example.com/.well-known/oauth-protected-resource"',
  );
});

test("JWT pre-filter accepts three-segment tokens only", () => {
  assert.equal(looksLikeJwt("a.b.c"), true);
  assert.equal(looksLikeJwt("not-a-jwt"), false);
});
