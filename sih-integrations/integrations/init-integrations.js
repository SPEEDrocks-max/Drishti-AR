// Idempotent, non-blocking integrations bootstrap
(function initIntegrations() {
  const GLOBAL_FLAG = '__integrations_initialized__';
  const root = (typeof window !== 'undefined' ? window : globalThis);
  if (root[GLOBAL_FLAG]) return;
  root[GLOBAL_FLAG] = true;

  // Namespace to avoid global pollution
  const ns = (root.__integrations__ = root.__integrations__ || {});

  // Lightweight logger (no-op in production if desired)
  ns.log = function log(message, ...args) {
    try {
      if (typeof console !== 'undefined') console.debug('[integrations]', message, ...args);
    } catch (_) {}
  };

  // Register basic, passive event listeners
  try {
    root.addEventListener(
      'DOMContentLoaded',
      () => {
        ns.log('DOMContentLoaded');
        // Defer placeholder scan and viewer mount until idle/soon
        const schedule = (fn) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(fn) : setTimeout(fn, 0));

        async function resolveModelUrlFromSlug(slug) {
          try {
            const res = await fetch('/api/integrations/models');
            if (!res.ok) return null;
            const list = await res.json();
            const item = Array.isArray(list) ? list.find((x) => x.slug === slug) : null;
            if (!item) return null;
            if (item.file_path) return item.file_path; // may be S3 or local
            if (item.file_name) return `/models/${item.file_name}`;
            return null;
          } catch (_) {
            return null;
          }
        }

        async function mountIntoPlaceholder(placeholder) {
          try {
            const directUrl = placeholder.getAttribute('data-model-url');
            const slug = placeholder.getAttribute('data-model-slug');
            const modelUrl = directUrl || (slug ? await resolveModelUrlFromSlug(slug) : null);
            if (!modelUrl) {
              ns.log('No model URL resolved for placeholder');
              return;
            }
            const host = document.createElement('div');
            host.style.width = '100%';
            host.style.height = placeholder.style.height || '420px';
            placeholder.appendChild(host);
            const { mountModelViewer } = await import('./ar/viewer.js');
            await mountModelViewer(host, modelUrl);
          } catch (err) {
            ns.log('mount error', err);
          }
        }

        function scanAndMount() {
          const placeholders = document.querySelectorAll('#integrations-monument-model, [data-integrations-model-placeholder]');
          placeholders.forEach((el) => mountIntoPlaceholder(el));
        }

        schedule(scanAndMount);
      },
      { passive: true }
    );

    root.addEventListener(
      'visibilitychange',
      () => ns.log('visibility:', document.visibilityState),
      { passive: true }
    );

    root.addEventListener(
      'pointerdown',
      () => {
        // First user interaction hook (one-time)
        if (!ns.__interactionInitialized) {
          ns.__interactionInitialized = true;
          ns.log('first interaction');
          // Placeholder: warm up modules lazily
          // import('/integrations/perf/prefetch.js').catch(() => {});
        }
      },
      { passive: true }
    );

    // Conditionally register service worker (HTTPS or localhost)
    try {
      const isLocalhost = /^localhost(:\d+)?$|^127\.0\.0\.1$|^\[::1\]$/.test(location.hostname);
      const isSecure = location.protocol === 'https:';
      if ('serviceWorker' in navigator && (isSecure || isLocalhost)) {
        navigator.serviceWorker.register('/integrations/perf/service-worker.js').catch(() => {});
      }
    } catch (_) {}
  } catch (_) {
    // Never throw; integrations must be safe
  }
})();


