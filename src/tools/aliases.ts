import type { ToolDef } from "../toolDef.js";
import { pagination, jsonBody, courseIdParam } from "../schemas.js";

export const aliasesTools: ToolDef[] = [
  {
    name: "courses_aliases_create",
    description: "Create an alias for a course. (courses.aliases.create)",
    inputShape: { courseId: courseIdParam, alias: jsonBody("CourseAlias") },
    handler: async (c, a) => (await c.courses.aliases.create({ courseId: a.courseId, requestBody: a.alias })).data,
  },
  {
    name: "courses_aliases_delete",
    description: "Delete a course alias. (courses.aliases.delete)",
    inputShape: { courseId: courseIdParam, alias: courseIdParam.describe("The alias string to delete.") },
    handler: async (c, a) => (await c.courses.aliases.delete({ courseId: a.courseId, alias: a.alias })).data,
  },
  {
    name: "courses_aliases_list",
    description: "List the aliases of a course. (courses.aliases.list)",
    inputShape: { courseId: courseIdParam, ...pagination },
    handler: async (c, a) => (await c.courses.aliases.list(a)).data,
  },
];
