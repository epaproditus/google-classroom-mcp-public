import { z } from "zod";
import type { ToolDef } from "../toolDef.js";
import { pagination, jsonBody, updateMask, courseIdParam } from "../schemas.js";

const groupIdParam = z.string().describe("Identifier of the student group.");

export const studentGroupsTools: ToolDef[] = [
  {
    name: "courses_studentgroups_create",
    description: "Create a student group in a course. (courses.studentGroups.create)",
    inputShape: { courseId: courseIdParam, studentGroup: jsonBody("StudentGroup") },
    handler: async (c, a) => (await c.courses.studentGroups.create({ courseId: a.courseId, requestBody: a.studentGroup })).data,
  },
  {
    name: "courses_studentgroups_list",
    description: "List the student groups of a course. (courses.studentGroups.list)",
    inputShape: { courseId: courseIdParam, ...pagination },
    handler: async (c, a) => (await c.courses.studentGroups.list(a)).data,
  },
  {
    name: "courses_studentgroups_patch",
    description: "Update a student group's title. (courses.studentGroups.patch)",
    inputShape: { courseId: courseIdParam, id: groupIdParam, updateMask: updateMask("title"), studentGroup: jsonBody("StudentGroup") },
    handler: async (c, a) =>
      (
        await c.courses.studentGroups.patch({
          courseId: a.courseId,
          id: a.id,
          updateMask: a.updateMask,
          requestBody: a.studentGroup,
        })
      ).data,
  },
  {
    name: "courses_studentgroups_delete",
    description: "Delete a student group. (courses.studentGroups.delete)",
    inputShape: { courseId: courseIdParam, id: groupIdParam },
    handler: async (c, a) => (await c.courses.studentGroups.delete({ courseId: a.courseId, id: a.id })).data,
  },
  {
    name: "courses_studentgroups_members_create",
    description: "Add a member to a student group. (courses.studentGroups.studentGroupMembers.create)",
    inputShape: { courseId: courseIdParam, studentGroupId: groupIdParam, member: jsonBody("StudentGroupMember") },
    handler: async (c, a) =>
      (
        await c.courses.studentGroups.studentGroupMembers.create({
          courseId: a.courseId,
          studentGroupId: a.studentGroupId,
          requestBody: a.member,
        })
      ).data,
  },
  {
    name: "courses_studentgroups_members_list",
    description: "List the members of a student group. (courses.studentGroups.studentGroupMembers.list)",
    inputShape: { courseId: courseIdParam, studentGroupId: groupIdParam, ...pagination },
    handler: async (c, a) => (await c.courses.studentGroups.studentGroupMembers.list(a)).data,
  },
  {
    name: "courses_studentgroups_members_delete",
    description: "Remove a member from a student group. (courses.studentGroups.studentGroupMembers.delete)",
    inputShape: {
      courseId: courseIdParam,
      studentGroupId: groupIdParam,
      userId: z.string().describe("Identifier of the member to remove."),
    },
    handler: async (c, a) => (await c.courses.studentGroups.studentGroupMembers.delete(a)).data,
  },
];
