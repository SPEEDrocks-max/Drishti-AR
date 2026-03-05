// Provenance utilities: compute SHA256 and record provenance optionally with blockchain proof

const root = (typeof window !== 'undefined' ? window : globalThis);
const ns = (root.__integrations__ = root.__integrations__ || {});

const DEFAULT_USE_PROOF = (typeof process !== 'undefined' && process.env && process.env.USE_BLOCKCHAIN_PROOF === 'true') || false;
const DEFAULT_PROOF_ENDPOINT = (typeof process !== 'undefined' && process.env && process.env.PROOF_SERVICE_ENDPOINT) || '';

async function computeSha256(input) {
  // input: Blob/File/ArrayBuffer/Uint8Array/string
  let data;
  if (typeof Blob !== 'undefined' && input instanceof Blob) {
    data = await input.arrayBuffer();
  } else if (typeof input === 'string') {
    if (root.TextEncoder) {
      data = new TextEncoder().encode(input);
    } else {
      // Node fallback
      const { Buffer } = await import('buffer');
      data = Buffer.from(input, 'utf8');
    }
  } else if (input instanceof ArrayBuffer) {
    data = input;
  } else if (ArrayBuffer.isView(input)) {
    data = input.buffer;
  } else {
    throw new Error('computeSha256: unsupported input type');
  }

  // Prefer Web Crypto API
  if (root.crypto && root.crypto.subtle && root.crypto.subtle.digest) {
    const hash = await root.crypto.subtle.digest('SHA-256', data);
    const bytes = new Uint8Array(hash);
    return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  // Node fallback
  try {
    const nodeCrypto = await import('crypto');
    const hash = nodeCrypto.createHash('sha256');
    hash.update(Buffer.from(data));
    return hash.digest('hex');
  } catch (_) {
    throw new Error('computeSha256: no crypto available');
  }
}

function getConfig() {
  const cfg = (ns.config && ns.config.provenance) || {};
  return {
    useProof: cfg.useProof ?? DEFAULT_USE_PROOF,
    proofEndpoint: cfg.proofEndpoint ?? DEFAULT_PROOF_ENDPOINT,
    backendProvenanceEndpoint: cfg.backendProvenanceEndpoint || '',
  };
}

async function sendToProofService(fileHash, { endpoint } = {}) {
  const { proofEndpoint, useProof } = getConfig();
  if (!useProof) return { ok: true, skipped: true };
  const url = endpoint || proofEndpoint;
  if (!url) return { ok: false, error: 'No proof endpoint configured' };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file_hash: fileHash, timestamp: new Date().toISOString() }),
    });
    if (!res.ok) return { ok: false, status: res.status, text: await res.text().catch(() => '') };
    return { ok: true, result: await res.json().catch(() => ({})) };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

function saveProvenanceLocally(record) {
  try {
    const key = '__integrations_provenance__';
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    list.push(record);
    localStorage.setItem(key, JSON.stringify(list));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

async function saveProvenanceToBackend(record, endpoint) {
  if (!endpoint) return { ok: false, error: 'No backend provenance endpoint' };
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(record),
    });
    if (!res.ok) return { ok: false, status: res.status, text: await res.text().catch(() => '') };
    return { ok: true, result: await res.json().catch(() => ({})) };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

export async function recordProvenance({ fileHash, uploadedAt, uploadedBy, sourceUrl, attribution }, options = {}) {
  const record = {
    file_hash: fileHash,
    uploaded_at: uploadedAt || new Date().toISOString(),
    uploaded_by: uploadedBy || null,
    source_url: sourceUrl || null,
    attribution: attribution || null,
  };

  const localResult = saveProvenanceLocally(record);
  const { backendProvenanceEndpoint } = getConfig();
  const backendEndpoint = options.backendEndpoint || backendProvenanceEndpoint;
  let backendResult = { ok: true, skipped: true };
  if (backendEndpoint) backendResult = await saveProvenanceToBackend(record, backendEndpoint);

  let proofResult = { ok: true, skipped: true };
  if (options.sendToProof || getConfig().useProof) {
    proofResult = await sendToProofService(fileHash, { endpoint: options.proofEndpoint });
  }

  return { localResult, backendResult, proofResult };
}

export { computeSha256, sendToProofService };

// Expose to global for convenience
ns.provenance = Object.assign(ns.provenance || {}, { computeSha256, recordProvenance, sendToProofService });


