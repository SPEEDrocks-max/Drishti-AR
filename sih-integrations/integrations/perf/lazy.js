const root = (typeof window !== 'undefined' ? window : globalThis);
const ns = (root.__integrations__ = root.__integrations__ || {});

export function lazyLoadModel(element, modelUrl, onLoad) {
  if (!('IntersectionObserver' in root)) {
    // Fallback: load immediately
    onLoad && onLoad(modelUrl);
    return { disconnect() {} };
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        onLoad && onLoad(modelUrl);
        observer.disconnect();
      }
    });
  }, { rootMargin: '200px' });
  observer.observe(element);
  return observer;
}

export function prefetchOnHover(element, lowResUrl, fullUrl, fetchOptions) {
  let lowResFetched = false;
  let fullFetched = false;

  async function fetchOnce(url) {
    try { await fetch(url, fetchOptions); } catch (_) {}
  }

  function onPointerEnter() {
    if (!lowResFetched && lowResUrl) {
      lowResFetched = true;
      fetchOnce(lowResUrl);
    }
  }

  function onClick() {
    if (!fullFetched && fullUrl) {
      fullFetched = true;
      fetchOnce(fullUrl);
    }
  }

  element.addEventListener('pointerenter', onPointerEnter, { passive: true });
  element.addEventListener('click', onClick, { passive: true });

  return {
    detach() {
      element.removeEventListener('pointerenter', onPointerEnter);
      element.removeEventListener('click', onClick);
    }
  };
}


