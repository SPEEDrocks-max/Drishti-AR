// AR/3D Viewer module
// Exposes: mountModelViewer(domElement, modelUrl, options)
// Initializes only when integrations.initAr() is called elsewhere. No auto-run.

const root = (typeof window !== 'undefined' ? window : globalThis);
const ns = (root.__integrations__ = root.__integrations__ || {});

function ensureModelViewerDefined() {
  if (customElements.get('model-viewer')) return Promise.resolve();
  const scriptId = 'model-viewer-module';
  if (document.getElementById(scriptId)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.type = 'module';
    script.id = scriptId;
    script.src = 'https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js';
    script.onload = () => resolve();
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function supportsWebXR() {
  try {
    return !!(navigator.xr);
  } catch (_) {
    return false;
  }
}

function createHotspot(data) {
  const { position, title, description } = data;
  const btn = document.createElement('button');
  btn.setAttribute('slot', `hotspot-${Math.random().toString(36).slice(2)}`);
  btn.setAttribute('data-position', position.join(' '));
  btn.className = 'mv-hotspot';
  btn.textContent = title || 'Hotspot';
  btn.title = description || '';
  return btn;
}

export async function mountModelViewer(domElement, modelUrl, options = {}) {
  if (!domElement) throw new Error('mountModelViewer: domElement is required');
  if (!modelUrl) throw new Error('mountModelViewer: modelUrl is required');

  await ensureModelViewerDefined();

  // Clear container without altering external layout
  while (domElement.firstChild) domElement.removeChild(domElement.firstChild);

  const viewer = document.createElement('model-viewer');
  viewer.style.width = '100%';
  viewer.style.height = '100%';
  viewer.setAttribute('src', modelUrl);
  viewer.setAttribute('camera-controls', '');
  viewer.setAttribute('touch-action', 'pan-y');
  viewer.setAttribute('exposure', '0.9');
  viewer.setAttribute('shadow-intensity', '0.5');
  viewer.setAttribute('interaction-prompt', 'auto');
  viewer.setAttribute('tone-mapping', 'aces');
  viewer.setAttribute('ar', '');
  viewer.setAttribute('ar-modes', 'webxr scene-viewer quick-look');
  viewer.setAttribute('ar-scale', 'auto');
  viewer.setAttribute('reveal', 'interaction');

  // Auto-scale and center using model-viewer scene-graph
  viewer.addEventListener('load', () => {
    try {
      const { center, size } = viewer.getCameraTarget ? viewer.getCameraTarget() : { center: { x: 0, y: 0, z: 0 }, size: 1 };
      // model-viewer auto centers; additional manual scaling can be handled by camera-controls
    } catch (_) {}
  }, { once: true });

  domElement.appendChild(viewer);

  const api = {
    addHotspot(h) {
      const el = createHotspot(h);
      if (h.audioUrl) {
        el.addEventListener('click', () => {
          const audio = new Audio(h.audioUrl);
          audio.play().catch(() => {});
        });
      }
      viewer.appendChild(el);
      return el;
    },
    get element() { return viewer; },
    isArSupported: supportsWebXR(),
  };

  // If AR not supported, fallback is interactive 3D (already enabled by camera-controls)
  return api;
}

// Expose initializer; does not run automatically
ns.initAr = function initAr() {
  // placeholder to signal AR features are available; real usage via mountModelViewer
  ns.ar = ns.ar || { ready: true };
  return ns.ar;
};


