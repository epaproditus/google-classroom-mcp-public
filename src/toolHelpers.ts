import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

export function jsonResult(data: unknown): CallToolResult {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(data ?? {}, null, 2),
      },
    ],
  };
}

function describeError(error: unknown): string {
  const anyError = error as { response?: { data?: unknown }; message?: string };
  if (anyError?.response?.data) {
    return JSON.stringify(anyError.response.data);
  }
  return error instanceof Error ? error.message : String(error);
}

export async function runTool(fn: () => Promise<unknown>): Promise<CallToolResult> {
  try {
    const data = await fn();
    return jsonResult(data);
  } catch (error) {
    return {
      content: [{ type: "text", text: `Error: ${describeError(error)}` }],
      isError: true,
    };
  }
}
