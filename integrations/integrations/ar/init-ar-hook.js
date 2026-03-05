// Small hook that, when imported, registers a click handler to mount a viewer in-place.
// Does not alter layout outside the placeholder element.

const root = (typeof window !== 'undefined' ? window : globalThis);
const ns = (root.__integrations__ = root.__integrations__ || {});

export function attachArButton({ placeholderSelector = '[data-ar-placeholder]', modelUrl, buttonText = 'View in AR' } = {}) {
  const container = document.querySelector(placeholderSelector);
  if (!container) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = buttonText;
  button.className = 'ar-view-button';
  button.style.cursor = 'pointer';
  button.style.fontSize = '14px';
  button.style.padding = '6px 10px';

  const viewerHost = document.createElement('div');
  viewerHost.style.width = '100%';
  viewerHost.style.height = '360px';

  button.addEventListener('click', async () => {
    try {
      if (!ns.initAr) {
        await import('./viewer.js');
      }
      ns.initAr && ns.initAr();
      const { mountModelViewer } = await import('./viewer.js');
      await mountModelViewer(viewerHost, modelUrl);
    } catch (_) {}
  });

  container.appendChild(button);
  container.appendChild(viewerHost);
}

// No auto-run; consumers should call attachArButton from their page code.


