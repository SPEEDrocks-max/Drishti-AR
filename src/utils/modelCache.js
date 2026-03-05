// Offline model cache system for low bandwidth and offline access
// Uses IndexedDB to store 3D models and metadata locally

class ModelCacheManager {
  constructor() {
    this.dbName = 'HeritageARModels';
    this.dbVersion = 1;
    this.db = null;
  }

  // Initialize IndexedDB
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Store for 3D models
        if (!db.objectStoreNames.contains('models')) {
          const modelStore = db.createObjectStore('models', { keyPath: 'id' });
          modelStore.createIndex('slug', 'slug', { unique: false });
          modelStore.createIndex('size', 'size', { unique: false });
        }

        // Store for model metadata
        if (!db.objectStoreNames.contains('metadata')) {
          const metadataStore = db.createObjectStore('metadata', { keyPath: 'id' });
          metadataStore.createIndex('lastAccessed', 'lastAccessed', { unique: false });
        }

        // Store for user preferences
        if (!db.objectStoreNames.contains('preferences')) {
          db.createObjectStore('preferences', { keyPath: 'key' });
        }
      };
    });
  }

  // Store model metadata (lightweight)
  async storeMetadata(modelData) {
    if (!this.db) await this.init();
    
    const metadata = {
      id: modelData.id || modelData.slug,
      slug: modelData.slug,
      title: modelData.title,
      description: modelData.description,
      thumbnail: modelData.thumbnail,
      fileSize: modelData.fileSize,
      filePath: modelData.filePath,
      lastAccessed: Date.now(),
      cached: false
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['metadata'], 'readwrite');
      const store = transaction.objectStore('metadata');
      const request = store.put(metadata);

      request.onsuccess = () => resolve(metadata);
      request.onerror = () => reject(request.error);
    });
  }

  // Get model metadata
  async getMetadata(modelId) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['metadata'], 'readonly');
      const store = transaction.objectStore('metadata');
      const request = store.get(modelId);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Get all cached metadata
  async getAllMetadata() {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['metadata'], 'readonly');
      const store = transaction.objectStore('metadata');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  // Cache model file for offline use
  async cacheModel(modelId, modelBlob) {
    if (!this.db) await this.init();

    const modelData = {
      id: modelId,
      blob: modelBlob,
      cachedAt: Date.now(),
      size: modelBlob.size
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['models', 'metadata'], 'readwrite');
      
      // Store model blob
      const modelStore = transaction.objectStore('models');
      modelStore.put(modelData);

      // Update metadata to mark as cached
      const metadataStore = transaction.objectStore('metadata');
      const metadataRequest = metadataStore.get(modelId);
      
      metadataRequest.onsuccess = () => {
        const metadata = metadataRequest.result;
        if (metadata) {
          metadata.cached = true;
          metadata.cachedAt = Date.now();
          metadataStore.put(metadata);
        }
      };

      transaction.oncomplete = () => resolve(modelData);
      transaction.onerror = () => reject(transaction.error);
    });
  }

  // Get cached model
  async getCachedModel(modelId) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['models'], 'readonly');
      const store = transaction.objectStore('models');
      const request = store.get(modelId);

      request.onsuccess = () => {
        const result = request.result;
        if (result && result.blob) {
          // Create object URL from cached blob
          const url = URL.createObjectURL(result.blob);
          resolve({ url, cached: true, size: result.size });
        } else {
          resolve(null);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Check if model is cached
  async isModelCached(modelId) {
    const metadata = await this.getMetadata(modelId);
    return metadata && metadata.cached;
  }

  // Get storage usage
  async getStorageUsage() {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['models'], 'readonly');
      const store = transaction.objectStore('models');
      const request = store.getAll();

      request.onsuccess = () => {
        const models = request.result || [];
        const totalSize = models.reduce((acc, model) => acc + (model.size || 0), 0);
        resolve({
          totalSize,
          modelCount: models.length,
          formattedSize: this.formatBytes(totalSize)
        });
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Clear cached models (keep metadata)
  async clearCache() {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['models', 'metadata'], 'readwrite');
      
      // Clear models
      const modelStore = transaction.objectStore('models');
      modelStore.clear();

      // Update metadata to mark as not cached
      const metadataStore = transaction.objectStore('metadata');
      const metadataRequest = metadataStore.getAll();
      
      metadataRequest.onsuccess = () => {
        const allMetadata = metadataRequest.result || [];
        allMetadata.forEach(metadata => {
          metadata.cached = false;
          delete metadata.cachedAt;
          metadataStore.put(metadata);
        });
      };

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  // User preferences management
  async setPreference(key, value) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['preferences'], 'readwrite');
      const store = transaction.objectStore('preferences');
      const request = store.put({ key, value });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getPreference(key, defaultValue = null) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['preferences'], 'readonly');
      const store = transaction.objectStore('preferences');
      const request = store.get(key);

      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.value : defaultValue);
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Utility function to format bytes
  formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }
}

// Create singleton instance
const modelCache = new ModelCacheManager();

export default modelCache;

// Export convenience functions
export const initModelCache = () => modelCache.init();
export const cacheModelMetadata = (modelData) => modelCache.storeMetadata(modelData);
export const getCachedMetadata = (modelId) => modelCache.getMetadata(modelId);
export const getAllCachedMetadata = () => modelCache.getAllMetadata();
export const cacheModelFile = (modelId, blob) => modelCache.cacheModel(modelId, blob);
export const getCachedModelUrl = (modelId) => modelCache.getCachedModel(modelId);
export const isModelCached = (modelId) => modelCache.isModelCached(modelId);