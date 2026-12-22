import { z } from "zod";

export const pagination = {
  pageSize: z.number().int().min(0).optional().describe("Maximum number of items to return per page."),
  pageToken: z.string().optional().describe("nextPageToken from a previous call, to fetch the next page."),
};

export function jsonBody(resource: string) {
  return z
    .record(z.string(), z.unknown())
    .describe(
      `JSON object matching the Classroom API "${resource}" resource shape. ` +
        `Reference: https://developers.google.com/workspace/classroom/reference/rest/v1/${resource}`,
    );
}

export function updateMask(validFields: string) {
  return z.string().describe(`Required. Comma-separated field mask. Valid fields: ${validFields}`);
}

export const courseIdParam = z
  .string()
  .describe("Identifier of the course - the Classroom-assigned id or an alias.");
