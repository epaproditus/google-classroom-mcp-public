import { z } from "zod";
import type { ToolDef } from "../toolDef.js";
import { pagination, jsonBody, updateMask } from "../schemas.js";

const userIdParam = z
  .string()
  .describe("Identifier of the user: numeric user id, email address, or the literal 'me'.");
const studentIdParam = z
  .string()
  .describe("Identifier of the student: numeric user id, email address, 'me', or '-' for all visible students (list only).");

export const userProfilesTools: ToolDef[] = [
  {
    name: "userprofiles_get",
    description: "Return a user's profile. (userProfiles.get)",
    inputShape: { userId: userIdParam },
    handler: async (c, a) => (await c.userProfiles.get({ userId: a.userId })).data,
  },
  {
    name: "userprofiles_guardian_invitations_create",
    description: "Invite a guardian to a student's account. (userProfiles.guardianInvitations.create)",
    inputShape: { studentId: studentIdParam, invitation: jsonBody("GuardianInvitation") },
    handler: async (c, a) =>
      (await c.userProfiles.guardianInvitations.create({ studentId: a.studentId, requestBody: a.invitation })).data,
  },
  {
    name: "userprofiles_guardian_invitations_get",
    description: "Return a specific guardian invitation. (userProfiles.guardianInvitations.get)",
    inputShape: { studentId: studentIdParam, invitationId: z.string().describe("Id of the GuardianInvitation.") },
    handler: async (c, a) => (await c.userProfiles.guardianInvitations.get(a)).data,
  },
  {
    name: "userprofiles_guardian_invitations_list",
    description: "List guardian invitations for a student (or '-' for all visible students). (userProfiles.guardianInvitations.list)",
    inputShape: {
      studentId: studentIdParam,
      invitedEmailAddress: z.string().optional(),
      states: z.array(z.string()).optional().describe("e.g. PENDING, COMPLETE"),
      ...pagination,
    },
    handler: async (c, a) => (await c.userProfiles.guardianInvitations.list(a)).data,
  },
  {
    name: "userprofiles_guardian_invitations_patch",
    description: "Modify a guardian invitation's state (e.g. to COMPLETE, revoking it). (userProfiles.guardianInvitations.patch)",
    inputShape: {
      studentId: studentIdParam,
      invitationId: z.string().describe("Id of the GuardianInvitation."),
      updateMask: updateMask("state"),
      invitation: jsonBody("GuardianInvitation"),
    },
    handler: async (c, a) =>
      (
        await c.userProfiles.guardianInvitations.patch({
          studentId: a.studentId,
          invitationId: a.invitationId,
          updateMask: a.updateMask,
          requestBody: a.invitation,
        })
      ).data,
  },
  {
    name: "userprofiles_guardians_get",
    description: "Return a specific guardian. (userProfiles.guardians.get)",
    inputShape: { studentId: studentIdParam, guardianId: z.string().describe("The 'id' field from a Guardian.") },
    handler: async (c, a) => (await c.userProfiles.guardians.get(a)).data,
  },
  {
    name: "userprofiles_guardians_list",
    description: "List the guardians of a student (or '-' for all visible students). (userProfiles.guardians.list)",
    inputShape: { studentId: studentIdParam, invitedEmailAddress: z.string().optional(), ...pagination },
    handler: async (c, a) => (await c.userProfiles.guardians.list(a)).data,
  },
  {
    name: "userprofiles_guardians_delete",
    description: "Delete a guardian; they stop receiving notifications and lose API access. (userProfiles.guardians.delete)",
    inputShape: { studentId: studentIdParam, guardianId: z.string().describe("The 'id' field from a Guardian.") },
    handler: async (c, a) => (await c.userProfiles.guardians.delete(a)).data,
  },
];
