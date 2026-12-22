import { z } from "zod";
import type { ToolDef } from "../toolDef.js";
import { pagination, jsonBody, courseIdParam } from "../schemas.js";

const userIdParam = z
  .string()
  .describe("Identifier of the user: numeric user id, email address, or the literal 'me'.");

export const studentsTools: ToolDef[] = [
  {
    name: "courses_students_create",
    description: "Add a student to a course. (courses.students.create)",
    inputShape: {
      courseId: courseIdParam,
      enrollmentCode: z.string().optional().describe("Course enrollment code; required unless caller has admin permission."),
      student: jsonBody("Student"),
    },
    handler: async (c, a) =>
      (
        await c.courses.students.create({
          courseId: a.courseId,
          enrollmentCode: a.enrollmentCode,
          requestBody: a.student,
        })
      ).data,
  },
  {
    name: "courses_students_get",
    description: "Return a student of a course. (courses.students.get)",
    inputShape: { courseId: courseIdParam, userId: userIdParam },
    handler: async (c, a) => (await c.courses.students.get({ courseId: a.courseId, userId: a.userId })).data,
  },
  {
    name: "courses_students_list",
    description: "List the students of a course. (courses.students.list)",
    inputShape: { courseId: courseIdParam, ...pagination },
    handler: async (c, a) => (await c.courses.students.list(a)).data,
  },
  {
    name: "courses_students_delete",
    description: "Remove a student from a course. (courses.students.delete)",
    inputShape: { courseId: courseIdParam, userId: userIdParam },
    handler: async (c, a) => (await c.courses.students.delete({ courseId: a.courseId, userId: a.userId })).data,
  },
];
