#!/usr/bin/env node
import { executeTool } from '../src/client.js';
import { McpServer, SERVER_INFO } from '../src/mcp.js';

export function parseCliArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok === '--json' || tok === '--remote' || tok === '--apify' || tok === '--help' || tok === '-h' || tok === '--version' || tok === '-v') {
      flags[tok.replace(/^-+/, '')] = true;
    } else if (tok.startsWith('--') && tok.includes('=')) {
      const eq = tok.indexOf('=');
      flags[tok.slice(2, eq)] = tok.slice(eq + 1);
    } else if (tok.startsWith('--')) {
      const key = tok.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(tok);
    }
  }
  return { command: positional[0] || '', args: positional.slice(1), flags };
}

export const HELP_TEXT = `sooverfit-mcp-tools v${SERVER_INFO.version} — Free single-target MCP server & CLI (bulk via Apify)

Usage:
  sooverfit-mcp-tools                          Start STDIO MCP server (for Claude, Cursor, Windsurf)
  sooverfit-tools geo <url>                    Audit Technical SEO, GEO/AI crawlers & llms.txt
  sooverfit-tools contacts <domain>            Extract emails, MX/SPF/DMARC, socials & tech stack
  sooverfit-tools jobs <target> [--keyword K] [--remote]
                                               Search Greenhouse/Ashby/Lever/SmartRecruiters/Recruitee jobs
  sooverfit-tools npm-diff <pkg> <from> <to> [--node 20.18.0]
                                               Compare two npm releases without installing
  sooverfit-tools repo-eol <owner/repo>        Audit GitHub repo against endoflife.date, OSV CVEs & CISA KEV

Flags:
  --json        Emit raw structured JSON output
  --apify       Force Apify Actor batch execution (requires APIFY_TOKEN)
  --help, -h    Show this help
  --version, -v Show version

Web sandboxes & docs: https://tools.sooverfit.com
`;

export async function runCli(argv = process.argv.slice(2), io = { stdout: process.stdout, stderr: process.stderr }, options = {}) {
  const { command, args, flags } = parseCliArgs(argv);

  if (flags.version || flags.v) {
    io.stdout.write(`${SERVER_INFO.version}\n`);
    return 0;
  }
  if (!command || flags.help || flags.h || command === 'help') {
    io.stdout.write(HELP_TEXT);
    return 0;
  }
  if (command === 'mcp') {
    const server = new McpServer(options);
    server.attach(process.stdin, process.stdout);
    return null;
  }

  let toolName;
  let toolArgs = {};
  if (flags.apify) toolArgs.useApify = true;

  if (command === 'geo') {
    toolName = 'geo_seo_audit';
    toolArgs.url = args[0];
    if (flags['max-pages']) toolArgs.maxPagesPerDomain = Number.parseInt(flags['max-pages'], 10);
  } else if (command === 'contacts') {
    toolName = 'website_contacts_enrich';
    toolArgs.url = args[0];
  } else if (command === 'jobs') {
    toolName = 'ats_jobs_search';
    toolArgs.target = args[0];
    if (flags.keyword) toolArgs.keyword = String(flags.keyword);
    if (flags.remote) toolArgs.remoteOnly = true;
    if (flags.preset) toolArgs.preset = String(flags.preset);
    if (flags.max) toolArgs.maxTotalJobs = Number.parseInt(flags.max, 10);
  } else if (command === 'npm-diff') {
    toolName = 'npm_upgrade_diff';
    toolArgs.packageName = args[0];
    toolArgs.fromVersion = args[1];
    toolArgs.toVersion = args[2];
    if (flags.node) toolArgs.nodeVersion = String(flags.node);
  } else if (command === 'repo-eol') {
    toolName = 'repo_eol_cve_audit';
    toolArgs.repo = args[0];
  } else {
    io.stderr.write(`Unknown command: ${command}\nRun with --help for usage.\n`);
    return 2;
  }

  const res = await executeTool(toolName, toolArgs, options);
  if (flags.json) {
    io.stdout.write(JSON.stringify(res.structuredContent, null, 2) + '\n');
  } else if (res.isError) {
    io.stderr.write(res.text + '\n');
  } else {
    io.stdout.write(res.text + '\n');
  }
  return res.isError ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('/cli.js')) {
  const code = await runCli();
  if (typeof code === 'number') process.exit(code);
}
