#!/usr/bin/env node
// scripts/mcp-eslint.mjs
// MCP server wrapper around `next lint` for Remix-VJ-OS.
// Tools: lint_project, lint_file, read_file_for_lint
// Read-only by design: surfaces diagnostics, never fixes them.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const exec = promisify(execFile);
const ROOT = process.cwd();

const server = new McpServer({
  name: "remix-vj-os-eslint",
  version: "0.1.0",
});

server.tool(
  "lint_project",
  "Run `next lint` across the entire project. Returns ESLint diagnostics as JSON.",
  {},
  async () => {
    try {
      const { stdout } = await exec("npx", ["next", "lint", "--format", "json"], {
        cwd: ROOT,
        maxBuffer: 16 * 1024 * 1024,
      });
      const diagnostics = safeJson(stdout);
      return {
        content: [
          { type: "text", text: JSON.stringify({ ok: true, diagnostics }, null, 2) },
        ],
      };
    } catch (err) {
      const diagnostics = safeJson(err.stdout || "");
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { ok: false, diagnostics, message: String(err.message) },
              null,
              2
            ),
          },
        ],
      };
    }
  }
);

server.tool(
  "lint_file",
  "Run ESLint against a single file. Useful after each refactor edit.",
  {
    file: z.string().describe("Path relative to project root."),
  },
  async ({ file }) => {
    const abs = path.resolve(ROOT, file);
    try {
      const { stdout } = await exec("npx", ["eslint", "--format", "json", abs], {
        cwd: ROOT,
        maxBuffer: 8 * 1024 * 1024,
      });
      const diagnostics = safeJson(stdout);
      return {
        content: [
          { type: "text", text: JSON.stringify({ file, ok: true, diagnostics }, null, 2) },
        ],
      };
    } catch (err) {
      const diagnostics = safeJson(err.stdout || "");
      return {
        isError: true,
        content: [
          { type: "text", text: JSON.stringify({ file, ok: false, diagnostics }, null, 2) },
        ],
      };
    }
  }
);

server.tool(
  "read_file_for_lint",
  "Read a file's contents so the agent can correlate lint output with source.",
  {
    file: z.string().describe("Path relative to project root."),
  },
  async ({ file }) => {
    const abs = path.resolve(ROOT, file);
    const text = await readFile(abs, "utf8");
    return { content: [{ type: "text", text }] };
  }
);

function safeJson(s) {
  try {
    return JSON.parse(s);
  } catch {
    return [];
  }
}

const transport = new StdioServerTransport();
await server.connect(transport);
