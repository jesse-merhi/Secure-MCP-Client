import React, { useState, useEffect } from "react";
import { Box, Text, useApp } from "ink";
import TextInput from "ink-text-input";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

// Resolve the path to your server file from this file's location
const serverPath = new URL(
  "../../../packages/server/src/server.ts",
  import.meta.url
).pathname;

export default function App() {
  const { exit } = useApp();
  const [history, setHistory] = useState<{ command: string; output: string }[]>(
    []
  );
  const [mcpClient, setMcpClient] = useState<Client | null>(null);
  const [status, setStatus] = useState("⏳ Connecting to MCP tool server...");
  const [currentCommand, setCurrentCommand] = useState("");

  useEffect(() => {
    const transport = new StdioClientTransport({
      command: "bun",
      args: [serverPath],
    });

    const client = new Client({
      name: "mcp-interactive-cli",
      version: "0.0.1",
    });

    client
      .connect(transport)
      .then(() => {
        setMcpClient(client);
        setStatus("✅ Connected. Type a command and press Enter.");
      })
      .catch((err) => {
        setStatus(`🛑 Connection failed: ${err.message}`);
      });

    return () => {
      client.close();
    };
  }, []);

  const handleSubmit = async (command: string) => {
    if (!mcpClient || !command.trim()) return;

    if (command.trim().toLowerCase() === "exit") {
      exit();
      return;
    }

    setHistory([...history, { command, output: "Executing..." }]);

    const res = await mcpClient.callTool({
      name: "run_bash",
      arguments: { command },
    });

    const output = (res.content ?? [])
      .map((c: any) => (c.type === "text" ? c.text : ""))
      .join("\n")
      .trim();

    setHistory([
      ...history,
      { command, output: output || "✅ Done (No output)" },
    ]);
    setCurrentCommand("");
  };

  return (
    <Box flexDirection="column" padding={1}>
      <Box>
        <Text color="red" bold>
          REDACT CODE
        </Text>
        <Text> - Shell powered by MCP. Type 'exit' to quit.</Text>
      </Box>

      {history.map((entry, index) => (
        <Box key={index} flexDirection="column">
          <Text>
            <Text color="cyan" bold>
              &gt;{" "}
            </Text>
            {entry.command}
          </Text>
          <Text>{entry.output}</Text>
        </Box>
      ))}

      {mcpClient ? (
        <Box>
          <Text color="cyan" bold>
            &gt;{" "}
          </Text>
          <TextInput
            placeholder="Enter command..."
            onSubmit={handleSubmit}
            value={currentCommand}
            onChange={setCurrentCommand}
          />
        </Box>
      ) : (
        <Text>{status}</Text>
      )}
    </Box>
  );
}
