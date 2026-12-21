import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { PassThrough } from 'node:stream';
import { McpServer } from '../src/mcp.js';
import { executeTool, planExecution } from '../src/client.js';
import { runCli } from '../bin/cli.js';
import { TOOLS } from '../src/tools.js';

function startMockServers() {
  const requests = [];
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      requests.push({ method: req.method, url: req.url, headers: req.headers, body });
      res.setHeader('Content-Type', 'application/json');

      if (req.url.startsWith('/api/geo-audit')) {
        res.end(
          JSON.stringify({
            ok: true,
            result: {
              url: 'https://example.com/',
              overallScore: 95,
              grade: 'A',
              technicalSeoScore: 98,
              geoAiScore: 92,
              schemaScore: 95,
              socialScore: 95,
              llmsTxtStatus: 'excellent',
              aiSearchBotsBlockedCount: 0,
              sitemap: { found: true },
              schemaTypes: ['WebSite', 'Organization'],
              issues: []
            },
            actor: { storeUrl: 'https://apify.com/thewaler/geo-seo-ai-readiness-auditor' }
          })
        );
        return;
      }

      if (req.url.startsWith('/api/npm-diff')) {
        res.end(
          JSON.stringify({
            ok: true,
            result: {
              packageName: 'express',
              fromVersion: '4.21.2',
              toVersion: '5.1.0',
              verdict: 'hold',
              changeCount: 34,
              hookChanges: [],
              from: { license: 'MIT', nodeEngine: '>= 0.10.0' },
              to: { license: 'MIT', nodeEngine: '>= 18' },
              actions: ['Target excludes Node 16.20.2']
            },
            actor: { storeUrl: 'https://apify.com/thewaler/npm-upgrade-diff' }
          })
        );
        return;
      }

      if (req.url.startsWith('/v2/acts/')) {
        if (req.headers.authorization !== 'Bearer apify_api_test123') {
          res.statusCode = 401;
          res.end(JSON.stringify({ error: { message: 'Unauthorized' } }));
          return;
        }
        res.end(JSON.stringify([{ url: 'https://a.example', overallScore: 88 }, { url: 'https://b.example', overallScore: 72 }]));
        return;
      }

      if (req.url.startsWith('/api/geo-fix-pack')) {
        res.end(
          JSON.stringify({
            ok: true,
            domain: 'linear.app',
            pagesCrawled: 3,
            before: { overallScore: 80, grade: 'B' },
            after: { overallScore: 95, grade: 'A' },
            scoreDelta: 15,
            fixedIssues: [{ code: 'MISSING_JSON_LD', severity: 'high' }],
            files: { 'llms.txt': '# Linear', 'robots.txt': 'User-agent: *', 'schema.jsonld': '{}' }
          })
        );
        return;
      }

      if (req.url.startsWith('/api/page-extract')) {
        res.end(
          JSON.stringify({
            ok: true,
            result: {
              url: 'https://resend.com/',
              title: 'Resend',
              wordCount: 500,
              estimatedTokens: 700,
              headings: ['Email for developers'],
              tables: [],
              links: ['https://resend.com/docs'],
              markdown: '# Email for developers'
            }
          })
        );
        return;
      }

      if (req.url.startsWith('/api/hn-monitor')) {
        res.end(
          JSON.stringify({
            ok: true,
            threads: [{ storyTitle: 'Show HN: MCP Tools', matchCount: 3, points: 120, hnUrl: 'https://news.ycombinator.com/item?id=1' }],
            summary: { totalMatches: 3 }
          })
        );
        return;
      }

      res.statusCode = 404;
      res.end(JSON.stringify({ ok: false, error: 'Not found' }));
    });
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        requests,
        close: () => new Promise((r) => server.close(r))
      });
    });
  });
}

test('MCP server handles initialize, ping, notifications, and tools/list over NDJSON', async () => {
  const input = new PassThrough();
  const output = new PassThrough();
  const chunks = [];
  output.on('data', (c) => chunks.push(c.toString('utf8')));

  const server = new McpServer();
  const handle = server.attach(input, output);

  input.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } }) + '\n');
  input.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  input.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'ping' }) + '\n');
  input.write(JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'tools/list' }) + '\n');
  input.end();
  await handle.flush();

  const lines = chunks.join('').trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(lines.length, 3);
  assert.equal(lines[0].id, 1);
  assert.equal(lines[0].result.protocolVersion, '2025-06-18');
  assert.equal(lines[0].result.serverInfo.name, 'sooverfit-mcp-tools');
  assert.equal(lines[1].id, 2);
  assert.deepEqual(lines[1].result, {});
  assert.equal(lines[2].id, 3);
  assert.equal(lines[2].result.tools.length, 8);
  assert.equal(lines[2].result.tools.length, TOOLS.length);
  assert.ok(lines[2].result.tools.every((t) => t.annotations?.readOnlyHint === true));
});

test('MCP server supports Content-Length framing and echoes Content-Length responses', async () => {
  const input = new PassThrough();
  const output = new PassThrough();
  const chunks = [];
  output.on('data', (c) => chunks.push(c.toString('utf8')));

  const server = new McpServer();
  const handle = server.attach(input, output);

  const reqBody = JSON.stringify({ jsonrpc: '2.0', id: 9, method: 'ping' });
  input.write(`Content-Length: ${Buffer.byteLength(reqBody, 'utf8')}\r\n\r\n${reqBody}`);
  input.end();
  await handle.flush();

  const rawOut = chunks.join('');
  assert.match(rawOut, /^Content-Length: \d+\r\n\r\n/);
  const jsonPart = rawOut.split('\r\n\r\n')[1];
  assert.deepEqual(JSON.parse(jsonPart), { jsonrpc: '2.0', id: 9, result: {} });
});

test('planExecution routes single targets to free API and multi-target/presets to Apify', () => {
  const freePlan = planExecution('geo_seo_audit', { url: 'resend.com' });
  assert.equal(freePlan.mode, 'free');
  assert.equal(freePlan.endpoint, '/api/geo-audit');

  const batchPlan = planExecution('geo_seo_audit', { urls: ['a.com', 'b.com'], maxPagesPerDomain: 5 });
  assert.equal(batchPlan.mode, 'apify');
  assert.deepEqual(batchPlan.apifyInput.urls, ['a.com', 'b.com']);
  assert.equal(batchPlan.apifyInput.maxPagesPerDomain, 5);

  const presetPlan = planExecution('ats_jobs_search', { preset: 'ai-labs', keyword: 'engineer' });
  assert.equal(presetPlan.mode, 'apify');
  assert.equal(presetPlan.apifyInput.preset, 'ai-labs');
  assert.deepEqual(presetPlan.apifyInput.keywords, ['engineer']);

  const repoBatch = planExecution('repo_eol_cve_audit', { repos: ['a/b', 'c/d'] });
  assert.equal(repoBatch.mode, 'apify');
  assert.deepEqual(repoBatch.apifyInput.repositories, ['a/b', 'c/d']);
});

test('batch mode without APIFY_TOKEN returns actionable upgrade guidance', async () => {
  const res = await executeTool(
    'ats_jobs_search',
    { preset: 'devtools' },
    { apifyToken: '' }
  );
  assert.equal(res.isError, true);
  assert.equal(res.code, 'APIFY_TOKEN_REQUIRED');
  assert.match(res.text, /APIFY_TOKEN/);
  assert.match(res.text, /mcp\.apify\.com/);
});

test('executeTool calls free API and Apify batch API with Bearer auth properly', async () => {
  const mock = await startMockServers();
  try {
    const freeRes = await executeTool('geo_seo_audit', { url: 'example.com' }, { apiBase: mock.baseUrl });
    assert.equal(freeRes.isError, false);
    assert.match(freeRes.text, /95\/100 \(Grade A\)/);
    assert.equal(freeRes.structuredContent.result.overallScore, 95);

    const batchRes = await executeTool(
      'geo_seo_audit',
      { urls: ['a.example', 'b.example'] },
      { apifyBase: mock.baseUrl, apifyToken: 'apify_api_test123' }
    );
    assert.equal(batchRes.isError, false);
    assert.equal(batchRes.structuredContent.mode, 'apify_batch');
    assert.equal(batchRes.structuredContent.count, 2);

    const apifyReq = mock.requests.find((r) => r.url.startsWith('/v2/acts/'));
    assert.ok(apifyReq);
    assert.equal(apifyReq.headers.authorization, 'Bearer apify_api_test123');
    assert.deepEqual(JSON.parse(apifyReq.body), { urls: ['a.example', 'b.example'], maxPagesPerDomain: 1 });
  } finally {
    await mock.close();
  }
});

test('CLI executes npm-diff against mock API in markdown and --json modes', async () => {
  const mock = await startMockServers();
  try {
    let out = '';
    let err = '';
    const code = await runCli(
      ['npm-diff', 'express', '4.21.2', '5.1.0', '--node', '16.20.2'],
      { stdout: { write: (s) => (out += s) }, stderr: { write: (s) => (err += s) } },
      { apiBase: mock.baseUrl }
    );
    assert.equal(code, 0);
    assert.equal(err, '');
    assert.match(out, /\*\*HOLD\*\*/);

    let jsonOut = '';
    const code2 = await runCli(
      ['npm-diff', 'express', '4.21.2', '5.1.0', '--json'],
      { stdout: { write: (s) => (jsonOut += s) }, stderr: { write: () => {} } },
      { apiBase: mock.baseUrl }
    );
    assert.equal(code2, 0);
    const parsed = JSON.parse(jsonOut);
    assert.equal(parsed.result.verdict, 'hold');
  } finally {
    await mock.close();
  }
});

test('planExecution routes new tools (geo_fix_pack, page_extract_markdown, hn_keyword_monitor) to free and x402 modes', async () => {
  const fpFree = planExecution('geo_fix_pack', { url: 'linear.app', trainingBotPolicy: 'block' });
  assert.equal(fpFree.mode, 'free');
  assert.equal(fpFree.endpoint, '/api/geo-fix-pack');
  assert.equal(fpFree.query.trainingBotPolicy, 'block');

  const fpPaid = planExecution('geo_fix_pack', { url: 'linear.app', maxPages: 10, includeLlmsFull: true });
  assert.equal(fpPaid.mode, 'x402');

  const pePaid = planExecution('page_extract_markdown', { urls: ['https://a.com', 'https://b.com'] });
  assert.equal(pePaid.mode, 'x402');

  const hnPaid = planExecution('hn_keyword_monitor', { keywords: ['mcp', 'x402'] });
  assert.equal(hnPaid.mode, 'x402');

  const upgradeRes = await executeTool('geo_fix_pack', { url: 'linear.app', includeLlmsFull: true });
  assert.equal(upgradeRes.isError, true);
  assert.equal(upgradeRes.code, 'X402_PAYMENT_REQUIRED');
  assert.match(upgradeRes.text, /api\/x402\/geo-fix-pack/);
  assert.match(upgradeRes.text, /\$0\.50 USDC/);
});

test('CLI executes fix-pack, extract, and hn against mock API', async () => {
  const mock = await startMockServers();
  try {
    let fpOut = '';
    const c1 = await runCli(['fix-pack', 'linear.app'], { stdout: { write: (s) => (fpOut += s) }, stderr: { write: () => {} } }, { apiBase: mock.baseUrl });
    assert.equal(c1, 0);
    assert.match(fpOut, /80\/B -> \*\*95\/A\*\*/);
    assert.match(fpOut, /MISSING_JSON_LD/);
    assert.doesNotMatch(fpOut, /\[object Object\]/);

    let exOut = '';
    const c2 = await runCli(['extract', 'https://resend.com'], { stdout: { write: (s) => (exOut += s) }, stderr: { write: () => {} } }, { apiBase: mock.baseUrl });
    assert.equal(c2, 0);
    assert.match(exOut, /500 words/);

    let hnOut = '';
    const c3 = await runCli(['hn', 'mcp'], { stdout: { write: (s) => (hnOut += s) }, stderr: { write: () => {} } }, { apiBase: mock.baseUrl });
    assert.equal(c3, 0);
    assert.match(hnOut, /Show HN: MCP Tools/);
  } finally {
    await mock.close();
  }
});

test('MCP tools/call executes live against production https://tools.sooverfit.com', async () => {
  const server = new McpServer();
  const resp = await server.handleMessage({
    jsonrpc: '2.0',
    id: 42,
    method: 'tools/call',
    params: {
      name: 'geo_seo_audit',
      arguments: { url: 'tools.sooverfit.com' }
    }
  });
  assert.equal(resp.id, 42);
  assert.equal(resp.result.isError, false);
  assert.equal(resp.result.structuredContent.result.overallScore, 100);
  assert.match(resp.result.content[0].text, /100\/100 \(Grade A\)/);

  const fpResp = await server.handleMessage({
    jsonrpc: '2.0',
    id: 43,
    method: 'tools/call',
    params: {
      name: 'geo_fix_pack',
      arguments: { url: 'linear.app' }
    }
  });
  assert.equal(fpResp.id, 43);
  assert.equal(fpResp.result.isError, false);
  assert.equal(fpResp.result.structuredContent.ok, true);
  assert.ok(fpResp.result.structuredContent.after.overallScore >= fpResp.result.structuredContent.before.overallScore);
  assert.match(fpResp.result.content[0].text, /Verified Score Proof/);
});
