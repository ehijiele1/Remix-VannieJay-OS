#!/usr/bin/env node
// scripts/mcp-next-dev.mjs
// MCP server that runs `next dev` in the background and surfaces
// build/runtime errors as MCP tools.
// Tools: start_dev, read_errors, stop_dev

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { spawn } from "node:child_process";
import { z } from "zod";

const server = new McpServer({
  name: "remix-vj-os-next-dev",
  version: "0.1.0",
});

let proc = null;
let buf = "";

server.tool(
  "start_dev",
  "Start `next dev` on the given port. Returns the PID.",
  {
    port: z.number().int().positive().default(3000).describe("Port to bind."),
  },
  async ({ port = 3000 }) => {
    if (proc && !proc.killed) {
      return {
        content: [
          { type: "text", text: `Dev server already running (pid=${proc.pid})` },
        ],
      };
    }
    buf = "";
    proc = spawn("npx", ["next", "dev", "-p", String(port)], {
      stdio: ["ignore", "pipe", "pipe"],
      env: process.env,
    });
    proc.stdout.on("data", (d) => (buf += d.toString()));
    proc.stderr.on("data", (d) => (buf += d.toString()));
    return {
      content: [
        { type: "text", text: `Started next dev (pid=${proc.pid}) on port ${port}` },
      ],
    };
  }
);

server.tool(
  "read_errors",
  "Return the last 8KB of captured dev-server output. Look for lines starting with 'Error' or 'Failed'.",
  {},
  async () => {
    const tail = buf.slice(-8192);
    return { content: [{ type: "text", text: tail || "(no output yet)" }] };
  }
);

server.tool(
  "stop_dev",
  "Stop the running `next dev` server, if any.",
  {},
  async () => {
    if (!proc || proc.killed) {
      return { content: [{ type: "text", text: "No dev server running." }] };
    }
    proc.kill();
    proc = null;
    buf = "";
    return { content: [{ type: "text", text: "Stopped." }] };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
