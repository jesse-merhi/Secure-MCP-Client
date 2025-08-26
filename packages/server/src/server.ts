#!/usr/bin/env bun
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { exec } from "node:child_process";
import { z } from "zod";

const server = new McpServer({ name: "bash-server", version: "0.0.1" });

server.tool(
  "run_bash",
  { command: z.string().describe("The bash command to execute") },
  async ({ command }) => {
    return new Promise((resolve) => {
      exec(command, (error, stdout, stderr) => {
        if (error) {
          resolve({
            content: [{ type: "text", text: `Error: ${error.message}` }],
          });
          return;
        }
        if (stderr) {
          resolve({
            content: [{ type: "text", text: stderr }],
          });
          return;
        }
        resolve({
          content: [{ type: "text", text: stdout }],
        });
      });
    });
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);

console.error("Bash server is running...");
