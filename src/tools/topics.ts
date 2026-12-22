import { z } from "zod";
import type { ToolDef } from "../toolDef.js";
import { pagination, jsonBody, updateMask, courseIdParam } from "../schemas.js";

const idParam = z.string().describe("Identifier of the topic.");

export const topicsTools: ToolDef[] = [
  {
    name: "courses_topics_create",
    description: "Create a topic in a course. (courses.topics.create)",
    inputShape: { courseId: courseIdParam, topic: jsonBody("Topic") },
    handler: async (c, a) => (await c.courses.topics.create({ courseId: a.courseId, requestBody: a.topic })).data,
  },
  {
    name: "courses_topics_get",
    description: "Return a topic. (courses.topics.get)",
    inputShape: { courseId: courseIdParam, id: idParam },
    handler: async (c, a) => (await c.courses.topics.get({ courseId: a.courseId, id: a.id })).data,
  },
  {
    name: "courses_topics_list",
    description: "List the topics of a course. (courses.topics.list)",
    inputShape: { courseId: courseIdParam, ...pagination },
    handler: async (c, a) => (await c.courses.topics.list(a)).data,
  },
  {
    name: "courses_topics_patch",
    description: "Update a topic. (courses.topics.patch)",
    inputShape: { courseId: courseIdParam, id: idParam, updateMask: updateMask("name"), topic: jsonBody("Topic") },
    handler: async (c, a) =>
      (await c.courses.topics.patch({ courseId: a.courseId, id: a.id, updateMask: a.updateMask, requestBody: a.topic })).data,
  },
  {
    name: "courses_topics_delete",
    description: "Delete a topic. (courses.topics.delete)",
    inputShape: { courseId: courseIdParam, id: idParam },
    handler: async (c, a) => (await c.courses.topics.delete({ courseId: a.courseId, id: a.id })).data,
  },
];
