#!/usr/bin/env bun
import { Command } from "commander";
import { render } from "ink";
import App from "./app";

const program = new Command()
  .name("mcp-min")
  .description("Minimal MCP CLI (spawns files-server and calls list_files)")
  .option("-d, --dir <dir>", "Directory to list (defaults to server cwd)")
  .parse(process.argv);

const opts = program.opts<{ dir?: string }>();
render(<App dir={opts.dir} />);
