import type { ToolDef } from "../toolDef.js";
import { coursesTools } from "./courses.js";
import { aliasesTools } from "./aliases.js";
import { announcementsTools } from "./announcements.js";
import { courseWorkTools } from "./courseWork.js";
import { courseWorkMaterialsTools } from "./courseWorkMaterials.js";
import { postsTools } from "./posts.js";
import { studentGroupsTools } from "./studentGroups.js";
import { studentsTools } from "./students.js";
import { teachersTools } from "./teachers.js";
import { topicsTools } from "./topics.js";
import { invitationsTools } from "./invitations.js";
import { registrationsTools } from "./registrations.js";
import { userProfilesTools } from "./userProfiles.js";

export const allTools: ToolDef[] = [
  ...coursesTools,
  ...aliasesTools,
  ...announcementsTools,
  ...courseWorkTools,
  ...courseWorkMaterialsTools,
  ...postsTools,
  ...studentGroupsTools,
  ...studentsTools,
  ...teachersTools,
  ...topicsTools,
  ...invitationsTools,
  ...registrationsTools,
  ...userProfilesTools,
];

const names = new Set<string>();
for (const tool of allTools) {
  if (names.has(tool.name)) {
    throw new Error(`Duplicate tool name registered: ${tool.name}`);
  }
  names.add(tool.name);
}
