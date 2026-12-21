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

export const HELP_TEXT = `sooverfit-mcp-tools v${SERVER_INFO.version} — 8 Free MCP tools & CLI (bulk via x402/MPP & Apify)

Usage:
  sooverfit-mcp-tools                          Start STDIO MCP server (for Claude, Cursor, Windsurf)
  sooverfit-tools geo <url>                    Audit Technical SEO, GEO/AI crawlers & llms.txt
  sooverfit-tools fix-pack <url> [--policy allow|block]
                                               Generate llms.txt, JSON-LD @graph & 14-bot robots.txt Fix Pack
  sooverfit-tools extract <url> [--max-chars N]
                                               Extract clean LLM-ready Markdown, GFM tables & metadata
  sooverfit-tools hn <keyword> [--scope all|stories|comments|ask|show] [--hours 72]
                                               Monitor deduplicated Hacker News stories & comments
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

Web sandboxes, 30-site benchmark & x402/MPP docs: https://tools.sooverfit.com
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
  } else if (command === 'fix-pack') {
    toolName = 'geo_fix_pack';
    toolArgs.url = args[0];
    if (flags.policy) toolArgs.trainingBotPolicy = String(flags.policy);
    if (flags['max-pages']) toolArgs.maxPages = Number.parseInt(flags['max-pages'], 10);
    if (flags['llms-full']) toolArgs.includeLlmsFull = true;
  } else if (command === 'extract') {
    toolName = 'page_extract_markdown';
    toolArgs.url = args[0];
    if (flags['max-chars']) toolArgs.maxChars = Number.parseInt(flags['max-chars'], 10);
  } else if (command === 'hn') {
    toolName = 'hn_keyword_monitor';
    toolArgs.keyword = args[0];
    if (flags.scope) toolArgs.scope = String(flags.scope);
    if (flags.hours) toolArgs.hoursBack = Number.parseInt(flags.hours, 10);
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
