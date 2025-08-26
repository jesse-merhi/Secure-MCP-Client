import React, { useEffect, useState } from "react";
import { Box, Text, useApp, useInput } from "ink";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

// Resolve the server entry from this file's URL:
const serverPath = new URL(
  "../../../packages/files-server/src/server.ts",
  import.meta.url
).pathname;

export default function App({ dir }: { dir?: string }) {
  const { exit } = useApp();
  const [output, setOutput] = useState("⏳ connecting…");

  useInput((input, key) => {
    if (key.escape || (key.ctrl && input === "c")) exit();
  });

  useEffect(() => {
    (async () => {
      try {
        const transport = new StdioClientTransport({
          command: "bun",
          args: [serverPath],
        });

        const client = new Client({ name: "mcp-min-cli", version: "0.0.1" });
        await client.connect(transport);

        const res = await client.callTool({
          name: "list_files",
          arguments: dir ? { dir } : {},
        });

        const text = (res.content ?? [])
          .map((c: any) => (c.type === "text" ? c.text : ""))
          .join("\n")
          .trim();

        setOutput(text || "✅ done");
        await client.close();
      } catch (err) {
        setOutput(`🛑 ${err instanceof Error ? err.message : String(err)}`);
      }
    })();
  }, [dir, exit]);

  useEffect(() => {
    if (output && !output.startsWith("⏳")) {
      const t = setTimeout(() => exit(), 10);
      return () => clearTimeout(t);
    }
  }, [output, exit]);

  return (
    <Box flexDirection="column" padding={1}>
      <Text>{output}</Text>
      <Text dimColor>Press Ctrl+C or Esc to quit.</Text>
    </Box>
  );
}
