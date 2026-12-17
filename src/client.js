import {
  DEFAULT_API_BASE,
  DEFAULT_APIFY_BASE,
  HOSTED_MCP_ALL_URL,
  TOOL_MAP
} from './tools.js';

const USER_AGENT = 'sooverfit-mcp-tools/1.0.0 (+https://tools.sooverfit.com)';

function cleanString(v, max = 300) {
  if (typeof v !== 'string') return '';
  return v.trim().slice(0, max);
}

function cleanStringArray(arr, maxItems = 200, maxLen = 300) {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((x) => cleanString(String(x ?? ''), maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function buildUpgradeMessage(tool, reason) {
  return [
    `Batch/advanced mode requested (${reason}), which exceeds the free single-target sandbox cap.`,
    '',
    'How to unlock bulk & scheduled execution (pay-per-event, no start fee):',
    `1. Set APIFY_TOKEN in your MCP client env and re-run the exact same tool call, OR`,
    `2. Connect directly to Hosted MCP: ${tool.mcpUrl}`,
    `3. Or run via Apify Store: ${tool.storeUrl} (${tool.pricing})`,
    `4. All 5 tools hosted together: ${HOSTED_MCP_ALL_URL}`
  ].join('\n');
}

export function planExecution(name, rawArgs = {}) {
  const tool = TOOL_MAP.get(name);
  if (!tool) {
    return { error: `Unknown tool: ${name}`, code: 'UNKNOWN_TOOL' };
  }
  const args = rawArgs && typeof rawArgs === 'object' ? rawArgs : {};
  const forceApify = args.useApify === true;

  if (name === 'geo_seo_audit') {
    const urls = cleanStringArray(args.urls);
    const single = cleanString(args.url);
    const allUrls = urls.length ? urls : single ? [single] : [];
    if (!allUrls.length) {
      return { error: 'Missing required parameter: url (or urls array for batch mode).', code: 'INVALID_INPUT' };
    }
    const maxPages = Number.isInteger(args.maxPagesPerDomain) ? args.maxPagesPerDomain : 1;
    const hasBatchFilters =
      args.onlyBelowScore !== undefined ||
      args.onlyMissingLlmsTxt === true ||
      args.onlyBlockingAiSearchBots === true;
    const needsBatch = forceApify || allUrls.length > 1 || maxPages > 1 || hasBatchFilters;
    if (needsBatch) {
      const reason =
        allUrls.length > 1
          ? `${allUrls.length} URLs`
          : maxPages > 1
            ? `maxPagesPerDomain=${maxPages}`
            : hasBatchFilters
              ? 'agency filters'
              : 'useApify=true';
      const apifyInput = { urls: allUrls, maxPagesPerDomain: Math.min(Math.max(maxPages, 1), 25) };
      if (args.onlyBelowScore !== undefined) apifyInput.onlyBelowScore = args.onlyBelowScore;
      if (args.onlyMissingLlmsTxt !== undefined) apifyInput.onlyMissingLlmsTxt = args.onlyMissingLlmsTxt;
      if (args.onlyBlockingAiSearchBots !== undefined) {
        apifyInput.onlyBlockingAiSearchBots = args.onlyBlockingAiSearchBots;
      }
      return { mode: 'apify', tool, reason, apifyInput };
    }
    return { mode: 'free', tool, endpoint: '/api/geo-audit', query: { url: allUrls[0] } };
  }

  if (name === 'website_contacts_enrich') {
    const urls = cleanStringArray(args.urls);
    const single = cleanString(args.url);
    const allUrls = urls.length ? urls : single ? [single] : [];
    if (!allUrls.length) {
      return { error: 'Missing required parameter: url (or urls array for batch mode).', code: 'INVALID_INPUT' };
    }
    const maxSubpages = Number.isInteger(args.maxSubpagesPerSite) ? args.maxSubpagesPerSite : 2;
    const needsBatch = forceApify || allUrls.length > 1 || maxSubpages > 2;
    if (needsBatch) {
      const reason =
        allUrls.length > 1
          ? `${allUrls.length} domains`
          : maxSubpages > 2
            ? `maxSubpagesPerSite=${maxSubpages}`
            : 'useApify=true';
      return {
        mode: 'apify',
        tool,
        reason,
        apifyInput: {
          urls: allUrls,
          maxSubpagesPerSite: Math.min(Math.max(maxSubpages, 0), 8),
          checkDns: true,
          extractTechStack: true,
          checkLlmsTxt: true
        }
      };
    }
    return { mode: 'free', tool, endpoint: '/api/contacts-enrich', query: { url: allUrls[0] } };
  }

  if (name === 'ats_jobs_search') {
    const targets = cleanStringArray(args.targets);
    const single = cleanString(args.target);
    const allTargets = targets.length ? targets : single ? [single] : [];
    const preset = cleanString(args.preset);
    if (!allTargets.length && !preset) {
      return {
        error: 'Missing required parameter: target (e.g. "ashby:linear" or "stripe"), targets, or preset.',
        code: 'INVALID_INPUT'
      };
    }
    const keyword = cleanString(args.keyword, 80);
    const remoteOnly = args.remoteOnly === true;
    const maxTotalJobs = Number.isInteger(args.maxTotalJobs) ? args.maxTotalJobs : 5;
    const needsBatch = forceApify || Boolean(preset) || allTargets.length > 1 || maxTotalJobs > 5;
    if (needsBatch) {
      const reason = preset
        ? `preset="${preset}"`
        : allTargets.length > 1
          ? `${allTargets.length} targets`
          : maxTotalJobs > 5
            ? `maxTotalJobs=${maxTotalJobs}`
            : 'useApify=true';
      const apifyInput = {
        remoteOnly,
        maxTotalJobs: Math.min(Math.max(maxTotalJobs, 1), 500)
      };
      if (allTargets.length) apifyInput.targets = allTargets;
      if (preset) apifyInput.preset = preset;
      if (keyword) apifyInput.keywords = [keyword];
      return { mode: 'apify', tool, reason, apifyInput };
    }
    const query = { target: allTargets[0] };
    if (keyword) query.keyword = keyword;
    if (remoteOnly) query.remoteOnly = 'true';
    return { mode: 'free', tool, endpoint: '/api/ats-jobs', query };
  }

  if (name === 'npm_upgrade_diff') {
    const packageName = cleanString(args.packageName, 214);
    const fromVersion = cleanString(args.fromVersion, 64);
    const toVersion = cleanString(args.toVersion, 64);
    const nodeVersion = cleanString(args.nodeVersion, 64);
    const allowedLicenses = cleanStringArray(args.allowedLicenses, 50, 64);
    if (!packageName || !fromVersion || !toVersion) {
      return {
        error: 'Required parameters: packageName, fromVersion, toVersion (e.g. express 4.21.2 -> 5.1.0).',
        code: 'INVALID_INPUT'
      };
    }
    const needsBatch = forceApify || allowedLicenses.length > 0;
    if (needsBatch) {
      const reason = allowedLicenses.length > 0 ? 'custom SPDX allowedLicenses policy' : 'useApify=true';
      const apifyInput = { packageName, fromVersion, toVersion };
      if (nodeVersion) apifyInput.nodeVersion = nodeVersion;
      if (allowedLicenses.length) apifyInput.allowedLicenses = allowedLicenses;
      return { mode: 'apify', tool, reason, apifyInput };
    }
    const query = { packageName, fromVersion, toVersion };
    if (nodeVersion) query.nodeVersion = nodeVersion;
    return { mode: 'free', tool, endpoint: '/api/npm-diff', query };
  }

  if (name === 'repo_eol_cve_audit') {
    const repos = cleanStringArray(args.repos);
    const single = cleanString(args.repo);
    const allRepos = repos.length ? repos : single ? [single] : [];
    if (!allRepos.length) {
      return { error: 'Missing required parameter: repo (e.g. "expressjs/express") or repos array.', code: 'INVALID_INPUT' };
    }
    const endingSoonDays = Number.isInteger(args.endingSoonDays) ? args.endingSoonDays : 180;
    const needsBatch = forceApify || allRepos.length > 1 || endingSoonDays !== 180;
    if (needsBatch) {
      const reason =
        allRepos.length > 1
          ? `${allRepos.length} repositories`
          : endingSoonDays !== 180
            ? `endingSoonDays=${endingSoonDays}`
            : 'useApify=true';
      return {
        mode: 'apify',
        tool,
        reason,
        apifyInput: {
          repositories: allRepos,
          endingSoonDays: Math.min(Math.max(endingSoonDays, 1), 730)
        }
      };
    }
    return { mode: 'free', tool, endpoint: '/api/repo-eol', query: { repo: allRepos[0] } };
  }

  return { error: `Unsupported tool: ${name}`, code: 'UNKNOWN_TOOL' };
}

export function formatSummary(name, payload, mode) {
  if (mode === 'apify') {
    const items = Array.isArray(payload.items) ? payload.items : [];
    const lines = [
      `## ${payload.actor.slug} (Apify Batch Mode)`,
      `Returned **${items.length}** dataset item(s).`,
      ''
    ];
    for (const item of items.slice(0, 10)) {
      lines.push(`- ${JSON.stringify(item).slice(0, 240)}`);
    }
    if (items.length > 10) {
      lines.push(`…and ${items.length - 10} more item(s) in structuredContent.`);
    }
    return lines.join('\n');
  }

  const r = payload.result || {};
  if (name === 'geo_seo_audit') {
    const issues = Array.isArray(r.issues) ? r.issues : [];
    const topIssues = issues
      .slice(0, 5)
      .map((i) => `  - [${i.severity || 'info'}] ${i.code || i.title || i.message}`);
    const hasSitemap = Boolean(r.sitemap?.found ?? r.hasSitemap);
    return [
      `## GEO & SEO Audit: ${r.url || r.domain || 'target'}`,
      `- **Overall Score:** ${r.overallScore ?? r.compositeScore ?? 'N/A'}/100 (Grade ${r.grade ?? 'N/A'})`,
      `- **Sub-scores:** Technical SEO ${r.technicalSeoScore ?? 'N/A'} | GEO/AI ${r.geoAiScore ?? 'N/A'} | Schema ${r.schemaScore ?? 'N/A'} | Social ${r.socialScore ?? 'N/A'}`,
      `- **llms.txt:** ${r.llmsTxtStatus ?? 'unknown'} | **AI Search Bots Blocked:** ${r.aiSearchBotsBlockedCount ?? 0} | **Sitemap:** ${hasSitemap ? 'yes' : 'no'}`,
      `- **Schema Types:** ${Array.isArray(r.schemaTypes) && r.schemaTypes.length ? r.schemaTypes.join(', ') : 'none'}`,
      `- **Issues (${issues.length}):**`,
      ...(topIssues.length ? topIssues : ['  - None']),
      '',
      `_Bulk crawls (up to 25 pages/domain, 200+ URLs): ${payload.actor?.storeUrl}_`
    ].join('\n');
  }

  if (name === 'website_contacts_enrich') {
    const emails = Array.isArray(r.emails) ? r.emails : [];
    const techNames = Array.isArray(r.techNames)
      ? r.techNames
      : Array.isArray(r.technologies)
        ? r.technologies.map((t) => (typeof t === 'string' ? t : t.name)).filter(Boolean)
        : [];
    const saas = Array.isArray(r.techSummary?.dnsSaasSignals)
      ? r.techSummary.dnsSaasSignals
      : Array.isArray(r.technologies)
        ? r.technologies.filter((t) => t?.category === 'dnsSaasSignals').map((t) => t.name)
        : [];
    const socials =
      r.socials && typeof r.socials === 'object'
        ? Object.keys(r.socials).filter((k) => Array.isArray(r.socials[k]) ? r.socials[k].length > 0 : Boolean(r.socials[k]))
        : [];
    const dns = r.dns || {};
    return [
      `## Website Contacts & Tech Stack: ${r.domain || r.finalUrl || 'target'}`,
      `- **Company:** ${r.companyName || r.title || r.domain || 'unknown'}`,
      `- **Emails (${emails.length}):** ${emails.slice(0, 8).map((e) => (typeof e === 'string' ? e : e.email || e.value)).join(', ') || 'none found'}`,
      `- **Email Infra:** Provider=${r.emailProvider || 'unknown'} | MX=${r.hasMx ?? dns.hasMx ?? 'unknown'} | SPF=${dns.spfPresent ?? dns.hasSpf ?? 'unknown'} | DMARC=${dns.dmarcPresent ?? dns.hasDmarc ?? 'unknown'}${dns.dmarcPolicy ? ` (${dns.dmarcPolicy})` : ''}`,
      `- **Technologies (${techNames.length}):** ${techNames.slice(0, 12).join(', ') || 'none detected'}`,
      `- **DNS TXT SaaS Signals (${saas.length}):** ${saas.slice(0, 10).join(', ') || 'none'}`,
      `- **Social Profiles (${socials.length}):** ${socials.join(', ') || 'none'}`,
      '',
      `_Bulk enrichment (1,000 domains for $1.80): ${payload.actor?.storeUrl}_`
    ].join('\n');
  }

  if (name === 'ats_jobs_search') {
    const jobs = Array.isArray(payload.jobs) ? payload.jobs : [];
    const s = payload.summary || {};
    const scanned = s.scannedJobs ?? s.totalScannedJobs ?? jobs.length;
    const lines = [
      `## Public ATS Jobs (${s.matchedJobs ?? jobs.length} matched / ${scanned} scanned; showing ${jobs.length})`
    ];
    for (const j of jobs.slice(0, 10)) {
      const sal = j.salaryRaw || (j.salaryMin ? `${j.salaryMin}-${j.salaryMax} ${j.salaryCurrency || ''}`.trim() : '');
      const loc = j.location || (j.isRemote ? 'Remote' : 'Unspecified');
      lines.push(`- **${j.title}** (${j.company || j.ats}) — ${loc}${sal ? ` | ${sal}` : ''} | ${j.applyUrl || j.jobUrl || ''}`);
    }
    lines.push('', `_Bulk presets (ai-labs, devtools, fintech) & 100+ boards: ${payload.actor?.storeUrl}_`);
    return lines.join('\n');
  }

  if (name === 'npm_upgrade_diff') {
    const actions = Array.isArray(r.actions) ? r.actions : [];
    const changeCount = r.changeCount ?? (Array.isArray(r.changes) ? r.changes.length : 0);
    const fromNode = r.from?.nodeRange ?? r.from?.nodeEngine ?? r.from?.engines?.node ?? 'any';
    const toNode = r.to?.nodeRange ?? r.to?.nodeEngine ?? r.to?.engines?.node ?? 'any';
    return [
      `## npm Upgrade Diff: ${r.packageName || ''} (${r.fromVersion || ''} -> ${r.toVersion || ''})`,
      `- **Verdict:** **${String(r.verdict || 'unknown').toUpperCase()}**`,
      `- **Dependency Changes:** ${changeCount} | **Install Hook Changes:** ${Array.isArray(r.hookChanges) ? r.hookChanges.length : 0}`,
      `- **Licenses:** ${r.from?.license ?? 'unknown'} -> ${r.to?.license ?? 'unknown'}`,
      `- **Node Engines:** ${fromNode} -> ${toNode}`,
      ...(actions.length ? ['- **Actions:**', ...actions.slice(0, 5).map((a) => `  - ${a}`)] : []),
      '',
      `_CI/CD policy gates & custom SPDX allowlists: ${payload.actor?.storeUrl}_`
    ].join('\n');
  }

  if (name === 'repo_eol_cve_audit') {
    const rems = Array.isArray(r.remediations) ? r.remediations : [];
    return [
      `## Repo EOL & CVE Audit: ${r.target || r.repoMeta?.fullName || 'target'}`,
      `- **Compliance Score:** ${r.complianceScore ?? 'N/A'}/100 (Grade ${r.complianceGrade ?? 'N/A'})`,
      `- **EOL Runtimes:** ${r.eolCount ?? 0} (ending soon: ${r.endingSoonCount ?? 0}) | **Vulnerable Packages:** ${r.vulnerablePackageCount ?? 0} | **CISA KEV:** ${r.cisaKevCount ?? 0}`,
      `- **Manifests:** ${Array.isArray(r.discoveredFiles) ? r.discoveredFiles.join(', ') : 'none'} | **Dependencies Scanned:** ${r.scannedDependencyCount ?? 0}`,
      ...(rems.length ? ['- **Top Remediations:**', ...rems.slice(0, 5).map((m) => `  - [${m.priority}] ${m.message}`)] : []),
      '',
      `_Multi-repo org audits & private repos: ${payload.actor?.storeUrl}_`
    ].join('\n');
  }

  return JSON.stringify(payload, null, 2);
}

export async function executeTool(name, args = {}, options = {}) {
  const plan = planExecution(name, args);
  if (plan.error) {
    return {
      ok: false,
      isError: true,
      code: plan.code,
      text: plan.error,
      structuredContent: { ok: false, code: plan.code, error: plan.error }
    };
  }

  const fetchImpl = options.fetch || globalThis.fetch;
  const apiBase = (options.apiBase || process.env.SOOVERFIT_API_BASE || DEFAULT_API_BASE).replace(/\/+$/, '');
  const apifyBase = (options.apifyBase || DEFAULT_APIFY_BASE).replace(/\/+$/, '');
  const apifyToken = cleanString(options.apifyToken ?? process.env.APIFY_TOKEN ?? '', 200);
  const timeoutMs = options.timeoutMs || 45000;

  if (plan.mode === 'apify') {
    if (!apifyToken) {
      const msg = buildUpgradeMessage(plan.tool, plan.reason);
      return {
        ok: false,
        isError: true,
        code: 'APIFY_TOKEN_REQUIRED',
        text: msg,
        structuredContent: {
          ok: false,
          code: 'APIFY_TOKEN_REQUIRED',
          reason: plan.reason,
          storeUrl: plan.tool.storeUrl,
          mcpUrl: plan.tool.mcpUrl,
          hostedAllMcpUrl: HOSTED_MCP_ALL_URL,
          pricing: plan.tool.pricing
        }
      };
    }

    const url = `${apifyBase}/v2/acts/${encodeURIComponent(plan.tool.actorApiId)}/run-sync-get-dataset-items`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.apifyTimeoutMs || 120000);
    try {
      const res = await fetchImpl(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apifyToken}`,
          'Content-Type': 'application/json',
          'User-Agent': USER_AGENT
        },
        body: JSON.stringify(plan.apifyInput),
        signal: controller.signal
      });
      const text = await res.text();
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = { raw: text.slice(0, 500) };
      }
      if (!res.ok) {
        const errMsg = parsed?.error?.message || `Apify API HTTP ${res.status}`;
        return {
          ok: false,
          isError: true,
          code: 'APIFY_API_ERROR',
          text: `Apify batch execution failed: ${errMsg}`,
          structuredContent: { ok: false, status: res.status, error: errMsg }
        };
      }
      const items = Array.isArray(parsed) ? parsed : [parsed];
      const payload = {
        ok: true,
        mode: 'apify_batch',
        count: items.length,
        items,
        actor: {
          slug: plan.tool.actorSlug,
          storeUrl: plan.tool.storeUrl,
          mcpUrl: plan.tool.mcpUrl,
          pricing: plan.tool.pricing
        }
      };
      return {
        ok: true,
        isError: false,
        text: formatSummary(name, payload, 'apify'),
        structuredContent: payload
      };
    } catch (err) {
      return {
        ok: false,
        isError: true,
        code: 'NETWORK_ERROR',
        text: `Apify request error: ${err.message || String(err)}`,
        structuredContent: { ok: false, error: err.message || String(err) }
      };
    } finally {
      clearTimeout(timer);
    }
  }

  // Free single-target mode via tools.sooverfit.com
  const qs = new URLSearchParams(plan.query).toString();
  const url = `${apiBase}${plan.endpoint}?${qs}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': USER_AGENT
      },
      signal: controller.signal
    });
    const text = await res.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      return {
        ok: false,
        isError: true,
        code: 'INVALID_RESPONSE',
        text: `Unexpected non-JSON response (HTTP ${res.status}) from ${plan.endpoint}`,
        structuredContent: { ok: false, status: res.status }
      };
    }
    if (!res.ok || parsed.ok === false) {
      const errMsg = parsed.error || `HTTP ${res.status}`;
      return {
        ok: false,
        isError: true,
        code: parsed.code || `HTTP_${res.status}`,
        text: `Error: ${errMsg}`,
        structuredContent: parsed
      };
    }
    return {
      ok: true,
      isError: false,
      text: formatSummary(name, parsed, 'free'),
      structuredContent: parsed
    };
  } catch (err) {
    return {
      ok: false,
      isError: true,
      code: 'NETWORK_ERROR',
      text: `Request failed: ${err.message || String(err)}`,
      structuredContent: { ok: false, error: err.message || String(err) }
    };
  } finally {
    clearTimeout(timer);
  }
}
