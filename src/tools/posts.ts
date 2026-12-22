import { z } from "zod";
import type { ToolDef } from "../toolDef.js";
import { courseIdParam } from "../schemas.js";
import { buildAddOnAttachmentTools, buildAddOnAttachmentSubmissionTools } from "./addOnAttachments.js";

export const postsTools: ToolDef[] = [
  {
    name: "courses_posts_get_addon_context",
    description:
      "Get add-on context for a stream post (Announcement, CourseWork, or CourseWorkMaterial), for Classroom add-on developers. (courses.posts.getAddOnContext)",
    inputShape: {
      courseId: courseIdParam,
      itemId: z.string().describe("Identifier of the Announcement/CourseWork/CourseWorkMaterial."),
      attachmentId: z.string().optional(),
      addOnToken: z.string().optional(),
    },
    handler: async (c, a) => (await c.courses.posts.getAddOnContext(a)).data,
  },
  ...buildAddOnAttachmentTools("courses_posts", "stream post", (c) => c.courses.posts.addOnAttachments),
  ...buildAddOnAttachmentSubmissionTools("courses_posts", "stream post", (c) => c.courses.posts.addOnAttachments.studentSubmissions),
];
