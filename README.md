# So Overfit MCP Tools

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node >= 18](https://img.shields.io/badge/Node.js-%3E%3D18-brightgreen.svg)](package.json)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](package.json)
[![So Overfit MCP Tools connector](https://glama.ai/mcp/connectors/com.sooverfit.tools/sooverfit-mcp-tools/badges/score.svg)](https://glama.ai/mcp/connectors/com.sooverfit.tools/sooverfit-mcp-tools)

A **zero-dependency Model Context Protocol (MCP) server & CLI** giving Claude Desktop, Cursor, Claude Code, Windsurf, OpenClaw, and terminal workflows instant access to five live developer, SEO/GEO, B2B enrichment, ATS jobs, and security compliance tools:

| MCP Tool | CLI Command | What It Checks | Free Mode (No Key) | Bulk / Hosted MCP |
|---|---|---|---|---|
| `geo_seo_audit` | `geo <url>` | Technical SEO + AI Search Readiness (GEO/AEO): 14 AI/search bots in `robots.txt` (RFC 9309), `/llms.txt`, XML sitemaps, JSON-LD Schema, JS-shell traps, 0–100 score | 1 URL / check | [Apify Actor](https://apify.com/thewaler/geo-seo-ai-readiness-auditor) ($0.0035/page) |
| `website_contacts_enrich` | `contacts <domain>` | Emails (incl. Cloudflare `data-cfemail` decode), MX/SPF/DMARC, socials, 80+ web technologies, DNS TXT internal SaaS signals | 1 domain / check | [Apify Actor](https://apify.com/thewaler/website-contacts-tech-enricher) ($0.0018/domain) |
| `ats_jobs_search` | `jobs <target>` | Live jobs, extracted salaries, remote flags & direct apply URLs across Greenhouse, Ashby, Lever, SmartRecruiters & Recruitee | 1 board, up to 5 jobs | [Apify Actor](https://apify.com/thewaler/ats-jobs-scraper) ($0.0025/job) |
| `npm_upgrade_diff` | `npm-diff <pkg> <from> <to>` | Compare two npm releases without installing: Node engine compatibility, SPDX license policy, peer deps, install hooks & deprecations | 1 pairwise diff | [Apify Actor](https://apify.com/thewaler/npm-upgrade-diff) ($0.010/diff) |
| `repo_eol_cve_audit` | `repo-eol <owner/repo>` | Audit GitHub manifests (`Dockerfile`, `package.json`, `pyproject.toml`, `go.mod`, etc.) against `endoflife.date`, OSV CVEs & CISA KEV | 1 public repo | [Apify Actor](https://apify.com/thewaler/repo-eol-cve-auditor) ($0.025/repo) |

**Live browser sandboxes & interactive MCP Config Builder:** [https://tools.sooverfit.com](https://tools.sooverfit.com)
**Remote Streamable HTTP MCP Endpoint (Zero Install, Zero Key):** `https://tools.sooverfit.com/mcp`
**Official MCP Registry:** [`com.sooverfit.tools/sooverfit-mcp-tools`](https://registry.modelcontextprotocol.io/v0.1/servers?search=com.sooverfit.tools/sooverfit-mcp-tools)
**December 2026 Empirical Benchmark (30 Top AI & Dev Sites):** [https://tools.sooverfit.com/benchmark](https://tools.sooverfit.com/benchmark)

## Try & Inspect on Glama

Before installing, you can inspect this server on [Glama MCP Servers](https://glama.ai/mcp/servers/TheWaler/sooverfit-mcp-tools) or view the hosted Streamable HTTP listing on [Glama MCP Connectors](https://glama.ai/mcp/connectors/com.sooverfit.tools/sooverfit-mcp-tools) to:

- browse all five tools, schemas, and independent TDQS quality scores (Grade A)
- check live endpoint uptime and health
- test the server online using [Glama MCP Inspector](https://glama.ai/mcp/inspector)

---

## 10-Second Quickstart (Zero API Key Required)

### Option 1: Remote Streamable HTTP MCP (Fastest — One URL, No Install)

Connect Claude, Cursor, VS Code, Windsurf, or any Streamable HTTP MCP client directly to `https://tools.sooverfit.com/mcp` — **no local process and no API key needed** for single-target checks (add an optional `Authorization: Bearer <APIFY_TOKEN>` header for bulk runs):

```json
{
  "mcpServers": {
    "sooverfit-tools": {
      "type": "http",
      "url": "https://tools.sooverfit.com/mcp"
    }
  }
}
```

### Option 2: Local STDIO MCP via `npx` (Claude Desktop / Cursor / Windsurf)

Add this to your MCP configuration — **no signup or API key needed** for single-target checks:

```json
{
  "mcpServers": {
    "sooverfit-tools": {
      "command": "npx",
      "args": ["-y", "github:TheWaler/sooverfit-mcp-tools"]
    }
  }
}
```

### Claude Code

```bash
claude mcp add sooverfit-tools -- npx -y github:TheWaler/sooverfit-mcp-tools
```

### Unlock Bulk / Multi-Target Batches (Optional `APIFY_TOKEN`)

Need 25-page SEO crawls, 1,000-domain B2B enrichment, curated ATS presets (`ai-labs`, `devtools`, `fintech`), custom SPDX license allowlists, or multi-repo org audits? Either pass `APIFY_TOKEN` in your MCP server env:

```json
{
  "mcpServers": {
    "sooverfit-tools": {
      "command": "npx",
      "args": ["-y", "github:TheWaler/sooverfit-mcp-tools"],
      "env": {
        "APIFY_TOKEN": "apify_api_YOUR_TOKEN"
      }
    }
  }
}
```

Or connect directly to the **Hosted Streamable HTTP MCP** endpoint (zero local process):

```
https://mcp.apify.com/?tools=thewaler/geo-seo-ai-readiness-auditor,thewaler/website-contacts-tech-enricher,thewaler/ats-jobs-scraper,thewaler/npm-upgrade-diff,thewaler/repo-eol-cve-auditor
```

---

## CLI Usage

Run any tool directly from your terminal with zero global install:

```bash
# 1. Audit Technical SEO + AI crawler access + llms.txt
npx -y github:TheWaler/sooverfit-mcp-tools geo resend.com

# 2. Enrich a B2B domain (emails, MX/SPF/DMARC, tech stack, DNS SaaS signals)
npx -y github:TheWaler/sooverfit-mcp-tools contacts linear.app

# 3. Search live public ATS job boards (auto-detects bare slugs like "stripe")
npx -y github:TheWaler/sooverfit-mcp-tools jobs ashby:linear --keyword engineer

# 4. Pre-upgrade npm safety gate (no npm install required)
npx -y github:TheWaler/sooverfit-mcp-tools npm-diff express 4.21.2 5.1.0 --node 16.20.2

# 5. GitHub repo EOL + OSV CVE + CISA KEV compliance audit
npx -y github:TheWaler/sooverfit-mcp-tools repo-eol expressjs/express

# Emit raw JSON for CI/CD pipelines or jq
npx -y github:TheWaler/sooverfit-mcp-tools npm-diff express 4.21.2 5.1.0 --json
```

---

## Security & Architecture

- **Zero runtime npm dependencies** — uses only Node.js 18+ built-ins (`fetch`, `URLSearchParams`, `Buffer`).
- **Dual MCP STDIO framing** — speaks both newline-delimited JSON-RPC 2.0 (MCP `2025-03-26` / `2025-06-18`) and `Content-Length` framing.
- **Read-only & SSRF-protected** — all tools are annotated `readOnlyHint: true`; backend APIs enforce strict SSRF guards against private/link-local IP ranges and never store your queries.
- **Transparent pricing on bulk upgrades** — all five Apify Actors are pay-per-event with **no start fee** and zero charges on 404/invalid targets.

## Development & Tests

```bash
git clone https://github.com/TheWaler/sooverfit-mcp-tools.git
cd sooverfit-mcp-tools
npm test
```

## License

MIT — see [LICENSE](LICENSE).
