import { z } from "zod";
import type { ToolDef } from "../toolDef.js";
import { pagination, jsonBody, updateMask, courseIdParam } from "../schemas.js";

export const coursesTools: ToolDef[] = [
  {
    name: "courses_create",
    description: "Create a new course. (courses.create)",
    inputShape: { course: jsonBody("Course") },
    handler: async (c, a) => (await c.courses.create({ requestBody: a.course })).data,
  },
  {
    name: "courses_get",
    description: "Return a course by id or alias. (courses.get)",
    inputShape: { id: courseIdParam },
    handler: async (c, a) => (await c.courses.get({ id: a.id })).data,
  },
  {
    name: "courses_list",
    description: "List courses, optionally filtered by teacher, student, or state. (courses.list)",
    inputShape: {
      courseStates: z.array(z.string()).optional().describe("e.g. ACTIVE, ARCHIVED, PROVISIONED, DECLINED, SUSPENDED"),
      studentId: z.string().optional().describe("Restrict to courses with this student (id, email, or 'me')."),
      teacherId: z.string().optional().describe("Restrict to courses with this teacher (id, email, or 'me')."),
      ...pagination,
    },
    handler: async (c, a) => (await c.courses.list(a)).data,
  },
  {
    name: "courses_patch",
    description: "Partially update a course; only fields in updateMask are changed. (courses.patch)",
    inputShape: {
      id: courseIdParam,
      updateMask: updateMask(
        "courseState, description, descriptionHeading, name, ownerId, room, section, subject, learningStandardSettings, levels",
      ),
      course: jsonBody("Course"),
    },
    handler: async (c, a) => (await c.courses.patch({ id: a.id, updateMask: a.updateMask, requestBody: a.course })).data,
  },
  {
    name: "courses_update",
    description: "Replace a course entirely (all mutable fields must be set). (courses.update)",
    inputShape: { id: courseIdParam, course: jsonBody("Course") },
    handler: async (c, a) => (await c.courses.update({ id: a.id, requestBody: a.course })).data,
  },
  {
    name: "courses_delete",
    description: "Delete a course. (courses.delete)",
    inputShape: { id: courseIdParam },
    handler: async (c, a) => (await c.courses.delete({ id: a.id })).data,
  },
  {
    name: "courses_get_grading_period_settings",
    description: "Get the grading period settings for a course. (courses.getGradingPeriodSettings)",
    inputShape: { courseId: courseIdParam },
    handler: async (c, a) => (await c.courses.getGradingPeriodSettings({ courseId: a.courseId })).data,
  },
  {
    name: "courses_update_grading_period_settings",
    description: "Update the grading period settings for a course. (courses.updateGradingPeriodSettings)",
    inputShape: {
      courseId: courseIdParam,
      updateMask: updateMask("grading_periods, apply_to_existing_coursework"),
      gradingPeriodSettings: jsonBody("GradingPeriodSettings"),
    },
    handler: async (c, a) =>
      (
        await c.courses.updateGradingPeriodSettings({
          courseId: a.courseId,
          updateMask: a.updateMask,
          requestBody: a.gradingPeriodSettings,
        })
      ).data,
  },
];
