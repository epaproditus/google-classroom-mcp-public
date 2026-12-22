# google-classroom-mcp

An MCP (Model Context Protocol) server that exposes **every method of the Google Classroom API v1** as a tool — **104 tools**, one per REST method in Google's `classroom` v1 discovery document (verified against `googleapis@176`).

## Why built from scratch

Several community Classroom MCP servers already exist. The most complete ones cover a subset of the surface and miss areas such as course aliases, registrations (push notifications), rubrics, student groups, grading-period settings, and the add-on-attachment surface. This server was written directly against Google's API type definitions so method coverage could be enumerated and verified, rather than retrofitted from an unfamiliar codebase.

## Setup

Requires Node.js 18+.

```bash
npm ci
npm run build
```

You need a Google Cloud project with the **Google Classroom API** enabled and an OAuth 2.0 client (Desktop app type is simplest). Mint a refresh token once:

```bash
GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... npm run authorize
```

Copy `.env.example` to `.env` (or set the variables directly in your MCP client config) and fill in:

```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REFRESH_TOKEN=...
```

Alternatively, for Workspace domains, use a service account with domain-wide delegation via `GOOGLE_APPLICATION_CREDENTIALS` + `GOOGLE_IMPERSONATE_SUBJECT` (see `src/auth.ts`).

## Running

Point your MCP client at the built stdio entrypoint:

```json
{
  "mcpServers": {
    "google-classroom": {
      "command": "node",
      "args": ["/absolute/path/to/google-classroom-mcp/dist/index.js"],
      "env": {
        "GOOGLE_CLIENT_ID": "...",
        "GOOGLE_CLIENT_SECRET": "...",
        "GOOGLE_REFRESH_TOKEN": "..."
      }
    }
  }
}
```

Or run directly for local testing: `npm start` (stdio transport).

## Remote / web deployment (Streamable HTTP)

`npm run start:http` runs the same tool registry over the MCP Streamable HTTP transport (`POST/GET/DELETE /mcp`) instead of stdio, for hosting behind a domain so remote MCP clients can connect over HTTPS.

- `PORT` (default `8420`) — local bind port. The server binds `127.0.0.1`; put a TLS-terminating reverse proxy or tunnel in front of it.
- `MCP_HTTP_TOKEN` — **required**. Every request must send `Authorization: Bearer <token>`; the process refuses to start without one, and `GET /healthz` is the only unauthenticated route.
- Google credentials are read from the process environment exactly as in the stdio server. Anyone holding a valid bearer credential can drive whichever Google account those credentials belong to, so treat both as sensitive as the Google credentials themselves.

### OAuth for spec-compliant clients

Some MCP clients require OAuth discovery rather than a shared secret. `src/oidcAuth.ts` implements the resource-server half of the MCP Authorization spec (OAuth 2.1 + RFC 9728 Protected Resource Metadata) against an external OIDC provider:

- `GET /.well-known/oauth-protected-resource` advertises `OIDC_ISSUER` as the authorization server.
- `401` responses carry `WWW-Authenticate: Bearer resource_metadata="..."` so clients can discover how to authenticate.
- Any `Authorization: Bearer <jwt>` is verified against the issuer's JWKS (signature + `iss`, optionally `aud` when `OIDC_AUDIENCE` is set). The static `MCP_HTTP_TOKEN` path still works alongside this.

Environment variables:

| Variable | Description |
| --- | --- |
| `OIDC_ISSUER` | Issuer URL of the OIDC provider. |
| `MCP_RESOURCE_URL` | Public URL of this MCP server; used in protected-resource metadata. |
| `OIDC_AUDIENCE` | Optional audience restriction; left unset, any valid token from the issuer is accepted. |

An OAuth client registration does not appear automatically. Providers without Dynamic Client Registration require creating the client (client ID + redirect URI) once in their admin UI.

A reverse proxy or Cloudflare Tunnel can terminate TLS in front of `127.0.0.1:8420`; keep bearer tokens and Google credentials in an environment file outside the repository (`chmod 600`).

## Design notes

- Every tool takes typed parameters for path/query fields (course id, page size, update masks, etc.) but accepts the Classroom API **resource body** (e.g. a `Course`, `CourseWork`, `Announcement`) as a passthrough JSON object rather than a hand-modeled schema. These resources have dozens of optional nested fields each; Google's REST reference for each resource is linked in the tool's parameter description, and the API validates the payload server-side. This keeps all 104 endpoints callable without silently drifting from Google's schema as it evolves.
- Errors from the Classroom API (permission, not-found, invalid-argument, etc.) are surfaced as tool errors with the underlying Google error body attached.
- `src/tools/addOnAttachments.ts` factors out the add-on-attachment surface (identical shape under announcements, courseWork, courseWorkMaterials, and posts) instead of repeating it four times.

## Coverage (104 tools = 104 Classroom API v1 methods)

| Resource | Tools |
|---|---|
| `courses` | create, get, list, patch, update, delete, getGradingPeriodSettings, updateGradingPeriodSettings |
| `courses.aliases` | create, delete, list |
| `courses.announcements` | create, get, list, patch, delete, modifyAssignees, getAddOnContext |
| `courses.announcements.addOnAttachments` | create, get, list, patch, delete |
| `courses.courseWork` | create, get, list, patch, delete, modifyAssignees, getAddOnContext, updateRubric |
| `courses.courseWork.addOnAttachments` | create, get, list, patch, delete |
| `courses.courseWork.addOnAttachments.studentSubmissions` | get, patch |
| `courses.courseWork.rubrics` | create, get, list, patch, delete |
| `courses.courseWork.studentSubmissions` | get, list, patch, modifyAttachments, turnIn, reclaim, return |
| `courses.courseWorkMaterials` | create, get, list, patch, delete, getAddOnContext |
| `courses.courseWorkMaterials.addOnAttachments` | create, get, list, patch, delete |
| `courses.posts` | getAddOnContext |
| `courses.posts.addOnAttachments` | create, get, list, patch, delete |
| `courses.posts.addOnAttachments.studentSubmissions` | get, patch |
| `courses.studentGroups` | create, list, patch, delete |
| `courses.studentGroups.studentGroupMembers` | create, list, delete |
| `courses.students` | create, get, list, delete |
| `courses.teachers` | create, get, list, delete |
| `courses.topics` | create, get, list, patch, delete |
| `invitations` | create, get, list, delete, accept |
| `registrations` | create, delete |
| `userProfiles` | get |
| `userProfiles.guardianInvitations` | create, get, list, patch |
| `userProfiles.guardians` | get, list, delete |

Run the server and call `tools/list` to see the exact tool names (e.g. `courses_coursework_student_submissions_turn_in`).

## Required scopes

The full scope list needed to exercise every tool is in `src/auth.ts` (`SCOPES`). Trim it to only what you need — Google rejects calls missing a required scope with a clear `PERMISSION_DENIED` error.

## Tests

```bash
npm run typecheck
npm run build
npm test
```

The test suite checks the 104-tool registry invariants (unique, well-formed tool names and handlers) and the OIDC metadata/header helpers without touching Google APIs.

## Safety

- The HTTP transport binds `127.0.0.1` and refuses to start without `MCP_HTTP_TOKEN`.
- Classroom write methods require the OAuth scopes you grant; use the narrowest scopes your workflow needs.
- No student, teacher, or class data is stored by this server; calls act with the configured Google credentials.
