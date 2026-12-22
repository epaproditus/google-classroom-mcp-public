import { z } from "zod";
import type { ToolDef } from "../toolDef.js";
import { pagination, jsonBody, courseIdParam } from "../schemas.js";

const userIdParam = z
  .string()
  .describe("Identifier of the user: numeric user id, email address, or the literal 'me'.");

export const teachersTools: ToolDef[] = [
  {
    name: "courses_teachers_create",
    description: "Add a teacher to a course. (courses.teachers.create)",
    inputShape: { courseId: courseIdParam, teacher: jsonBody("Teacher") },
    handler: async (c, a) => (await c.courses.teachers.create({ courseId: a.courseId, requestBody: a.teacher })).data,
  },
  {
    name: "courses_teachers_get",
    description: "Return a teacher of a course. (courses.teachers.get)",
    inputShape: { courseId: courseIdParam, userId: userIdParam },
    handler: async (c, a) => (await c.courses.teachers.get({ courseId: a.courseId, userId: a.userId })).data,
  },
  {
    name: "courses_teachers_list",
    description: "List the teachers of a course. (courses.teachers.list)",
    inputShape: { courseId: courseIdParam, ...pagination },
    handler: async (c, a) => (await c.courses.teachers.list(a)).data,
  },
  {
    name: "courses_teachers_delete",
    description: "Remove a teacher from a course. (courses.teachers.delete)",
    inputShape: { courseId: courseIdParam, userId: userIdParam },
    handler: async (c, a) => (await c.courses.teachers.delete({ courseId: a.courseId, userId: a.userId })).data,
  },
];
