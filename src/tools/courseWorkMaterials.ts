import { z } from "zod";
import type { ToolDef } from "../toolDef.js";
import { pagination, jsonBody, updateMask, courseIdParam } from "../schemas.js";
import { buildAddOnAttachmentTools } from "./addOnAttachments.js";

const idParam = z.string().describe("Identifier of the course work material.");

export const courseWorkMaterialsTools: ToolDef[] = [
  {
    name: "courses_courseworkmaterials_create",
    description: "Create a course work material (reference material with no grade) in a course. (courses.courseWorkMaterials.create)",
    inputShape: { courseId: courseIdParam, courseWorkMaterial: jsonBody("CourseWorkMaterial") },
    handler: async (c, a) =>
      (await c.courses.courseWorkMaterials.create({ courseId: a.courseId, requestBody: a.courseWorkMaterial })).data,
  },
  {
    name: "courses_courseworkmaterials_get",
    description: "Return a course work material. (courses.courseWorkMaterials.get)",
    inputShape: { courseId: courseIdParam, id: idParam },
    handler: async (c, a) => (await c.courses.courseWorkMaterials.get({ courseId: a.courseId, id: a.id })).data,
  },
  {
    name: "courses_courseworkmaterials_list",
    description: "List the course work materials of a course. (courses.courseWorkMaterials.list)",
    inputShape: {
      courseId: courseIdParam,
      courseWorkMaterialStates: z.array(z.string()).optional().describe("e.g. PUBLISHED, DRAFT, DELETED"),
      materialDriveId: z.string().optional(),
      materialLink: z.string().optional(),
      orderBy: z.string().optional().describe("e.g. 'updateTime desc'"),
      ...pagination,
    },
    handler: async (c, a) => (await c.courses.courseWorkMaterials.list(a)).data,
  },
  {
    name: "courses_courseworkmaterials_patch",
    description: "Update a course work material. (courses.courseWorkMaterials.patch)",
    inputShape: {
      courseId: courseIdParam,
      id: idParam,
      updateMask: updateMask("title, description, state, scheduled_time, topic_id"),
      courseWorkMaterial: jsonBody("CourseWorkMaterial"),
    },
    handler: async (c, a) =>
      (
        await c.courses.courseWorkMaterials.patch({
          courseId: a.courseId,
          id: a.id,
          updateMask: a.updateMask,
          requestBody: a.courseWorkMaterial,
        })
      ).data,
  },
  {
    name: "courses_courseworkmaterials_delete",
    description: "Delete a course work material. (courses.courseWorkMaterials.delete)",
    inputShape: { courseId: courseIdParam, id: idParam },
    handler: async (c, a) => (await c.courses.courseWorkMaterials.delete({ courseId: a.courseId, id: a.id })).data,
  },
  {
    name: "courses_courseworkmaterials_get_addon_context",
    description:
      "Get add-on context for a course work material (for Classroom add-on developers). (courses.courseWorkMaterials.getAddOnContext)",
    inputShape: {
      courseId: courseIdParam,
      itemId: z.string().describe("Identifier of the Announcement/CourseWork/CourseWorkMaterial."),
      attachmentId: z.string().optional(),
      addOnToken: z.string().optional(),
    },
    handler: async (c, a) => (await c.courses.courseWorkMaterials.getAddOnContext(a)).data,
  },
  ...buildAddOnAttachmentTools("courses_courseworkmaterials", "course work material", (c) => c.courses.courseWorkMaterials.addOnAttachments),
];
