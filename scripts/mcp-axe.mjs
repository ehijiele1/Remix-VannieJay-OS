#!/usr/bin/env node
// scripts/mcp-axe.mjs
// MCP server wrapper around axe-core for WCAG 2.1 AA audits.
// jsdom + axe-core are loaded lazily so the server can start even
// when the optional audit deps aren't installed.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "remix-vj-os-axe",
  version: "0.1.0",
});

async function loadAuditDeps() {
  const [{ JSDOM }, axe] = await Promise.all([
    import("jsdom").catch(() => {
      throw new Error(
        "jsdom is not installed. Run `npm i -D jsdom` to enable axe audits."
      );
    }),
    import("axe-core").catch(() => {
      throw new Error("axe-core is not installed in node_modules.");
    }),
  ]);
  return { JSDOM, axe };
}

async function runAxeOnHtml(html, { url = "about:blank" } = {}) {
  const { JSDOM, axe } = await loadAuditDeps();
  const dom = new JSDOM(html, { url, runScripts: "outside-only" });
  const { window } = dom;
  const scriptEl = window.document.createElement("script");
  scriptEl.textContent = axe.source;
  window.document.head.appendChild(scriptEl);
  const results = await window.axe.run(window.document, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    resultTypes: ["violations", "incomplete"],
  });
  return results;
}

server.tool(
  "audit_html",
  "Run axe-core against an HTML string. Returns WCAG 2.1 AA violations.",
  {
    html: z.string().describe("HTML to audit."),
  },
  async ({ html }) => {
    try {
      const results = await runAxeOnHtml(html);
      return {
        content: [
          { type: "text", text: JSON.stringify(results.violations, null, 2) },
          {
            type: "text",
            text: `\n---\nIncomplete checks: ${results.incomplete.length}`,
          },
        ],
      };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: "text", text: `axe audit failed: ${err.message}` }],
      };
    }
  }
);

server.tool(
  "audit_url",
  "Fetch a URL (e.g. http://localhost:3000/page) and run axe-core against it.",
  {
    url: z.string().url().describe("Fully qualified URL."),
  },
  async ({ url }) => {
    try {
      const res = await fetch(url);
      const html = await res.text();
      const results = await runAxeOnHtml(html, { url });
      return {
        content: [
          { type: "text", text: JSON.stringify(results.violations, null, 2) },
        ],
      };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: "text", text: `axe audit failed: ${err.message}` }],
      };
    }
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
