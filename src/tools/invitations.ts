import { z } from "zod";
import type { ToolDef } from "../toolDef.js";
import { pagination, jsonBody } from "../schemas.js";

const idParam = z.string().describe("Identifier of the invitation.");

export const invitationsTools: ToolDef[] = [
  {
    name: "invitations_create",
    description: "Create an invitation for a user to join a course as a student or teacher. (invitations.create)",
    inputShape: { invitation: jsonBody("Invitation") },
    handler: async (c, a) => (await c.invitations.create({ requestBody: a.invitation })).data,
  },
  {
    name: "invitations_get",
    description: "Return an invitation. (invitations.get)",
    inputShape: { id: idParam },
    handler: async (c, a) => (await c.invitations.get({ id: a.id })).data,
  },
  {
    name: "invitations_list",
    description: "List invitations, optionally filtered by course or user. (invitations.list)",
    inputShape: {
      courseId: z.string().optional().describe("Restrict to invitations for this course."),
      userId: z.string().optional().describe("Restrict to invitations for this user (id, email, or 'me')."),
      ...pagination,
    },
    handler: async (c, a) => (await c.invitations.list(a)).data,
  },
  {
    name: "invitations_delete",
    description: "Delete (revoke) an invitation. (invitations.delete)",
    inputShape: { id: idParam },
    handler: async (c, a) => (await c.invitations.delete({ id: a.id })).data,
  },
  {
    name: "invitations_accept",
    description: "Accept an invitation, adding the invited user to the course. (invitations.accept)",
    inputShape: { id: idParam },
    handler: async (c, a) => (await c.invitations.accept({ id: a.id })).data,
  },
];
