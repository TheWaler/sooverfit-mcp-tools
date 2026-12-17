export const DEFAULT_API_BASE = 'https://tools.sooverfit.com';
export const DEFAULT_APIFY_BASE = 'https://api.apify.com';
export const HOSTED_MCP_ALL_URL =
  'https://mcp.apify.com/?tools=thewaler/geo-seo-ai-readiness-auditor,thewaler/website-contacts-tech-enricher,thewaler/ats-jobs-scraper,thewaler/npm-upgrade-diff,thewaler/repo-eol-cve-auditor';

export const TOOLS = [
  {
    name: 'geo_seo_audit',
    title: 'SEO, GEO & AI Search Readiness Auditor',
    description:
      'Audit a website for Technical SEO and AI Search Readiness (GEO/AEO): checks robots.txt rules for 14 crawlers (GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot, Googlebot, Bingbot, etc.), validates /llms.txt and XML sitemaps, checks JSON-LD Schema.org, detects JS-only SPA shells, and returns 0-100 scores with prioritized fixes. Works free with zero API key for single-URL checks; set APIFY_TOKEN for multi-page crawls (up to 25 pages/domain) and bulk batches.',
    actorSlug: 'thewaler/geo-seo-ai-readiness-auditor',
    actorApiId: 'thewaler~geo-seo-ai-readiness-auditor',
    storeUrl: 'https://apify.com/thewaler/geo-seo-ai-readiness-auditor',
    mcpUrl: 'https://mcp.apify.com/?tools=thewaler/geo-seo-ai-readiness-auditor',
    webUrl: 'https://tools.sooverfit.com/geo-seo-audit',
    pricing: '$0.0035/page (FREE) down to $0.0023/page (GOLD), no start fee',
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    },
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'Single website URL or domain to audit free (e.g. "resend.com" or "https://linear.app").'
        },
        urls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Multiple URLs for bulk batch auditing (requires APIFY_TOKEN).'
        },
        maxPagesPerDomain: {
          type: 'integer',
          minimum: 1,
          maximum: 25,
          default: 1,
          description: 'Pages to crawl per domain (1 = free single-page check; 2-25 requires APIFY_TOKEN).'
        },
        onlyBelowScore: {
          type: 'integer',
          minimum: 0,
          maximum: 100,
          description: 'Optional agency filter in batch mode: only emit pages scoring below this threshold.'
        },
        onlyMissingLlmsTxt: {
          type: 'boolean',
          description: 'Optional agency filter in batch mode: only emit domains missing a valid /llms.txt.'
        },
        onlyBlockingAiSearchBots: {
          type: 'boolean',
          description: 'Optional agency filter in batch mode: only emit domains blocking AI search crawlers.'
        },
        useApify: {
          type: 'boolean',
          default: false,
          description: 'Force execution via Apify Actor (requires APIFY_TOKEN).'
        }
      },
      additionalProperties: false
    }
  },
  {
    name: 'website_contacts_enrich',
    title: 'Website Contacts, Emails, Socials & Tech Stack Enricher',
    description:
      'Enrich a B2B domain in one fast HTTP + DNS pass: extracts emails (including Cloudflare data-cfemail decoding), verifies MX records, discovers social profiles, detects 80+ web technologies, inspects SPF/DMARC, and surfaces internal SaaS stack signals from DNS TXT records (Notion, Slack, Stripe, HubSpot, OpenAI, etc.). Free with zero API key for single domains; set APIFY_TOKEN for bulk domain lists.',
    actorSlug: 'thewaler/website-contacts-tech-enricher',
    actorApiId: 'thewaler~website-contacts-tech-enricher',
    storeUrl: 'https://apify.com/thewaler/website-contacts-tech-enricher',
    mcpUrl: 'https://mcp.apify.com/?tools=thewaler/website-contacts-tech-enricher',
    webUrl: 'https://tools.sooverfit.com/website-contacts',
    pricing: '$0.0018/domain (FREE) down to $0.0012/domain (GOLD), no start fee',
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    },
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'Single domain or website URL to enrich free (e.g. "linear.app" or "resend.com").'
        },
        urls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Multiple domains for bulk enrichment (requires APIFY_TOKEN).'
        },
        maxSubpagesPerSite: {
          type: 'integer',
          minimum: 0,
          maximum: 8,
          default: 2,
          description: 'Subpages to crawl per site (0-2 = free mode; 3-8 requires APIFY_TOKEN).'
        },
        useApify: {
          type: 'boolean',
          default: false,
          description: 'Force execution via Apify Actor (requires APIFY_TOKEN).'
        }
      },
      additionalProperties: false
    }
  },
  {
    name: 'ats_jobs_search',
    title: 'Public ATS Jobs Scraper (Greenhouse, Ashby, Lever, SmartRecruiters, Recruitee)',
    description:
      'Fetch live open jobs, extracted salaries, remote status, and direct apply URLs from Greenhouse, Ashby, Lever, SmartRecruiters, and Recruitee public ATS boards — by typed target ("greenhouse:anthropic", "ashby:linear"), bare company slug ("stripe", auto-detected), or board URL. Free with zero API key for single-company checks (up to 5 matched jobs); set APIFY_TOKEN for multi-board batches, presets (ai-labs, devtools, fintech), and high job limits.',
    actorSlug: 'thewaler/ats-jobs-scraper',
    actorApiId: 'thewaler~ats-jobs-scraper',
    storeUrl: 'https://apify.com/thewaler/ats-jobs-scraper',
    mcpUrl: 'https://mcp.apify.com/?tools=thewaler/ats-jobs-scraper',
    webUrl: 'https://tools.sooverfit.com/ats-jobs',
    pricing: '$0.0025/matched job (FREE) down to $0.0016/job (GOLD), no start fee',
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    },
    inputSchema: {
      type: 'object',
      properties: {
        target: {
          type: 'string',
          description: 'Single ATS board target (e.g. "ashby:linear", "greenhouse:anthropic", "stripe", or full board URL).'
        },
        targets: {
          type: 'array',
          items: { type: 'string' },
          description: 'Multiple ATS targets for batch scraping (requires APIFY_TOKEN).'
        },
        preset: {
          type: 'string',
          enum: ['ai-labs', 'devtools', 'fintech'],
          description: 'Curated multi-company board preset (requires APIFY_TOKEN).'
        },
        keyword: {
          type: 'string',
          description: 'Optional case-insensitive keyword filter (e.g. "engineer", "product", "security").'
        },
        remoteOnly: {
          type: 'boolean',
          default: false,
          description: 'Only return remote-eligible roles.'
        },
        maxTotalJobs: {
          type: 'integer',
          minimum: 1,
          maximum: 500,
          default: 5,
          description: 'Maximum matched jobs to return (1-5 = free mode; >5 requires APIFY_TOKEN).'
        },
        useApify: {
          type: 'boolean',
          default: false,
          description: 'Force execution via Apify Actor (requires APIFY_TOKEN).'
        }
      },
      additionalProperties: false
    }
  },
  {
    name: 'npm_upgrade_diff',
    title: 'npm Upgrade Diff — Node Engine, SPDX License & Peer Dependency Gate',
    description:
      'Compare two exact public npm package releases without installing them: evaluates Node.js engine compatibility, SPDX license policy changes, peer/optional dependency shifts, install hooks (preinstall/postinstall), and deprecation warnings, returning an actionable verdict (safe, review, or hold). Free with zero API key; set APIFY_TOKEN for custom SPDX license allowlists or Apify CI/CD workflows.',
    actorSlug: 'thewaler/npm-upgrade-diff',
    actorApiId: 'thewaler~npm-upgrade-diff',
    storeUrl: 'https://apify.com/thewaler/npm-upgrade-diff',
    mcpUrl: 'https://mcp.apify.com/?tools=thewaler/npm-upgrade-diff',
    webUrl: 'https://tools.sooverfit.com/npm-upgrade-diff',
    pricing: '$0.010/comparison (FREE) down to $0.007/comparison (GOLD), no start fee',
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    },
    inputSchema: {
      type: 'object',
      properties: {
        packageName: {
          type: 'string',
          description: 'Public npm package name (e.g. "express" or "@types/node").'
        },
        fromVersion: {
          type: 'string',
          description: 'Current exact version (e.g. "4.21.2").'
        },
        toVersion: {
          type: 'string',
          description: 'Target exact version (e.g. "5.1.0").'
        },
        nodeVersion: {
          type: 'string',
          description: 'Optional target Node.js version to verify engines compatibility (e.g. "20.18.0" or "16.20.2").'
        },
        allowedLicenses: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional SPDX license allowlist enforced in Apify batch/policy mode (requires APIFY_TOKEN).'
        },
        useApify: {
          type: 'boolean',
          default: false,
          description: 'Force execution via Apify Actor (requires APIFY_TOKEN).'
        }
      },
      required: ['packageName', 'fromVersion', 'toVersion'],
      additionalProperties: false
    }
  },
  {
    name: 'repo_eol_cve_audit',
    title: 'GitHub Repo EOL & CVE/KEV Compliance Auditor',
    description:
      'Audit a public GitHub repository (Dockerfile, package.json, pyproject.toml, requirements.txt, go.mod, etc.) against endoflife.date lifecycle data, OSV.dev CVEs, and CISA KEV active exploits — returning a 0-100 compliance score, grade, and upgrade roadmap. Free with zero API key for single public repos; set APIFY_TOKEN for multi-repo org batches, private repos, and inline manifests.',
    actorSlug: 'thewaler/repo-eol-cve-auditor',
    actorApiId: 'thewaler~repo-eol-cve-auditor',
    storeUrl: 'https://apify.com/thewaler/repo-eol-cve-auditor',
    mcpUrl: 'https://mcp.apify.com/?tools=thewaler/repo-eol-cve-auditor',
    webUrl: 'https://tools.sooverfit.com/repo-eol-cve',
    pricing: '$0.025/repo audit (FREE) down to $0.016/audit (GOLD), no start fee',
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    },
    inputSchema: {
      type: 'object',
      properties: {
        repo: {
          type: 'string',
          description: 'Single public GitHub repository ("owner/repo" or full GitHub URL, e.g. "expressjs/express").'
        },
        repos: {
          type: 'array',
          items: { type: 'string' },
          description: 'Multiple GitHub repositories for org-wide compliance audits (requires APIFY_TOKEN).'
        },
        endingSoonDays: {
          type: 'integer',
          minimum: 1,
          maximum: 730,
          default: 180,
          description: 'Flag runtimes reaching end-of-life within this many days (batch mode customization).'
        },
        useApify: {
          type: 'boolean',
          default: false,
          description: 'Force execution via Apify Actor (requires APIFY_TOKEN).'
        }
      },
      additionalProperties: false
    }
  }
];

export const TOOL_MAP = new Map(TOOLS.map((t) => [t.name, t]));
