# So Overfit MCP Tools

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node >= 18](https://img.shields.io/badge/Node.js-%3E%3D18-brightgreen.svg)](package.json)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](package.json)
[![So Overfit MCP Tools connector](https://glama.ai/mcp/connectors/com.sooverfit.tools/sooverfit-mcp-tools/badges/score.svg)](https://glama.ai/mcp/connectors/com.sooverfit.tools/sooverfit-mcp-tools)

A **zero-dependency Model Context Protocol (MCP) server & CLI** giving Claude Desktop, Cursor, Claude Code, Windsurf, OpenClaw, and autonomous agents instant access to **8 live HTTP/DNS developer, AI Search Readiness (GEO), Markdown extraction, Hacker News, B2B enrichment, ATS jobs, and security compliance tools**:

| MCP Tool | CLI Command | What It Does | Free Mode (Zero Key) | Bulk / Paid (x402 Base + MPP Tempo / Apify) |
|---|---|---|---|---|
| `geo_fix_pack` | `fix-pack <url>` | Crawl site & generate commit-ready `/llms.txt`, validated Schema.org JSON-LD `@graph`, and 14-bot `robots.txt` patch with simulated Before → After GEO score proof | 3-page preview | [`/api/x402/geo-fix-pack`](https://tools.sooverfit.com/geo-fix-pack) (**$0.50 USDC**, 15 pages + `/llms-full.txt`) |
| `geo_seo_audit` | `geo <url>` | Technical SEO + AI Search Readiness (GEO/AEO): 14 AI/search bots in `robots.txt` (RFC 9309), `/llms.txt`, XML sitemaps, JSON-LD Schema, JS-shell traps, 0–100 score | 1 URL / check | [x402/MPP](https://tools.sooverfit.com/api/x402/geo-audit) ($0.015) · [Apify](https://apify.com/thewaler/geo-seo-ai-readiness-auditor) |
| `page_extract_markdown` | `extract <url>` | SSRF-hardened HTML → clean LLM-ready GFM Markdown, structured JSON tables, headings, resolved links, OpenGraph & JSON-LD metadata | 1 URL (6k chars) | [`/api/x402/page-extract`](https://tools.sooverfit.com/page-extract) ($0.005, 5 URLs, 50k chars/page) |
| `hn_keyword_monitor` | `hn <keyword>` | Deduplicated Hacker News story & comment monitoring via Algolia HN API with grouped thread excerpts & lookback filters | 1 keyword (5 threads) | [`/api/x402/hn-monitor`](https://tools.sooverfit.com/hn-keyword-monitor) ($0.008, 5 keywords, 50 threads) |
| `website_contacts_enrich` | `contacts <domain>` | Emails (incl. Cloudflare `data-cfemail` decode), MX/SPF/DMARC, socials, 80+ web technologies, DNS TXT internal SaaS signals | 1 domain / check | [x402/MPP](https://tools.sooverfit.com/api/x402/contacts-enrich) ($0.010) · [Apify](https://apify.com/thewaler/website-contacts-tech-enricher) |
| `ats_jobs_search` | `jobs <target>` | Live jobs, extracted salaries, remote flags & direct apply URLs across Greenhouse, Ashby, Lever, SmartRecruiters & Recruitee | 1 board (5 jobs) | [x402/MPP](https://tools.sooverfit.com/api/x402/ats-jobs) ($0.015) · [Apify](https://apify.com/thewaler/ats-jobs-scraper) |
| `npm_upgrade_diff` | `npm-diff <pkg> <from> <to>` | Compare two npm releases without installing: Node engine compatibility, SPDX license policy, peer deps, install hooks & deprecations | 1 pairwise diff | [x402/MPP](https://tools.sooverfit.com/api/x402/npm-diff) ($0.008) · [Apify](https://apify.com/thewaler/npm-upgrade-diff) |
| `repo_eol_cve_audit` | `repo-eol <owner/repo>` | Audit GitHub manifests (`Dockerfile`, `package.json`, `pyproject.toml`, `go.mod`, etc.) against `endoflife.date`, OSV CVEs & CISA KEV | 1 public repo | [x402/MPP](https://tools.sooverfit.com/api/x402/repo-eol) ($0.012) · [Apify](https://apify.com/thewaler/repo-eol-cve-auditor) |

- **Live Web Sandboxes & Fix Pack UI:** [https://tools.sooverfit.com](https://tools.sooverfit.com) · [GEO Fix Pack](https://tools.sooverfit.com/geo-fix-pack)
- **Remote Streamable HTTP MCP (Zero Install, Zero Key):** `https://tools.sooverfit.com/mcp`
- **Official MCP Registry:** [`com.sooverfit.tools/sooverfit-mcp-tools`](https://registry.modelcontextprotocol.io/v0.1/servers?search=com.sooverfit.tools/sooverfit-mcp-tools)
- **December 2026 Empirical Benchmark (30 Top AI & Dev Sites):** [https://tools.sooverfit.com/benchmark](https://tools.sooverfit.com/benchmark) (CC BY 4.0 raw data — e.g. Resend/Cursor/Clerk/Modal/Render scored **100/A**, while OpenAI scored **76/C**, Hugging Face **78/C**, and Linear **80/B → 95/A** after running `geo_fix_pack`)
- **Dual-Protocol Paid Agent APIs (x402 Base USDC + MPP Tempo):** [`/.well-known/x402`](https://tools.sooverfit.com/.well-known/x402) · [`/openapi.json`](https://tools.sooverfit.com/openapi.json) · [x402scan](https://www.x402scan.com/server/tools.sooverfit.com) · [MPPScan](https://www.mppscan.com)

## Try & Inspect on Glama

Before installing, you can inspect this server on [Glama MCP Servers](https://glama.ai/mcp/servers/TheWaler/sooverfit-mcp-tools) or view the hosted Streamable HTTP listing on [Glama MCP Connectors](https://glama.ai/mcp/connectors/com.sooverfit.tools/sooverfit-mcp-tools) to browse all 8 tools, schemas, live endpoint uptime, and independent TDQS quality scores (Grade A).

---

## 10-Second Quickstart (Zero API Key Required)

### Option 1: Remote Streamable HTTP MCP (Fastest — One URL, No Install)

Connect Claude, Cursor, VS Code, Windsurf, or any Streamable HTTP MCP client directly to `https://tools.sooverfit.com/mcp` — **no local process and no API key needed** for single-target checks (add an optional `Authorization: Bearer <APIFY_TOKEN>` header for Apify bulk runs):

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

### Direct Agent Pay-Per-Call (Dual-Protocol x402 Base USDC + MPP Tempo)

All 8 tools (16 GET + POST routes) accept autonomous pay-per-call settlement with **zero account signup and zero API keys** via **x402 v2 (Base mainnet USDC)** and **MPP (Tempo mainnet OUSD/USDC.e)**:

```bash
# Discover all 16 dual-protocol paid routes
npx @agentcash/discovery discover https://tools.sooverfit.com
npx mppx discover validate https://tools.sooverfit.com/openapi.json

# Run a paid endpoint directly from your agent wallet
npx agentcash try https://tools.sooverfit.com
```

### Unlock Bulk Apify Actor Execution (Optional `APIFY_TOKEN`)

Need 25-page SEO crawls, 1,000-domain B2B enrichment, curated ATS presets (`ai-labs`, `devtools`, `fintech`), custom SPDX license allowlists, or multi-repo org audits? Pass `APIFY_TOKEN` in your MCP server env, or connect to Hosted Apify MCP:

```
https://mcp.apify.com/?tools=thewaler/geo-seo-ai-readiness-auditor,thewaler/website-contacts-tech-enricher,thewaler/ats-jobs-scraper,thewaler/npm-upgrade-diff,thewaler/repo-eol-cve-auditor
```

---

## CLI Usage

Run any of the 8 tools directly from your terminal with zero global install:

```bash
# 1. Generate commit-ready llms.txt, JSON-LD @graph & robots.txt Fix Pack + Before -> After score proof
npx -y github:TheWaler/sooverfit-mcp-tools fix-pack linear.app

# 2. Audit Technical SEO + AI crawler access + llms.txt
npx -y github:TheWaler/sooverfit-mcp-tools geo resend.com

# 3. Extract clean LLM-ready Markdown, GFM tables & metadata
npx -y github:TheWaler/sooverfit-mcp-tools extract https://resend.com

# 4. Monitor deduplicated Hacker News stories & comments
npx -y github:TheWaler/sooverfit-mcp-tools hn mcp --hours 72

# 5. Enrich a B2B domain (emails, MX/SPF/DMARC, tech stack, DNS SaaS signals)
npx -y github:TheWaler/sooverfit-mcp-tools contacts linear.app

# 6. Search live public ATS job boards (auto-detects bare slugs like "stripe")
npx -y github:TheWaler/sooverfit-mcp-tools jobs ashby:linear --keyword engineer

# 7. Pre-upgrade npm safety gate (no npm install required)
npx -y github:TheWaler/sooverfit-mcp-tools npm-diff express 4.21.2 5.1.0 --node 16.20.2

# 8. GitHub repo EOL + OSV CVE + CISA KEV compliance audit
npx -y github:TheWaler/sooverfit-mcp-tools repo-eol expressjs/express

# Emit raw JSON for CI/CD pipelines or jq
npx -y github:TheWaler/sooverfit-mcp-tools fix-pack linear.app --json
```

---

## Security & Architecture

- **Zero runtime npm dependencies** — uses only Node.js 18+ built-ins (`fetch`, `URLSearchParams`, `Buffer`).
- **Dual MCP STDIO framing** — speaks both newline-delimited JSON-RPC 2.0 (MCP `2025-03-26` / `2025-06-18`) and `Content-Length` framing.
- **Read-only & SSRF-protected** — all 8 tools are annotated `readOnlyHint: true`; backend APIs enforce strict SSRF guards against private/link-local IP ranges and verify-before-settle zero-charge error protection.
- **Transparent pricing** — free zero-key single-target checks; bulk runs via x402/MPP USDC ($0.005–$0.50) or pay-per-event Apify Actors with no start fee.

## Development & Tests

```bash
git clone https://github.com/TheWaler/sooverfit-mcp-tools.git
cd sooverfit-mcp-tools
npm test
```

## License

MIT — see [LICENSE](LICENSE).
