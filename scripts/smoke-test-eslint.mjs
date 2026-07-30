#!/usr/bin/env node
// scripts/smoke-test-eslint.mjs
// Standalone smoke test: import mcp-eslint.mjs, send initialize + tools/list,
// assert the server registers its three tools, then exit. No persistence.

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";

const scriptPath = fileURLToPath(new URL("./mcp-eslint.mjs", import.meta.url));
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [scriptPath],
  cwd: process.cwd(),
});

const client = new Client({ name: "smoke", version: "0.0.1" }, { capabilities: {} });

await client.connect(transport);
const { tools } = await client.listTools();
const names = tools.map((t) => t.name).sort();
console.log("OK tools:", names.join(", "));
const expected = ["lint_file", "lint_project", "read_file_for_lint"];
for (const e of expected) {
  if (!names.includes(e)) {
    console.error("MISSING tool:", e);
    process.exit(1);
  }
}

// Now actually call lint_project and print a summary
const result = await client.callTool({ name: "lint_project", arguments: {} });
const text = result.content?.map((c) => c.text).join("\n") ?? "";
const parsed = JSON.parse(text);
console.log("lint_project:", parsed.ok ? "OK" : "FAIL", "diagnostics:", Array.isArray(parsed.diagnostics) ? parsed.diagnostics.length : 0);

await client.close();
