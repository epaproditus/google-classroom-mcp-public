import { z } from "zod";
import type { ToolDef } from "../toolDef.js";
import { pagination, jsonBody, updateMask, courseIdParam } from "../schemas.js";
import { buildAddOnAttachmentTools } from "./addOnAttachments.js";

const idParam = z.string().describe("Identifier of the announcement.");

export const announcementsTools: ToolDef[] = [
  {
    name: "courses_announcements_create",
    description: "Create an announcement in a course. (courses.announcements.create)",
    inputShape: { courseId: courseIdParam, announcement: jsonBody("Announcement") },
    handler: async (c, a) =>
      (await c.courses.announcements.create({ courseId: a.courseId, requestBody: a.announcement })).data,
  },
  {
    name: "courses_announcements_get",
    description: "Return an announcement. (courses.announcements.get)",
    inputShape: { courseId: courseIdParam, id: idParam },
    handler: async (c, a) => (await c.courses.announcements.get({ courseId: a.courseId, id: a.id })).data,
  },
  {
    name: "courses_announcements_list",
    description: "List the announcements of a course. (courses.announcements.list)",
    inputShape: {
      courseId: courseIdParam,
      announcementStates: z.array(z.string()).optional().describe("e.g. PUBLISHED, DRAFT, DELETED"),
      orderBy: z.string().optional().describe("e.g. 'updateTime desc'"),
      ...pagination,
    },
    handler: async (c, a) => (await c.courses.announcements.list(a)).data,
  },
  {
    name: "courses_announcements_patch",
    description: "Update an announcement. (courses.announcements.patch)",
    inputShape: {
      courseId: courseIdParam,
      id: idParam,
      updateMask: updateMask("text, state, scheduled_time"),
      announcement: jsonBody("Announcement"),
    },
    handler: async (c, a) =>
      (
        await c.courses.announcements.patch({
          courseId: a.courseId,
          id: a.id,
          updateMask: a.updateMask,
          requestBody: a.announcement,
        })
      ).data,
  },
  {
    name: "courses_announcements_delete",
    description: "Delete an announcement. (courses.announcements.delete)",
    inputShape: { courseId: courseIdParam, id: idParam },
    handler: async (c, a) => (await c.courses.announcements.delete({ courseId: a.courseId, id: a.id })).data,
  },
  {
    name: "courses_announcements_modify_assignees",
    description: "Modify the list of students that an announcement is assigned to. (courses.announcements.modifyAssignees)",
    inputShape: { courseId: courseIdParam, id: idParam, request: jsonBody("ModifyAnnouncementAssigneesRequest") },
    handler: async (c, a) =>
      (await c.courses.announcements.modifyAssignees({ courseId: a.courseId, id: a.id, requestBody: a.request })).data,
  },
  {
    name: "courses_announcements_get_addon_context",
    description: "Get add-on context for an announcement (for Classroom add-on developers). (courses.announcements.getAddOnContext)",
    inputShape: {
      courseId: courseIdParam,
      itemId: z.string().describe("Identifier of the Announcement/CourseWork/CourseWorkMaterial."),
      attachmentId: z.string().optional(),
      addOnToken: z.string().optional(),
    },
    handler: async (c, a) => (await c.courses.announcements.getAddOnContext(a)).data,
  },
  ...buildAddOnAttachmentTools("courses_announcements", "announcement", (c) => c.courses.announcements.addOnAttachments),
];
