import { google, classroom_v1 } from "googleapis";
import { getAuthClient } from "./auth.js";

let cachedClient: classroom_v1.Classroom | undefined;

export async function getClassroomClient(): Promise<classroom_v1.Classroom> {
  if (!cachedClient) {
    const auth = await getAuthClient();
    cachedClient = google.classroom({ version: "v1", auth });
  }
  return cachedClient;
}
