#!/usr/bin/env node
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";

const [, , which] = process.argv;
const map = {
  eslint: "mcp-eslint.mjs",
  axe: "mcp-axe.mjs",
  "next-dev": "mcp-next-dev.mjs",
};
const script = map[which];
if (!script) {
  console.error("usage: smoke-test.mjs <eslint|axe|next-dev>");
  process.exit(2);
}

const scriptPath = fileURLToPath(new URL(`./${script}`, import.meta.url));
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [scriptPath],
  cwd: process.cwd(),
});
const client = new Client({ name: "smoke", version: "0.0.1" }, { capabilities: {} });
await client.connect(transport);
const { tools } = await client.listTools();
console.log(`OK ${which}: tools =`, tools.map((t) => t.name).sort().join(", "));
await client.close();
