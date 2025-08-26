#!/usr/bin/env bun
import { Command } from "commander";
import { render } from "ink";
import React from "react";
import App from "./app";

const program = new Command()
  .name("REDACT CODE")
  .description(
    "Interactive shell for executing bash commands via an MCP tool server."
  )
  .parse(process.argv);

// No options are needed, we just render the interactive app directly
render(<App />);
