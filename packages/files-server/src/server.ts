#!/usr/bin/env bun
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { z } from "zod";

const server = new McpServer({ name: "files-server", version: "0.0.1" });

server.tool("list_files", { dir: z.string().optional() }, async ({ dir }) => {
  const path = dir && dir.trim() ? resolve(dir) : process.cwd();
  const entries = await readdir(path, { withFileTypes: true });
  const lines = entries.map(
    (e) => `${e.isDirectory() ? "📁" : "📄"} ${e.name}`
  );

  return {
    content: [
      { type: "text", text: `Directory: ${path}\n` + lines.join("\n") },
    ],
  };
});

const transport = new StdioServerTransport();
await server.connect(transport);
