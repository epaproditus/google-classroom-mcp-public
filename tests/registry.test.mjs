import test from "node:test";
import assert from "node:assert/strict";
import { allTools } from "../dist/tools/index.js";

test("registry exposes 104 unique, well-formed Classroom tools", () => {
  assert.equal(allTools.length, 104);
  const names = new Set();
  for (const tool of allTools) {
    assert.ok(typeof tool.name === "string" && tool.name.length > 0, "tool name is required");
    assert.match(tool.name, /^[a-z0-9_]+$/, `unexpected tool name: ${tool.name}`);
    assert.ok(!names.has(tool.name), `duplicate tool name: ${tool.name}`);
    names.add(tool.name);
    assert.ok(typeof tool.description === "string" && tool.description.length > 0, `${tool.name} description missing`);
    assert.equal(typeof tool.inputShape, "object", `${tool.name} inputShape missing`);
    assert.equal(typeof tool.handler, "function", `${tool.name} handler missing`);
  }
});
