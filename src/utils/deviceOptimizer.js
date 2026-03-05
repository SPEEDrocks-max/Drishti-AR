// Advanced device capability detection for low bandwidth and low-end device optimization

class DeviceCapabilityDetector {
  constructor() {
    this.capabilities = null;
    this.performanceData = {
      renderTime: [],
      loadTime: [],
      memoryUsage: []
    };
    this.isInitialized = false;
  }

  async init() {
    if (this.isInitialized) return this.capabilities;
    
    this.capabilities = await this.detectCapabilities();
    this.startPerformanceMonitoring();
    this.isInitialized = true;
    
    return this.capabilities;
  }

  async detectCapabilities() {
    const capabilities = {
      // Hardware Detection
      hardware: await this.detectHardware(),
      
      // Network Detection
      network: this.detectNetwork(),
      
      // Browser & Platform
      browser: this.detectBrowser(),
      
      // Performance Metrics
      performance: await this.benchmarkPerformance(),
      
      // Storage & Memory
      storage: await this.detectStorage(),
      
      // Device Classification
      classification: {
        isLowEnd: false,
        isMobile: false,
        performanceTier: 'unknown'
      },
      
      // Optimization Recommendations
      recommendations: {}
    };

    // Classify device and set recommendations
    this.classifyDevice(capabilities);
    this.generateRecommendations(capabilities);
    
    return capabilities;
  }

  // Hardware Detection
  async detectHardware() {
    const hardware = {
      // CPU
      logicalProcessors: navigator.hardwareConcurrency || 2,
      
      // Memory
      deviceMemory: navigator.deviceMemory || null,
      estimatedMemory: this.estimateMemory(),
      
      // GPU (basic detection)
      gpu: this.detectGPU(),
      
      // Screen
      screen: {
        width: screen.width,
        height: screen.height,
        pixelRatio: window.devicePixelRatio || 1,
        colorDepth: screen.colorDepth,
        orientation: screen.orientation?.type || 'unknown'
      },
      
      // Touch capabilities
      touchSupport: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
      
      // Battery (if available)
      battery: await this.detectBattery()
    };

    return hardware;
  }

  // Network Detection
  detectNetwork() {
    const network = {
      // Connection API
      connection: this.getConnectionInfo(),
      
      // Bandwidth estimation
      estimatedBandwidth: this.estimateBandwidth(),
      
      // Data saver
      saveData: this.isDataSaverMode(),
      
      // Network type classification
      networkTier: 'unknown',
      
      // Online status
      isOnline: navigator.onLine
    };

    // Classify network tier
    network.networkTier = this.classifyNetworkTier(network);
    
    return network;
  }

  // Browser & Platform Detection
  detectBrowser() {
    const userAgent = navigator.userAgent;
    
    return {
      // Platform
      platform: this.detectPlatform(userAgent),
      
      // Browser
      browser: this.detectBrowserType(userAgent),
      
      // Capabilities
      webGL: this.detectWebGL(),
      webAssembly: typeof WebAssembly !== 'undefined',
      serviceWorker: 'serviceWorker' in navigator,
      indexedDB: 'indexedDB' in window,
      webRTC: 'RTCPeerConnection' in window,
      
      // Performance APIs
      performanceAPI: 'performance' in window,
      intersectionObserver: 'IntersectionObserver' in window,
      mutationObserver: 'MutationObserver' in window,
      
      // Language and locale
      language: navigator.language,
      languages: navigator.languages,
      
      // Vendor info
      vendor: navigator.vendor,
      cookieEnabled: navigator.cookieEnabled
    };
  }

  // Performance Benchmarking
  async benchmarkPerformance() {
    const performance = {
      // Timing
      timing: this.getPerformanceTiming(),
      
      // CPU benchmark
      cpuScore: await this.benchmarkCPU(),
      
      // Memory benchmark
      memoryScore: this.benchmarkMemory(),
      
      // Rendering benchmark
      renderingScore: await this.benchmarkRendering(),
      
      // DOM manipulation benchmark
      domScore: this.benchmarkDOM(),
      
      // Overall score
      overallScore: 0
    };

    // Calculate overall score
    performance.overallScore = this.calculateOverallScore(performance);
    
    return performance;
  }

  // Storage Detection
  async detectStorage() {
    const storage = {
      // Storage API
      persistent: 'storage' in navigator && 'persist' in navigator.storage,
      
      // Storage estimation
      quota: await this.getStorageQuota(),
      
      // Local storage
      localStorage: this.testLocalStorage(),
      sessionStorage: this.testSessionStorage(),
      
      // IndexedDB
      indexedDB: this.testIndexedDB(),
      
      // Cache API
      cacheAPI: 'caches' in window
    };

    return storage;
  }

  // Helper Methods for Hardware Detection
  
  estimateMemory() {
    // Estimate memory based on various factors
    let estimatedGB = 2; // Default conservative estimate
    
    // Use screen resolution as indicator
    const pixels = screen.width * screen.height * (window.devicePixelRatio || 1);
    if (pixels > 4000000) estimatedGB = Math.min(estimatedGB + 4, 16); // 4K+ displays
    else if (pixels > 2000000) estimatedGB = Math.min(estimatedGB + 2, 8); // High res
    else if (pixels < 500000) estimatedGB = Math.max(estimatedGB - 1, 1); // Low res
    
    // Use CPU cores as indicator
    const cores = navigator.hardwareConcurrency || 2;
    if (cores >= 8) estimatedGB += 2;
    else if (cores >= 4) estimatedGB += 1;
    else if (cores <= 2) estimatedGB = Math.max(estimatedGB - 1, 1);
    
    // Use platform as indicator
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (isMobile) estimatedGB = Math.max(estimatedGB - 1, 1);
    
    return Math.min(estimatedGB, 16); // Cap at 16GB
  }

  detectGPU() {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      
      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        const maxVertexAttribs = gl.getParameter(gl.MAX_VERTEX_ATTRIBS);
        
        return {
          vendor: debugInfo ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) : 'Unknown',
          renderer: debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : 'Unknown',
          webGLVersion: gl.getParameter(gl.VERSION),
          maxTextureSize,
          maxVertexAttribs,
          supportedExtensions: gl.getSupportedExtensions()
        };
      }
    } catch (e) {
      console.warn('GPU detection failed:', e);
    }
    
    return { vendor: 'Unknown', renderer: 'Unknown', webGLVersion: 'None' };
  }

  async detectBattery() {
    try {
      if ('getBattery' in navigator) {
        const battery = await navigator.getBattery();
        return {
          charging: battery.charging,
          level: battery.level,
          chargingTime: battery.chargingTime,
          dischargingTime: battery.dischargingTime
        };
      }
    } catch (e) {
      console.warn('Battery API not available:', e);
    }
    
    return null;
  }

  // Helper Methods for Network Detection
  
  getConnectionInfo() {
    if ('connection' in navigator) {
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      return {
        effectiveType: conn.effectiveType,
        downlink: conn.downlink,
        rtt: conn.rtt,
        saveData: conn.saveData,
        type: conn.type
      };
    }
    return null;
  }

  estimateBandwidth() {
    const connection = this.getConnectionInfo();
    
    if (connection && connection.downlink) {
      return connection.downlink; // Mbps
    }
    
    // Fallback based on connection type
    if (connection && connection.effectiveType) {
      const bandwidthMap = {
        'slow-2g': 0.025,
        '2g': 0.1,
        '3g': 0.5,
        '4g': 2.0
      };
      return bandwidthMap[connection.effectiveType] || 1.0;
    }
    
    return 1.0; // Default assumption
  }

  isDataSaverMode() {
    const connection = this.getConnectionInfo();
    return connection ? connection.saveData : false;
  }

  classifyNetworkTier(network) {
    if (network.saveData) return 'data-saver';
    
    const bandwidth = network.estimatedBandwidth;
    const connection = network.connection;
    
    if (connection && ['slow-2g', '2g'].includes(connection.effectiveType)) return 'very-slow';
    if (bandwidth <= 0.1) return 'very-slow';
    if (bandwidth <= 0.5) return 'slow';
    if (bandwidth <= 2.0) return 'moderate';
    return 'fast';
  }

  // Helper Methods for Browser Detection
  
  detectPlatform(userAgent) {
    return {
      isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent),
      isTablet: /iPad|Android(?=.*\\bMobile\\b)|tablet/i.test(userAgent),
      isAndroid: /Android/i.test(userAgent),
      isIOS: /iPad|iPhone|iPod/.test(userAgent),
      isWindows: /Windows/i.test(userAgent),
      isMac: /Mac/i.test(userAgent),
      isLinux: /Linux/i.test(userAgent)
    };
  }

  detectBrowserType(userAgent) {
    return {
      isChrome: /Chrome/i.test(userAgent) && !/Edge/i.test(userAgent),
      isFirefox: /Firefox/i.test(userAgent),
      isSafari: /Safari/i.test(userAgent) && !/Chrome/i.test(userAgent),
      isEdge: /Edge|Edg/i.test(userAgent),
      isOpera: /Opera|OPR/i.test(userAgent),
      isIE: /Trident|MSIE/i.test(userAgent)
    };
  }

  detectWebGL() {
    try {
      const canvas = document.createElement('canvas');
      const webgl1 = !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
      const webgl2 = !!canvas.getContext('webgl2');
      
      return {
        webgl1,
        webgl2,
        supported: webgl1 || webgl2
      };
    } catch (e) {
      return { webgl1: false, webgl2: false, supported: false };
    }
  }

  // Performance Benchmarking Methods
  
  getPerformanceTiming() {
    if ('performance' in window && 'timing' in performance) {
      const timing = performance.timing;
      return {
        pageLoad: timing.loadEventEnd - timing.navigationStart,
        domReady: timing.domContentLoadedEventEnd - timing.navigationStart,
        firstPaint: this.getFirstPaint(),
        timeToInteractive: this.getTimeToInteractive()
      };
    }
    return null;
  }

  getFirstPaint() {
    if ('performance' in window && 'getEntriesByType' in performance) {
      const paintEntries = performance.getEntriesByType('paint');
      const firstPaint = paintEntries.find(entry => entry.name === 'first-paint');
      return firstPaint ? firstPaint.startTime : null;
    }
    return null;
  }

  getTimeToInteractive() {
    // Simple TTI estimation
    if ('performance' in window && 'timing' in performance) {
      const timing = performance.timing;
      return timing.domInteractive - timing.navigationStart;
    }
    return null;
  }

  async benchmarkCPU() {
    const startTime = performance.now();
    const iterations = 50000;
    
    // CPU-intensive calculations
    let result = 0;
    for (let i = 0; i < iterations; i++) {
      result += Math.sqrt(i) * Math.sin(i) * Math.cos(i);
      if (i % 1000 === 0) {
        // Yield to prevent blocking
        await new Promise(resolve => setTimeout(resolve, 0));
      }
    }
    
    const endTime = performance.now();
    const executionTime = endTime - startTime;
    
    // Score: lower execution time = higher score (max 100)
    return Math.max(100 - (executionTime / 10), 0);
  }

  benchmarkMemory() {
    try {
      if ('memory' in performance) {
        const memInfo = performance.memory;
        const memoryRatio = memInfo.usedJSHeapSize / memInfo.totalJSHeapSize;
        const memoryEfficiency = (1 - memoryRatio) * 100;
        
        return Math.max(memoryEfficiency, 0);
      }
    } catch (e) {
      console.warn('Memory benchmark failed:', e);
    }
    return 50; // Default score
  }

  async benchmarkRendering() {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = 100;
      canvas.height = 100;
      const ctx = canvas.getContext('2d');
      
      const startTime = performance.now();
      let frameCount = 0;
      const maxFrames = 60;
      
      const animate = () => {
        // Simple rendering operations
        ctx.clearRect(0, 0, 100, 100);
        ctx.fillStyle = `hsl(${frameCount * 6}, 50%, 50%)`;
        ctx.fillRect(10, 10, 80, 80);
        ctx.beginPath();
        ctx.arc(50, 50, 30, 0, Math.PI * 2);
        ctx.fill();
        
        frameCount++;
        
        if (frameCount < maxFrames) {
          requestAnimationFrame(animate);
        } else {
          const endTime = performance.now();
          const avgFrameTime = (endTime - startTime) / frameCount;
          const fps = 1000 / avgFrameTime;
          
          resolve(Math.min(fps * 1.67, 100)); // Normalize to 0-100 scale
        }
      };
      
      requestAnimationFrame(animate);
    });
  }

  benchmarkDOM() {
    const startTime = performance.now();
    
    // Create and manipulate DOM elements
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    document.body.appendChild(container);
    
    // Benchmark DOM operations
    for (let i = 0; i < 1000; i++) {
      const element = document.createElement('div');
      element.textContent = `Item ${i}`;
      element.className = 'test-item';
      container.appendChild(element);
    }
    
    // Query and modify elements
    const elements = container.querySelectorAll('.test-item');
    elements.forEach((el, index) => {
      el.style.color = index % 2 === 0 ? 'red' : 'blue';
    });
    
    // Clean up
    document.body.removeChild(container);
    
    const endTime = performance.now();
    const executionTime = endTime - startTime;
    
    // Score: lower execution time = higher score
    return Math.max(100 - (executionTime / 5), 0);
  }

  calculateOverallScore(performance) {
    const weights = {
      cpu: 0.25,
      memory: 0.15,
      rendering: 0.35,
      dom: 0.25
    };
    
    return Math.round(
      performance.cpuScore * weights.cpu +
      performance.memoryScore * weights.memory +
      performance.renderingScore * weights.rendering +
      performance.domScore * weights.dom
    );
  }

  // Storage Detection Methods
  
  async getStorageQuota() {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      try {
        const estimate = await navigator.storage.estimate();
        return {
          quota: estimate.quota,
          usage: estimate.usage,
          available: estimate.quota - estimate.usage,
          quotaGB: Math.round((estimate.quota || 0) / (1024 ** 3) * 100) / 100,
          usageGB: Math.round((estimate.usage || 0) / (1024 ** 3) * 100) / 100
        };
      } catch (e) {
        console.warn('Storage estimate failed:', e);
      }
    }
    return null;
  }

  testLocalStorage() {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  testSessionStorage() {
    try {
      const testKey = '__storage_test__';
      sessionStorage.setItem(testKey, 'test');
      sessionStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  testIndexedDB() {
    return 'indexedDB' in window && typeof indexedDB.open === 'function';
  }

  // Device Classification
  classifyDevice(capabilities) {
    const classification = capabilities.classification;
    const hardware = capabilities.hardware;
    const performance = capabilities.performance;
    const network = capabilities.network;
    
    // Mobile detection
    classification.isMobile = hardware.touchSupport && (
      hardware.screen.width <= 768 || 
      capabilities.browser.platform.isMobile ||
      capabilities.browser.platform.isTablet
    );
    
    // Performance tier classification
    const perfScore = performance.overallScore;
    if (perfScore >= 75) classification.performanceTier = 'high';
    else if (perfScore >= 50) classification.performanceTier = 'medium';
    else classification.performanceTier = 'low';
    
    // Low-end device detection
    let lowEndIndicators = 0;
    
    // Hardware indicators
    if (hardware.estimatedMemory <= 2) lowEndIndicators++;
    if (hardware.logicalProcessors <= 2) lowEndIndicators++;
    if (hardware.screen.pixelRatio > 2) lowEndIndicators++; // High DPI can strain resources
    
    // Performance indicators
    if (performance.overallScore < 50) lowEndIndicators++;
    if (performance.renderingScore < 30) lowEndIndicators++;
    
    // Network indicators
    if (['slow', 'very-slow', 'data-saver'].includes(network.networkTier)) lowEndIndicators++;
    
    // Browser indicators
    if (!capabilities.browser.webGL.supported) lowEndIndicators++;
    
    classification.isLowEnd = lowEndIndicators >= 3;
  }

  // Generate Optimization Recommendations
  generateRecommendations(capabilities) {
    const recommendations = capabilities.recommendations;
    const isLowEnd = capabilities.classification.isLowEnd;
    const performanceTier = capabilities.classification.performanceTier;
    const networkTier = capabilities.network.networkTier;
    const isMobile = capabilities.classification.isMobile;
    
    // Video recommendations
    recommendations.video = {
      preload: this.getVideoPreloadRecommendation(capabilities),
      autoplay: this.shouldEnableAutoplay(capabilities),
      maxConcurrent: isLowEnd ? 1 : (performanceTier === 'high' ? 3 : 2),
      quality: this.getRecommendedVideoQuality(capabilities),
      enableControls: isMobile || isLowEnd
    };
    
    // 3D Model recommendations
    recommendations.models = {
      loadStrategy: 'cache-first',
      maxPolygons: this.getMaxPolygons(capabilities),
      textureQuality: this.getTextureQuality(capabilities),
      enableLOD: true,
      cacheModels: true,
      enableWireframe: isLowEnd,
      shadowQuality: performanceTier === 'high' ? 'high' : (performanceTier === 'medium' ? 'medium' : 'none')
    };
    
    // Animation recommendations
    recommendations.animations = {
      enable: performanceTier !== 'low',
      reducedMotion: isLowEnd || isMobile,
      targetFPS: this.getTargetFPS(capabilities),
      enableParticles: performanceTier === 'high' && !isMobile,
      enableTransitions: !isLowEnd,
      easing: isLowEnd ? 'linear' : 'ease-out'
    };
    
    // UI recommendations
    recommendations.ui = {
      enableBlur: performanceTier !== 'low' && !isMobile,
      enableShadows: performanceTier === 'high',
      pixelRatio: this.getRecommendedPixelRatio(capabilities),
      enableHaptics: isMobile && performanceTier !== 'low',
      theme: isLowEnd ? 'minimal' : 'full',
      enableGradients: performanceTier !== 'low'
    };
    
    // Caching recommendations
    recommendations.caching = {
      enableServiceWorker: capabilities.browser.serviceWorker,
      maxCacheSize: this.getMaxCacheSize(capabilities),
      enableModelCache: true,
      enableAssetCache: networkTier !== 'very-slow',
      cacheStrategy: networkTier.includes('slow') ? 'conservative' : 'aggressive',
      enableOfflineMode: true
    };
    
    // Loading recommendations
    recommendations.loading = {
      enableLazyLoading: true,
      intersectionThreshold: isLowEnd ? 0.5 : 0.1,
      loadingDelay: this.getLoadingDelay(capabilities),
      enablePreloading: !isLowEnd && networkTier === 'fast',
      chunkSize: isLowEnd ? 'small' : 'medium'
    };
  }

  // Recommendation Helper Methods
  
  getVideoPreloadRecommendation(capabilities) {
    const networkTier = capabilities.network.networkTier;
    const isLowEnd = capabilities.classification.isLowEnd;
    
    if (networkTier === 'very-slow' || capabilities.network.saveData) return 'none';
    if (isLowEnd || networkTier === 'slow') return 'metadata';
    return 'metadata'; // Conservative default
  }

  shouldEnableAutoplay(capabilities) {
    const networkTier = capabilities.network.networkTier;
    const isLowEnd = capabilities.classification.isLowEnd;
    const isMobile = capabilities.classification.isMobile;
    
    return !isLowEnd && networkTier === 'fast' && !isMobile;
  }

  getRecommendedVideoQuality(capabilities) {
    const networkTier = capabilities.network.networkTier;
    const performanceTier = capabilities.classification.performanceTier;
    
    if (networkTier === 'very-slow' || performanceTier === 'low') return 'low';
    if (networkTier === 'slow' || performanceTier === 'medium') return 'medium';
    return 'high';
  }

  getMaxPolygons(capabilities) {
    const performanceTier = capabilities.classification.performanceTier;
    const isMobile = capabilities.classification.isMobile;
    
    if (performanceTier === 'low') return 2000;
    if (performanceTier === 'medium') return isMobile ? 5000 : 10000;
    return isMobile ? 10000 : 20000;
  }

  getTextureQuality(capabilities) {
    const performanceTier = capabilities.classification.performanceTier;
    const networkTier = capabilities.network.networkTier;
    
    if (performanceTier === 'low' || networkTier.includes('slow')) return 'low';
    if (performanceTier === 'medium') return 'medium';
    return 'high';
  }

  getTargetFPS(capabilities) {
    const performanceTier = capabilities.classification.performanceTier;
    const isMobile = capabilities.classification.isMobile;
    
    if (performanceTier === 'low') return 30;
    if (performanceTier === 'medium') return isMobile ? 30 : 60;
    return 60;
  }

  getRecommendedPixelRatio(capabilities) {
    const pixelRatio = capabilities.hardware.screen.pixelRatio;
    const performanceTier = capabilities.classification.performanceTier;
    
    if (performanceTier === 'low') return 1;
    if (performanceTier === 'medium') return Math.min(pixelRatio, 1.5);
    return Math.min(pixelRatio, 2);
  }

  getMaxCacheSize(capabilities) {
    const storage = capabilities.storage.quota;
    const performanceTier = capabilities.classification.performanceTier;
    
    if (storage && storage.quotaGB) {
      const availableGB = storage.quotaGB * 0.1; // Use 10% of available storage
      return Math.min(Math.max(availableGB * 1024, 50), 500); // 50MB - 500MB
    }
    
    return performanceTier === 'low' ? 50 : (performanceTier === 'medium' ? 100 : 200);
  }

  getLoadingDelay(capabilities) {
    const performanceTier = capabilities.classification.performanceTier;
    const networkTier = capabilities.network.networkTier;
    
    if (networkTier === 'very-slow') return 2000;
    if (networkTier === 'slow' || performanceTier === 'low') return 1000;
    if (performanceTier === 'medium') return 500;
    return 100;
  }

  // Performance Monitoring
  startPerformanceMonitoring() {
    // Monitor frame rate
    this.monitorFrameRate();
    
    // Monitor memory usage
    if ('memory' in performance) {
      setInterval(() => {
        this.recordMemoryUsage();
      }, 10000); // Every 10 seconds
    }
    
    // Monitor network changes
    if ('connection' in navigator) {
      navigator.connection.addEventListener('change', () => {
        this.updateNetworkInfo();
      });
    }
  }

  monitorFrameRate() {
    let lastTime = performance.now();
    let frames = 0;
    
    const measureFPS = () => {
      frames++;
      const currentTime = performance.now();
      
      if (currentTime - lastTime >= 2000) { // Every 2 seconds
        const fps = frames * 1000 / (currentTime - lastTime);
        this.recordPerformanceData('renderTime', fps);
        
        frames = 0;
        lastTime = currentTime;
      }
      
      requestAnimationFrame(measureFPS);
    };
    
    requestAnimationFrame(measureFPS);
  }

  recordMemoryUsage() {
    if (performance.memory) {
      const memoryUsage = {
        used: performance.memory.usedJSHeapSize,
        total: performance.memory.totalJSHeapSize,
        limit: performance.memory.jsHeapSizeLimit,
        usagePercent: (performance.memory.usedJSHeapSize / performance.memory.totalJSHeapSize) * 100
      };
      
      this.recordPerformanceData('memoryUsage', memoryUsage);
    }
  }

  updateNetworkInfo() {
    if (this.capabilities && this.capabilities.network) {
      const newNetworkInfo = this.detectNetwork();
      this.capabilities.network = newNetworkInfo;
      
      // Regenerate recommendations based on new network conditions
      this.generateRecommendations(this.capabilities);
    }
  }

  recordPerformanceData(type, data) {
    if (this.performanceData[type]) {
      this.performanceData[type].push({
        timestamp: Date.now(),
        value: data
      });
      
      // Keep only last 50 entries to prevent memory leaks
      if (this.performanceData[type].length > 50) {
        this.performanceData[type].shift();
      }
    }
  }

  // Public API Methods
  
  async getCapabilities() {
    if (!this.isInitialized) {
      await this.init();
    }
    return this.capabilities;
  }

  isLowEndDevice() {
    return this.capabilities?.classification.isLowEnd || false;
  }

  isMobileDevice() {
    return this.capabilities?.classification.isMobile || false;
  }

  getPerformanceTier() {
    return this.capabilities?.classification.performanceTier || 'unknown';
  }

  getNetworkTier() {
    return this.capabilities?.network.networkTier || 'unknown';
  }

  getRecommendations() {
    return this.capabilities?.recommendations || {};
  }

  isDataSaverActive() {
    return this.capabilities?.network.saveData || false;
  }

  getOptimizationSettings() {
    const recommendations = this.getRecommendations();
    
    return {
      // Video settings
      enableVideoPreload: recommendations.video?.autoplay || false,
      videoPreloadType: recommendations.video?.preload || 'none',
      maxConcurrentVideos: recommendations.video?.maxConcurrent || 1,
      videoQuality: recommendations.video?.quality || 'medium',
      
      // 3D Model settings
      enableModelCaching: recommendations.models?.cacheModels || true,
      modelLoadStrategy: recommendations.models?.loadStrategy || 'cache-first',
      maxPolygons: recommendations.models?.maxPolygons || 5000,
      textureQuality: recommendations.models?.textureQuality || 'medium',
      
      // Animation settings
      enableAnimations: recommendations.animations?.enable || false,
      enableParticles: recommendations.animations?.enableParticles || false,
      targetFPS: recommendations.animations?.targetFPS || 30,
      reducedMotion: recommendations.animations?.reducedMotion || false,
      
      // UI settings
      enableBlur: recommendations.ui?.enableBlur || false,
      enableShadows: recommendations.ui?.enableShadows || false,
      pixelRatio: recommendations.ui?.pixelRatio || 1,
      
      // Caching settings
      maxCacheSize: recommendations.caching?.maxCacheSize || 50,
      enableAssetCache: recommendations.caching?.enableAssetCache || false,
      cacheStrategy: recommendations.caching?.cacheStrategy || 'conservative',
      
      // Loading settings
      enableLazyLoading: recommendations.loading?.enableLazyLoading || true,
      intersectionThreshold: recommendations.loading?.intersectionThreshold || 0.3,
      loadingDelay: recommendations.loading?.loadingDelay || 1000
    };
  }

  // Debug and Analysis Methods
  
  logCapabilities() {
    if (this.capabilities) {
      console.group('🔍 Device Capabilities Analysis');
      console.log('Hardware:', this.capabilities.hardware);
      console.log('Network:', this.capabilities.network);
      console.log('Browser:', this.capabilities.browser);
      console.log('Performance:', this.capabilities.performance);
      console.log('Storage:', this.capabilities.storage);
      console.log('Classification:', this.capabilities.classification);
      console.log('Recommendations:', this.capabilities.recommendations);
      console.groupEnd();
    }
  }

  getDeviceSummary() {
    if (!this.capabilities) return null;
    
    const caps = this.capabilities;
    return {
      deviceType: caps.classification.isMobile ? 'Mobile' : 'Desktop',
      performanceTier: caps.classification.performanceTier,
      networkTier: caps.network.networkTier,
      isLowEnd: caps.classification.isLowEnd,
      memoryGB: caps.hardware.estimatedMemory,
      cores: caps.hardware.logicalProcessors,
      screenResolution: `${caps.hardware.screen.width}x${caps.hardware.screen.height}`,
      pixelRatio: caps.hardware.screen.pixelRatio,
      overallScore: caps.performance.overallScore
    };
  }

  getPerformanceReport() {
    return {
      capabilities: this.capabilities,
      performanceData: this.performanceData,
      recommendations: this.getRecommendations(),
      optimizationSettings: this.getOptimizationSettings()
    };
  }

  // Utility method to check if specific features should be enabled
  shouldEnable(feature) {
    const recommendations = this.getRecommendations();
    
    switch (feature) {
      case 'animations':
        return recommendations.animations?.enable || false;
      case 'autoplay':
        return recommendations.video?.autoplay || false;
      case 'blur-effects':
        return recommendations.ui?.enableBlur || false;
      case 'particles':
        return recommendations.animations?.enableParticles || false;
      case 'shadows':
        return recommendations.ui?.enableShadows || false;
      case 'webgl':
        return this.capabilities?.browser.webGL.supported || false;
      default:
        return false;
    }
  }
}

// Create singleton instance
const deviceOptimizer = new DeviceCapabilityDetector();

export default deviceOptimizer;

// Export convenience functions
export const initDeviceDetection = () => deviceOptimizer.init();
export const getDeviceCapabilities = () => deviceOptimizer.getCapabilities();
export const isLowEndDevice = () => deviceOptimizer.isLowEndDevice();
export const isMobileDevice = () => deviceOptimizer.isMobileDevice();
export const getPerformanceTier = () => deviceOptimizer.getPerformanceTier();
export const getNetworkTier = () => deviceOptimizer.getNetworkTier();
export const getOptimizationSettings = () => deviceOptimizer.getOptimizationSettings();
export const isDataSaverActive = () => deviceOptimizer.isDataSaverActive();
export const shouldEnable = (feature) => deviceOptimizer.shouldEnable(feature);
export const logDeviceCapabilities = () => deviceOptimizer.logCapabilities();
export const getDeviceSummary = () => deviceOptimizer.getDeviceSummary();