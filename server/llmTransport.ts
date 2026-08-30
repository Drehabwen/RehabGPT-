/**
 * llmTransport — Low-level HTTPS transport with optional proxy support.
 *
 * Extracted from llmClient.ts to keep the LLM API functions focused on
 * request/response semantics rather than connection plumbing.
 *
 * Uses Node's native https module + https-proxy-agent because:
 * - Node 18+'s built-in fetch (undici) doesn't respect HTTP_PROXY/HTTPS_PROXY
 * - undici's ProxyAgent has compatibility issues across Node versions
 */

import https from 'node:https';
import http from 'node:http';
import { URL } from 'node:url';
import { createRequire } from 'node:module';

// ── Proxy agent (lazy-init) ──

let HttpsProxyAgent: any = undefined;
try {
  const _require = createRequire(import.meta.url);
  const mod = _require('https-proxy-agent');
  HttpsProxyAgent = mod.HttpsProxyAgent;
} catch {
  // https-proxy-agent not installed — fall back to direct connection
}

export function createProxyAgent(targetUrl: string): http.Agent | https.Agent | undefined {
  const proxyUrl = process.env.HTTPS_PROXY || process.env.HTTP_PROXY;
  if (!proxyUrl || !HttpsProxyAgent) return undefined;

  // Only use proxy for external URLs (not localhost)
  if (targetUrl.includes('localhost') || targetUrl.includes('127.0.0.1')) return undefined;

  return new HttpsProxyAgent(proxyUrl);
}

// ── HTTP helpers ──

export interface HttpResult {
  status: number;
  body: string;
  headers: http.IncomingHttpHeaders;
}

export interface HttpRequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  agent?: http.Agent | https.Agent;
  timeout?: number;
}

/**
 * Perform a non-streaming HTTP request and return status + body.
 */
export function httpsRequest(urlStr: string, options: HttpRequestOptions = {}): Promise<HttpResult> {
  return new Promise((resolve, reject) => {
    const url = new URL(urlStr);
    const isHttps = url.protocol === 'https:';
    const mod = isHttps ? https : http;

    const reqOpts: https.RequestOptions = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      method: options.method || 'GET',
      headers: {
        ...options.headers,
        'Content-Length': options.body ? Buffer.byteLength(options.body).toString() : undefined,
      },
      agent: options.agent,
      timeout: options.timeout ?? 30000,
    };

    const req = mod.request(reqOpts, (res) => {
      let data = '';
      res.on('data', (chunk: Buffer) => { data += chunk.toString(); });
      res.on('end', () => resolve({ status: res.statusCode || 0, body: data, headers: res.headers }));
    });

    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Request timeout')); });

    if (options.body) req.write(options.body);
    req.end();
  });
}

/**
 * Perform a streaming HTTP request and return the raw IncomingMessage.
 * The caller is responsible for consuming the response body.
 */
export function httpsStreamRequest(
  urlStr: string,
  options: HttpRequestOptions = {},
): Promise<http.IncomingMessage> {
  return new Promise((resolve, reject) => {
    const url = new URL(urlStr);
    const isHttps = url.protocol === 'https:';
    const mod = isHttps ? https : http;

    const reqOpts: https.RequestOptions = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      method: options.method || 'POST',
      headers: {
        ...options.headers,
        'Content-Length': options.body ? Buffer.byteLength(options.body).toString() : undefined,
      },
      agent: options.agent,
      timeout: options.timeout ?? 60000,
    };

    const req = mod.request(reqOpts, resolve);
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Stream request timeout')); });

    if (options.body) req.write(options.body);
    req.end();
  });
}
