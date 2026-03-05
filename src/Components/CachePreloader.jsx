import React, { useEffect, useState } from 'react';
import { usePriorityModelCache } from '../hooks/useCachedModel';
import modelCache from '../utils/modelCache';

const CachePreloader = ({ children }) => {
  const cacheStatus = usePriorityModelCache();
  const [cacheStats, setCacheStats] = useState({ totalSize: 0, modelCount: 0 });

  useEffect(() => {
    // Get cache statistics
    const updateCacheStats = async () => {
      try {
        const stats = await modelCache.getStorageUsage();
        setCacheStats(stats);
      } catch (error) {
        console.warn('Failed to get cache stats:', error);
      }
    };

    updateCacheStats();
    
    // Update stats periodically
    const interval = setInterval(updateCacheStats, 30000); // Every 30 seconds
    return () => clearInterval(interval);
  }, []);

  // Show cache initialization status in development
  const showCacheInfo = import.meta.env.DEV;

  return (
    <>
      {children}
      
      {/* Cache info overlay in development */}
      {showCacheInfo && (
        <div className="fixed bottom-4 left-4 z-50 bg-black/80 text-white p-3 rounded-lg text-xs font-mono max-w-xs">
          <div className="font-bold mb-2">🗄️ Model Cache Status</div>
          
          {/* Priority cache status */}
          <div className="mb-2">
            <div className="text-green-400">Priority Models:</div>
            <div>
              {cacheStatus.loading ? '⏳ Loading...' : `✅ ${cacheStatus.cached}/${cacheStatus.total} cached`}
            </div>
          </div>
          
          {/* Storage usage */}
          <div className="mb-2">
            <div className="text-blue-400">Storage Usage:</div>
            <div>{cacheStats.modelCount} models</div>
            <div>{cacheStats.formattedSize || '0 Bytes'}</div>
          </div>
          
          {/* Cache controls */}
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => {
                modelCache.clearCache().then(() => {
                  console.log('Cache cleared');
                  setCacheStats({ totalSize: 0, modelCount: 0 });
                });
              }}
              className="bg-red-600 hover:bg-red-700 px-2 py-1 rounded text-xs"
            >
              Clear Cache
            </button>
            <button
              onClick={() => {
                window.open('/ar', '_blank');
              }}
              className="bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded text-xs"
            >
              Test AR
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default CachePreloader;