// Lightweight API client with retry and exponential backoff
// Reads base URL from env BACKEND_BASE_URL if available; falls back to relative URLs

const DEFAULT_BASE_URL = (typeof process !== 'undefined' && process.env && process.env.BACKEND_BASE_URL) || '';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, options = {}, { retries = 2, baseDelayMs = 250 } = {}) {
  let attempt = 0;
  let lastError;
  while (attempt <= retries) {
    try {
      const res = await fetch(url, options);
      return res;
    } catch (err) {
      lastError = err;
      if (attempt === retries) break;
      const delay = baseDelayMs * Math.pow(2, attempt);
      await sleep(delay);
      attempt += 1;
    }
  }
  throw lastError;
}

function joinUrl(base, path) {
  if (!base) return path;
  if (base.endsWith('/') && path.startsWith('/')) return base.slice(1) + path;
  if (!base.endsWith('/') && !path.startsWith('/')) return base + '/' + path;
  return base + path;
}

function toJsonHeaders(extra) {
  return Object.assign({ 'Content-Type': 'application/json' }, extra || {});
}

class IntegrationsApiClient {
  constructor({ baseUrl } = {}) {
    this.baseUrl = baseUrl != null ? baseUrl : DEFAULT_BASE_URL;
  }

  async getModels({ signal } = {}) {
    const url = joinUrl(this.baseUrl, '/api/integrations/models');
    const res = await fetchWithRetry(url, { method: 'GET', signal });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`GET /models failed: ${res.status} ${text}`);
    }
    return res.json();
  }

  async saveModelMetadata(metadata, { signal } = {}) {
    const url = joinUrl(this.baseUrl, '/api/integrations/models/metadata');
    const res = await fetchWithRetry(url, {
      method: 'POST',
      headers: toJsonHeaders(),
      body: JSON.stringify(metadata),
      signal,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`POST /models/metadata failed: ${res.status} ${text}`);
    }
    return res.json();
  }

  async uploadModelFile(fileOrBlob, fields = {}, { signal } = {}) {
    const url = joinUrl(this.baseUrl, '/api/integrations/models/upload');
    const form = new FormData();
    Object.entries(fields || {}).forEach(([k, v]) => form.append(k, v));
    form.append('file', fileOrBlob);
    const res = await fetchWithRetry(url, { method: 'POST', body: form, signal });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`POST /models/upload failed: ${res.status} ${text}`);
    }
    return res.json();
  }
}

// UMD-lite export pattern to work in both ESM and browser <script type="module">
(function exposeGlobal() {
  const root = (typeof window !== 'undefined' ? window : globalThis);
  root.IntegrationsApiClient = IntegrationsApiClient;
})();

// Named export for bundlers (will be ignored in plain browsers)
try {
  // eslint-disable-next-line no-undef
  if (typeof module !== 'undefined') module.exports = { IntegrationsApiClient };
} catch (_) {}


