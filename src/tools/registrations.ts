import { z } from "zod";
import type { ToolDef } from "../toolDef.js";
import { jsonBody } from "../schemas.js";

export const registrationsTools: ToolDef[] = [
  {
    name: "registrations_create",
    description:
      "Create a push-notification Registration so Classroom starts publishing change notifications for a feed to a Cloud Pub/Sub topic. (registrations.create)",
    inputShape: { registration: jsonBody("Registration") },
    handler: async (c, a) => (await c.registrations.create({ requestBody: a.registration })).data,
  },
  {
    name: "registrations_delete",
    description: "Delete a push-notification Registration, stopping its notifications. (registrations.delete)",
    inputShape: { registrationId: z.string().describe("The registrationId of the Registration to delete.") },
    handler: async (c, a) => (await c.registrations.delete({ registrationId: a.registrationId })).data,
  },
];
