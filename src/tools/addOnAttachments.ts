import { z } from "zod";
import type { classroom_v1 } from "googleapis";
import type { ToolDef } from "../toolDef.js";
import { pagination, jsonBody, updateMask, courseIdParam } from "../schemas.js";

interface AddOnAttachmentsResource {
  create(params: any): Promise<{ data: unknown }>;
  delete(params: any): Promise<{ data: unknown }>;
  get(params: any): Promise<{ data: unknown }>;
  list(params: any): Promise<{ data: unknown }>;
  patch(params: any): Promise<{ data: unknown }>;
}

/**
 * The add-on attachment surface is structurally identical under announcements,
 * courseWork, courseWorkMaterials, and posts - only the parent path differs.
 * These tools require the caller to be a registered Classroom add-on project.
 */
export function buildAddOnAttachmentTools(
  namePrefix: string,
  parentLabel: string,
  getResource: (classroom: classroom_v1.Classroom) => AddOnAttachmentsResource,
): ToolDef[] {
  const itemId = z.string().describe(`Identifier of the parent ${parentLabel}.`);
  const attachmentId = z.string().describe("Identifier of the add-on attachment.");

  return [
    {
      name: `${namePrefix}_addon_attachments_create`,
      description: `Create an add-on attachment under a ${parentLabel}. Caller must be the add-on that owns the stream item. (addOnAttachments.create)`,
      inputShape: { courseId: courseIdParam, itemId, addOnToken: z.string().optional(), attachment: jsonBody("AddOnAttachment") },
      handler: async (c, a) =>
        (
          await getResource(c).create({
            courseId: a.courseId,
            itemId: a.itemId,
            addOnToken: a.addOnToken,
            requestBody: a.attachment,
          })
        ).data,
    },
    {
      name: `${namePrefix}_addon_attachments_get`,
      description: `Return an add-on attachment on a ${parentLabel}. (addOnAttachments.get)`,
      inputShape: { courseId: courseIdParam, itemId, attachmentId },
      handler: async (c, a) => (await getResource(c).get(a)).data,
    },
    {
      name: `${namePrefix}_addon_attachments_list`,
      description: `List the add-on attachments on a ${parentLabel}. (addOnAttachments.list)`,
      inputShape: { courseId: courseIdParam, itemId, ...pagination },
      handler: async (c, a) => (await getResource(c).list(a)).data,
    },
    {
      name: `${namePrefix}_addon_attachments_patch`,
      description: `Update an add-on attachment on a ${parentLabel}. (addOnAttachments.patch)`,
      inputShape: {
        courseId: courseIdParam,
        itemId,
        attachmentId,
        updateMask: updateMask("title, teacher_view_uri, student_view_uri, student_work_review_uri, due_date, due_time, max_points"),
        attachment: jsonBody("AddOnAttachment"),
      },
      handler: async (c, a) =>
        (
          await getResource(c).patch({
            courseId: a.courseId,
            itemId: a.itemId,
            attachmentId: a.attachmentId,
            updateMask: a.updateMask,
            requestBody: a.attachment,
          })
        ).data,
    },
    {
      name: `${namePrefix}_addon_attachments_delete`,
      description: `Delete an add-on attachment from a ${parentLabel}. (addOnAttachments.delete)`,
      inputShape: { courseId: courseIdParam, itemId, attachmentId },
      handler: async (c, a) => (await getResource(c).delete(a)).data,
    },
  ];
}

interface AddOnAttachmentSubmissionsResource {
  get(params: any): Promise<{ data: unknown }>;
  patch(params: any): Promise<{ data: unknown }>;
}

/** Per-student grading view of an add-on attachment (only exists under courseWork and posts). */
export function buildAddOnAttachmentSubmissionTools(
  namePrefix: string,
  parentLabel: string,
  getResource: (classroom: classroom_v1.Classroom) => AddOnAttachmentSubmissionsResource,
): ToolDef[] {
  const shared = {
    courseId: courseIdParam,
    itemId: z.string().describe(`Identifier of the parent ${parentLabel}.`),
    attachmentId: z.string().describe("Identifier of the add-on attachment."),
    submissionId: z.string().describe("Identifier of the student's submission."),
  };

  return [
    {
      name: `${namePrefix}_addon_attachments_student_submissions_get`,
      description: `Get the per-student state of an add-on attachment. (addOnAttachments.studentSubmissions.get)`,
      inputShape: shared,
      handler: async (c, a) => (await getResource(c).get(a)).data,
    },
    {
      name: `${namePrefix}_addon_attachments_student_submissions_patch`,
      description: `Update the per-student state of an add-on attachment (e.g. points_earned). (addOnAttachments.studentSubmissions.patch)`,
      inputShape: { ...shared, updateMask: updateMask("points_earned"), submission: jsonBody("AddOnAttachmentStudentSubmission") },
      handler: async (c, a) =>
        (
          await getResource(c).patch({
            courseId: a.courseId,
            itemId: a.itemId,
            attachmentId: a.attachmentId,
            submissionId: a.submissionId,
            updateMask: a.updateMask,
            requestBody: a.submission,
          })
        ).data,
    },
  ];
}
