import { HOSTED_MCP_ALL_URL, TOOLS } from './tools.js';
import { executeTool } from './client.js';

export const SERVER_INFO = {
  name: 'sooverfit-mcp-tools',
  version: '1.3.0'
};

export const SUPPORTED_PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];

export const SERVER_INSTRUCTIONS = [
  'So Overfit MCP Tools provides 8 live developer, GEO/SEO audit & Fix Pack, URL-to-Markdown, Hacker News monitor, B2B contact/tech enrichment, ATS jobs, and security audit tools.',
  'Single-target checks run free with zero API key via https://tools.sooverfit.com.',
  `For bulk multi-target runs or full 15-page GEO Fix Packs ($0.50), pay directly per call via x402 (Base USDC) or MPP (Tempo) at https://tools.sooverfit.com/.well-known/x402, set APIFY_TOKEN, or connect to Hosted Apify MCP: ${HOSTED_MCP_ALL_URL}`
].join(' ');

export class McpServer {
  constructor(options = {}) {
    this.options = options;
    this.executeTool = options.executeTool || executeTool;
    this.framing = 'ndjson';
  }

  async handleMessage(msg) {
    if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0') {
      return {
        jsonrpc: '2.0',
        id: msg?.id ?? null,
        error: { code: -32600, message: 'Invalid Request' }
      };
    }

    const { id, method, params } = msg;
    const isNotification = id === undefined || id === null && method?.startsWith('notifications/');

    if (typeof method !== 'string') {
      if (id === undefined) return null;
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32600, message: 'Invalid Request: missing method' }
      };
    }

    if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
      return null;
    }

    if (method === 'ping') {
      return { jsonrpc: '2.0', id, result: {} };
    }

    if (method === 'initialize') {
      const requested = params?.protocolVersion;
      const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(requested)
        ? requested
        : '2025-03-26';
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion,
          capabilities: {
            tools: { listChanged: false }
          },
          serverInfo: SERVER_INFO,
          instructions: SERVER_INSTRUCTIONS
        }
      };
    }

    if (method === 'tools/list') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          tools: TOOLS.map((t) => ({
            name: t.name,
            title: t.title,
            description: t.description,
            inputSchema: t.inputSchema,
            annotations: t.annotations
          }))
        }
      };
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const toolArgs = params?.arguments || {};
      if (typeof toolName !== 'string' || !toolName) {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32602, message: 'Invalid params: missing tool name' }
        };
      }
      const outcome = await this.executeTool(toolName, toolArgs, this.options);
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: outcome.text }],
          structuredContent: outcome.structuredContent,
          isError: Boolean(outcome.isError)
        }
      };
    }

    if (isNotification) return null;

    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` }
    };
  }

  attach(input = process.stdin, output = process.stdout) {
    let buffer = Buffer.alloc(0);
    let queue = Promise.resolve();

    const writeResponse = (response) => {
      if (!response) return;
      const body = JSON.stringify(response);
      if (this.framing === 'content-length') {
        const len = Buffer.byteLength(body, 'utf8');
        output.write(`Content-Length: ${len}\r\n\r\n${body}`);
      } else {
        output.write(`${body}\n`);
      }
    };

    const enqueueRaw = (rawText) => {
      queue = queue.then(async () => {
        let msg;
        try {
          msg = JSON.parse(rawText);
        } catch {
          writeResponse({
            jsonrpc: '2.0',
            id: null,
            error: { code: -32700, message: 'Parse error' }
          });
          return;
        }
        try {
          const resp = await this.handleMessage(msg);
          writeResponse(resp);
        } catch (err) {
          if (msg?.id !== undefined) {
            writeResponse({
              jsonrpc: '2.0',
              id: msg.id,
              error: { code: -32603, message: err?.message || 'Internal error' }
            });
          }
        }
      });
    };

    const drainBuffer = () => {
      while (buffer.length > 0) {
        // Trim leading CR/LF between NDJSON frames
        let start = 0;
        while (start < buffer.length && (buffer[start] === 0x0a || buffer[start] === 0x0d)) {
          start++;
        }
        if (start > 0) buffer = buffer.subarray(start);
        if (buffer.length === 0) break;

        // Detect Content-Length header framing
        const prefix = buffer.subarray(0, Math.min(buffer.length, 32)).toString('ascii');
        if (/^Content-Length:/i.test(prefix)) {
          const sepIdx = buffer.indexOf('\r\n\r\n');
          if (sepIdx === -1) break;
          const headerText = buffer.subarray(0, sepIdx).toString('ascii');
          const match = headerText.match(/Content-Length:\s*(\d+)/i);
          if (!match) {
            buffer = buffer.subarray(sepIdx + 4);
            continue;
          }
          const contentLen = Number.parseInt(match[1], 10);
          const frameEnd = sepIdx + 4 + contentLen;
          if (buffer.length < frameEnd) break;
          this.framing = 'content-length';
          const body = buffer.subarray(sepIdx + 4, frameEnd).toString('utf8');
          buffer = buffer.subarray(frameEnd);
          enqueueRaw(body);
          continue;
        }

        // Default: newline-delimited JSON-RPC (MCP 2025-03-26+)
        const nlIdx = buffer.indexOf(0x0a);
        if (nlIdx === -1) break;
        this.framing = 'ndjson';
        const line = buffer.subarray(0, nlIdx).toString('utf8').trim();
        buffer = buffer.subarray(nlIdx + 1);
        if (line) enqueueRaw(line);
      }
    };

    input.on('data', (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, 'utf8');
      buffer = Buffer.concat([buffer, buf]);
      drainBuffer();
    });

    input.on('end', () => {
      const trailing = buffer.toString('utf8').trim();
      if (trailing && trailing.startsWith('{')) {
        enqueueRaw(trailing);
      }
    });

    return {
      flush: () => queue
    };
  }
}
