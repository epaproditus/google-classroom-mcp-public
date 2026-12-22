import { z } from "zod";
import type { ToolDef } from "../toolDef.js";
import { pagination, jsonBody, updateMask, courseIdParam } from "../schemas.js";
import { buildAddOnAttachmentTools, buildAddOnAttachmentSubmissionTools } from "./addOnAttachments.js";

const idParam = z.string().describe("Identifier of the course work.");
const courseWorkIdParam = z.string().describe("Identifier of the course work.");

export const courseWorkTools: ToolDef[] = [
  {
    name: "courses_coursework_create",
    description: "Create course work (an assignment/question) in a course. (courses.courseWork.create)",
    inputShape: { courseId: courseIdParam, courseWork: jsonBody("CourseWork") },
    handler: async (c, a) => (await c.courses.courseWork.create({ courseId: a.courseId, requestBody: a.courseWork })).data,
  },
  {
    name: "courses_coursework_get",
    description: "Return a piece of course work. (courses.courseWork.get)",
    inputShape: { courseId: courseIdParam, id: idParam },
    handler: async (c, a) => (await c.courses.courseWork.get({ courseId: a.courseId, id: a.id })).data,
  },
  {
    name: "courses_coursework_list",
    description: "List the course work of a course. (courses.courseWork.list)",
    inputShape: {
      courseId: courseIdParam,
      courseWorkStates: z.array(z.string()).optional().describe("e.g. PUBLISHED, DRAFT, DELETED"),
      orderBy: z.string().optional().describe("e.g. 'dueDate asc,updateTime desc'"),
      ...pagination,
    },
    handler: async (c, a) => (await c.courses.courseWork.list(a)).data,
  },
  {
    name: "courses_coursework_patch",
    description: "Update a piece of course work. (courses.courseWork.patch)",
    inputShape: {
      courseId: courseIdParam,
      id: idParam,
      updateMask: updateMask(
        "title, description, state, due_date, due_time, max_points, scheduled_time, submission_modification_mode, topic_id, grading_period_id",
      ),
      courseWork: jsonBody("CourseWork"),
    },
    handler: async (c, a) =>
      (await c.courses.courseWork.patch({ courseId: a.courseId, id: a.id, updateMask: a.updateMask, requestBody: a.courseWork })).data,
  },
  {
    name: "courses_coursework_delete",
    description: "Delete a piece of course work. (courses.courseWork.delete)",
    inputShape: { courseId: courseIdParam, id: idParam },
    handler: async (c, a) => (await c.courses.courseWork.delete({ courseId: a.courseId, id: a.id })).data,
  },
  {
    name: "courses_coursework_modify_assignees",
    description: "Modify the list of students that course work is assigned to. (courses.courseWork.modifyAssignees)",
    inputShape: { courseId: courseIdParam, id: idParam, request: jsonBody("ModifyCourseWorkAssigneesRequest") },
    handler: async (c, a) =>
      (await c.courses.courseWork.modifyAssignees({ courseId: a.courseId, id: a.id, requestBody: a.request })).data,
  },
  {
    name: "courses_coursework_get_addon_context",
    description: "Get add-on context for a piece of course work (for Classroom add-on developers). (courses.courseWork.getAddOnContext)",
    inputShape: {
      courseId: courseIdParam,
      itemId: z.string().describe("Identifier of the Announcement/CourseWork/CourseWorkMaterial."),
      attachmentId: z.string().optional(),
      addOnToken: z.string().optional(),
    },
    handler: async (c, a) => (await c.courses.courseWork.getAddOnContext(a)).data,
  },
  {
    name: "courses_coursework_update_rubric",
    description: "Create, replace, or update the rubric attached directly to a piece of course work. (courses.courseWork.updateRubric)",
    inputShape: {
      courseId: courseIdParam,
      courseWorkId: courseWorkIdParam,
      id: z.string().optional().describe("Identifier of the rubric, if already known."),
      updateMask: updateMask("criteria, source_spreadsheet_id"),
      rubric: jsonBody("Rubric"),
    },
    handler: async (c, a) =>
      (
        await c.courses.courseWork.updateRubric({
          courseId: a.courseId,
          courseWorkId: a.courseWorkId,
          id: a.id,
          updateMask: a.updateMask,
          requestBody: a.rubric,
        })
      ).data,
  },
  {
    name: "courses_coursework_rubrics_create",
    description: "Create a rubric for a piece of course work. (courses.courseWork.rubrics.create)",
    inputShape: { courseId: courseIdParam, courseWorkId: courseWorkIdParam, rubric: jsonBody("Rubric") },
    handler: async (c, a) =>
      (await c.courses.courseWork.rubrics.create({ courseId: a.courseId, courseWorkId: a.courseWorkId, requestBody: a.rubric })).data,
  },
  {
    name: "courses_coursework_rubrics_get",
    description: "Return a rubric. (courses.courseWork.rubrics.get)",
    inputShape: { courseId: courseIdParam, courseWorkId: courseWorkIdParam, id: z.string().describe("Identifier of the rubric.") },
    handler: async (c, a) => (await c.courses.courseWork.rubrics.get(a)).data,
  },
  {
    name: "courses_coursework_rubrics_list",
    description: "List the rubrics for a piece of course work (there is at most one). (courses.courseWork.rubrics.list)",
    inputShape: { courseId: courseIdParam, courseWorkId: courseWorkIdParam, ...pagination },
    handler: async (c, a) => (await c.courses.courseWork.rubrics.list(a)).data,
  },
  {
    name: "courses_coursework_rubrics_patch",
    description: "Update a rubric for a piece of course work. (courses.courseWork.rubrics.patch)",
    inputShape: {
      courseId: courseIdParam,
      courseWorkId: courseWorkIdParam,
      id: z.string().optional().describe("Identifier of the rubric."),
      updateMask: updateMask("criteria, source_spreadsheet_id"),
      rubric: jsonBody("Rubric"),
    },
    handler: async (c, a) =>
      (
        await c.courses.courseWork.rubrics.patch({
          courseId: a.courseId,
          courseWorkId: a.courseWorkId,
          id: a.id,
          updateMask: a.updateMask,
          requestBody: a.rubric,
        })
      ).data,
  },
  {
    name: "courses_coursework_rubrics_delete",
    description: "Delete a rubric. (courses.courseWork.rubrics.delete)",
    inputShape: { courseId: courseIdParam, courseWorkId: courseWorkIdParam, id: z.string().describe("Identifier of the rubric.") },
    handler: async (c, a) => (await c.courses.courseWork.rubrics.delete(a)).data,
  },
  {
    name: "courses_coursework_student_submissions_get",
    description: "Return a student submission. (courses.courseWork.studentSubmissions.get)",
    inputShape: { courseId: courseIdParam, courseWorkId: courseWorkIdParam, id: z.string().describe("Identifier of the student submission.") },
    handler: async (c, a) => (await c.courses.courseWork.studentSubmissions.get(a)).data,
  },
  {
    name: "courses_coursework_student_submissions_list",
    description:
      "List student submissions for course work in a course; pass courseWorkId '-' for all course work. (courses.courseWork.studentSubmissions.list)",
    inputShape: {
      courseId: courseIdParam,
      courseWorkId: z.string().describe("Course work id, or '-' for all course work in the course."),
      userId: z.string().optional().describe("Restrict to this student (id, email, or 'me')."),
      states: z.array(z.string()).optional().describe("e.g. NEW, CREATED, TURNED_IN, RETURNED, RECLAIMED_BY_STUDENT"),
      late: z.enum(["LATE_VALUES_UNSPECIFIED", "LATE_ONLY", "NOT_LATE_ONLY"]).optional(),
      ...pagination,
    },
    handler: async (c, a) => (await c.courses.courseWork.studentSubmissions.list(a)).data,
  },
  {
    name: "courses_coursework_student_submissions_patch",
    description:
      "Update a student submission (teachers may set draft_grade, assigned_grade). (courses.courseWork.studentSubmissions.patch)",
    inputShape: {
      courseId: courseIdParam,
      courseWorkId: courseWorkIdParam,
      id: z.string().describe("Identifier of the student submission."),
      updateMask: updateMask("draft_grade, assigned_grade"),
      submission: jsonBody("StudentSubmission"),
    },
    handler: async (c, a) =>
      (
        await c.courses.courseWork.studentSubmissions.patch({
          courseId: a.courseId,
          courseWorkId: a.courseWorkId,
          id: a.id,
          updateMask: a.updateMask,
          requestBody: a.submission,
        })
      ).data,
  },
  {
    name: "courses_coursework_student_submissions_modify_attachments",
    description:
      "Add attachments to a student submission (must be run by the student, or a domain admin). (courses.courseWork.studentSubmissions.modifyAttachments)",
    inputShape: {
      courseId: courseIdParam,
      courseWorkId: courseWorkIdParam,
      id: z.string().describe("Identifier of the student submission."),
      request: jsonBody("ModifyAttachmentsRequest"),
    },
    handler: async (c, a) =>
      (
        await c.courses.courseWork.studentSubmissions.modifyAttachments({
          courseId: a.courseId,
          courseWorkId: a.courseWorkId,
          id: a.id,
          requestBody: a.request,
        })
      ).data,
  },
  {
    name: "courses_coursework_student_submissions_turn_in",
    description: "Turn in a student submission. (courses.courseWork.studentSubmissions.turnIn)",
    inputShape: { courseId: courseIdParam, courseWorkId: courseWorkIdParam, id: z.string().describe("Identifier of the student submission.") },
    handler: async (c, a) => (await c.courses.courseWork.studentSubmissions.turnIn(a)).data,
  },
  {
    name: "courses_coursework_student_submissions_reclaim",
    description: "Reclaim a turned-in student submission before the teacher grades it. (courses.courseWork.studentSubmissions.reclaim)",
    inputShape: { courseId: courseIdParam, courseWorkId: courseWorkIdParam, id: z.string().describe("Identifier of the student submission.") },
    handler: async (c, a) => (await c.courses.courseWork.studentSubmissions.reclaim(a)).data,
  },
  {
    name: "courses_coursework_student_submissions_return",
    description: "Return a graded student submission to the student. (courses.courseWork.studentSubmissions.return)",
    inputShape: { courseId: courseIdParam, courseWorkId: courseWorkIdParam, id: z.string().describe("Identifier of the student submission.") },
    handler: async (c, a) => (await c.courses.courseWork.studentSubmissions.return(a)).data,
  },
  ...buildAddOnAttachmentTools("courses_coursework", "course work item", (c) => c.courses.courseWork.addOnAttachments),
  ...buildAddOnAttachmentSubmissionTools("courses_coursework", "course work item", (c) => c.courses.courseWork.addOnAttachments.studentSubmissions),
];
