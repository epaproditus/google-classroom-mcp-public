import { google, Auth } from "googleapis";

/**
 * Full set of Classroom (plus the few adjacent Drive/Sheets) scopes needed to
 * exercise every tool this server registers. Trim this list if you only need
 * a subset - Google will simply reject calls that need a scope you dropped.
 */
export const SCOPES = [
  "https://www.googleapis.com/auth/classroom.courses",
  "https://www.googleapis.com/auth/classroom.rosters",
  "https://www.googleapis.com/auth/classroom.profile.emails",
  "https://www.googleapis.com/auth/classroom.profile.photos",
  "https://www.googleapis.com/auth/classroom.coursework.students",
  "https://www.googleapis.com/auth/classroom.coursework.me",
  "https://www.googleapis.com/auth/classroom.courseworkmaterials",
  "https://www.googleapis.com/auth/classroom.announcements",
  "https://www.googleapis.com/auth/classroom.topics",
  "https://www.googleapis.com/auth/classroom.student-submissions.students.readonly",
  "https://www.googleapis.com/auth/classroom.student-submissions.me.readonly",
  "https://www.googleapis.com/auth/classroom.guardianlinks.students",
  "https://www.googleapis.com/auth/classroom.guardianlinks.me.readonly",
  "https://www.googleapis.com/auth/classroom.push-notifications",
];

let cachedClient: Auth.OAuth2Client | Auth.GoogleAuth | undefined;

/**
 * Resolves an authenticated client for the Classroom API from environment
 * variables. Two mutually exclusive modes are supported:
 *
 * 1. OAuth2 user credentials (recommended - Classroom write actions almost
 *    always need to run "as" a specific teacher/student):
 *      GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN
 *    Obtain a refresh token with `npm run authorize` (see src/authorize.ts).
 *
 * 2. A service account with domain-wide delegation (Workspace admin only):
 *      GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
 *      GOOGLE_IMPERSONATE_SUBJECT=user@yourdomain.com
 */
export async function getAuthClient(): Promise<Auth.OAuth2Client | Auth.GoogleAuth> {
  if (cachedClient) {
    return cachedClient;
  }

  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN, GOOGLE_APPLICATION_CREDENTIALS, GOOGLE_IMPERSONATE_SUBJECT } =
    process.env;

  if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET && GOOGLE_REFRESH_TOKEN) {
    const oauth2Client = new google.auth.OAuth2(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET);
    oauth2Client.setCredentials({ refresh_token: GOOGLE_REFRESH_TOKEN });
    cachedClient = oauth2Client;
    return cachedClient;
  }

  if (GOOGLE_APPLICATION_CREDENTIALS) {
    cachedClient = new google.auth.GoogleAuth({
      scopes: SCOPES,
      clientOptions: GOOGLE_IMPERSONATE_SUBJECT ? { subject: GOOGLE_IMPERSONATE_SUBJECT } : undefined,
    });
    return cachedClient;
  }

  throw new Error(
    "No Google credentials configured. Set GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REFRESH_TOKEN " +
      "(run `npm run authorize`), or GOOGLE_APPLICATION_CREDENTIALS for a service account. See README.md.",
  );
}
