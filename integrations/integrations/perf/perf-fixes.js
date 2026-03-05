// Non-blocking runtime performance enhancements (opt-in)
// Exports functions; nothing auto-runs.

const root = (typeof window !== 'undefined' ? window : globalThis);
const ns = (root.__integrations__ = root.__integrations__ || {});

export function startLongTaskMonitor({ thresholdMs = 50, onLongTask } = {}) {
  try {
    if ('PerformanceObserver' in root && 'longtask' in PerformanceObserver.supportedEntryTypes) {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const duration = entry.duration || 0;
          if (duration >= thresholdMs) {
            if (onLongTask) onLongTask(entry);
            else console.warn('[integrations][perf] Long task detected:', Math.round(duration), 'ms');
          }
        }
      });
      observer.observe({ type: 'longtask', buffered: true });
      return observer;
    }
  } catch (_) {}
  // Fallback: Long Task First (LTF) metric approximation via periodic rAF drift
  let rafId = 0;
  let last = performance.now();
  function loop(now) {
    const delta = now - last;
    last = now;
    if (delta > thresholdMs + 16) {
      if (onLongTask) onLongTask({ name: 'raf-drift', duration: delta });
      else console.warn('[integrations][perf] Long frame detected:', Math.round(delta), 'ms');
    }
    rafId = root.requestAnimationFrame(loop);
  }
  rafId = root.requestAnimationFrame(loop);
  return { disconnect() { try { cancelAnimationFrame(rafId); } catch (_) {} } };
}

// Defer/async only scripts marked with data attribute (e.g., data-integrations-defer)
export function deferThirdPartyScripts({ attribute = 'data-integrations-defer', mode = 'defer' } = {}) {
  try {
    const scripts = document.querySelectorAll(`script[${attribute}]`);
    scripts.forEach((s) => {
      if (s.hasAttribute('type') && s.getAttribute('type') === 'module') return; // respect modules
      if (mode === 'async') s.async = true; else s.defer = true;
    });
    return scripts.length;
  } catch (_) { return 0; }
}

// Add loading="lazy" for images inside a specified container (runtime DOM enhancement)
export function enhanceImagesLazy({ containerSelector, rootMargin = '200px' } = {}) {
  try {
    const container = containerSelector ? document.querySelector(containerSelector) : document.body;
    if (!container) return 0;
    const images = container.querySelectorAll('img:not([loading])');
    images.forEach((img) => { img.setAttribute('loading', 'lazy'); });

    // Preload when close to viewport
    if ('IntersectionObserver' in root) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) io.unobserve(e.target); });
      }, { rootMargin });
      images.forEach((img) => io.observe(img));
    }
    return images.length;
  } catch (_) { return 0; }
}

// Warn for large images (> limit) and large/uncompressed models
export function warnLargeAssets({ imageBytesLimit = 1_000_000, modelBytesLimit = 50_000_000 } = {}) {
  try {
    const resEntries = performance.getEntriesByType('resource');
    resEntries.forEach((e) => {
      const url = (e.name || '').toLowerCase();
      const size = e.transferSize || e.encodedBodySize || 0;
      if (/(\.png|\.jpe?g|\.webp|\.avif)$/.test(url) && size > imageBytesLimit) {
        console.warn('[integrations][perf] Large image:', url, `${Math.round(size/1024)}KB`);
      }
      if (/(\.glb|\.gltf)$/.test(url) && size > modelBytesLimit) {
        console.warn('[integrations][perf] Large model:', url, `${Math.round(size/1024/1024)}MB`);
      }
    });
  } catch (_) {}
}

// Expose in global namespace for convenience
ns.perf = Object.assign(ns.perf || {}, {
  startLongTaskMonitor,
  deferThirdPartyScripts,
  enhanceImagesLazy,
  warnLargeAssets,
});


