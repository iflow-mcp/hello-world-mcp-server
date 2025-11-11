#!/usr/bin/env node
import express from "express";
import dotenv from "dotenv";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerTools } from "./modules/tools";
import { registerPrompts } from "./modules/prompts";
import { setupSSEEndpoint, setupMessageEndpoint } from "./modules/transports";

dotenv.config();

const server = new McpServer({
  name: "hello-world-mcp-server",
  version: "1.0.0",
});

// Register tools and prompts
registerTools(server);
registerPrompts(server);

// Check if running in stdio mode (no PORT env var or command line args indicate stdio)
const isStdioMode = !process.env.PORT && process.argv.length === 2;

if (isStdioMode) {
  // Use stdio transport for MCP
  const transport = new StdioServerTransport();
  server.connect(transport).catch(console.error);
} else {
  // Use HTTP/SSE transport
  const app = express();

  // Setup endpoints
  setupSSEEndpoint(app, server);
  setupMessageEndpoint(app);

  const port = parseInt(process.env.PORT || "4000", 10);
  app.listen(port, () => {
    console.log(`MCP server is running on port ${port}`);
  });
}