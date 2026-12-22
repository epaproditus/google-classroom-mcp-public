import type { ZodRawShape } from "zod";
import type { classroom_v1 } from "googleapis";

export interface ToolDef<Args = any> {
  name: string;
  description: string;
  inputShape: ZodRawShape;
  handler: (classroom: classroom_v1.Classroom, args: Args) => Promise<unknown>;
}
