#!/usr/bin/env node
import { McpServer } from '../src/mcp.js';
import { runCli } from './cli.js';

const argv = process.argv.slice(2);
if (argv.length > 0 && argv[0] !== 'mcp') {
  const code = await runCli(argv);
  if (typeof code === 'number') process.exit(code);
} else {
  const server = new McpServer();
  server.attach(process.stdin, process.stdout);
}
