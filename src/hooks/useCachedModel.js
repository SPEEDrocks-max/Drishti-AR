import { useState, useEffect } from 'react';
import modelCache from '../utils/modelCache';
import { useHeritageModels } from './useHeritageModels';

export function useCachedModel(modelSlug = null) {
  const { models, loading: modelsLoading } = useHeritageModels();
  const [modelUrl, setModelUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cached, setCached] = useState(false);
  const [error, setError] = useState(null);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  useEffect(() => {
    if (modelsLoading || !models || models.length === 0) {
      return;
    }

    const loadModel = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Use first model if no specific slug provided
        const targetModel = modelSlug 
          ? models.find(m => m.slug === modelSlug)
          : models[0]; // This will be our main AR model
          
        if (!targetModel) {
          throw new Error(`Model not found: ${modelSlug || 'default'}`);
        }

        const modelId = targetModel.slug;
        
        // Store metadata for caching
        await modelCache.storeMetadata({
          id: modelId,
          slug: targetModel.slug,
          title: targetModel.title,
          description: targetModel.description,
          fileSize: targetModel.fileSize || 0,
          filePath: targetModel.file_path
        });

        // Check if model is already cached
        const cachedModel = await modelCache.getCachedModel(modelId);
        
        if (cachedModel) {
          console.log(`✅ Using cached model: ${targetModel.title}`);
          setModelUrl(cachedModel.url);
          setCached(true);
          setLoading(false);
          return;
        }

        // Model not cached, construct network URL
        const networkUrl = targetModel.file_path?.startsWith('http') 
          ? targetModel.file_path 
          : `${API_BASE_URL}${targetModel.file_path || `/models/${targetModel.file_name}`}`;
          
        console.log(`🌐 Loading model from network: ${targetModel.title}`);
        setModelUrl(networkUrl);
        setCached(false);
        
        // Preload and cache the model for future use
        try {
          const response = await fetch(networkUrl);
          if (response.ok) {
            const blob = await response.blob();
            await modelCache.cacheModel(modelId, blob);
            console.log(`💾 Model cached successfully: ${targetModel.title}`);
          }
        } catch (cacheError) {
          console.warn('Model caching failed:', cacheError);
          // Continue with network URL even if caching fails
        }
        
        setLoading(false);
        
      } catch (err) {
        console.error('Model loading error:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    loadModel();
  }, [models, modelsLoading, modelSlug, API_BASE_URL]);

  return {
    modelUrl,
    loading: loading || modelsLoading,
    cached,
    error,
    model: models?.[0] // Return the main model for metadata
  };
}

// Hook specifically for the main AR model (models[0])
export function useMainARModel() {
  return useCachedModel(null); // null means use first model
}

// Hook for priority model caching - preloads main models
export function usePriorityModelCache() {
  const { models } = useHeritageModels();
  const [cacheStatus, setCacheStatus] = useState({ loading: true, cached: 0, total: 0 });

  useEffect(() => {
    if (!models || models.length === 0) return;

    const priorityModels = ['konark-temple-main']; // Our main AR model
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

    const cachePriorityModels = async () => {
      setCacheStatus({ loading: true, cached: 0, total: priorityModels.length });
      let cachedCount = 0;

      for (const slug of priorityModels) {
        try {
          const model = models.find(m => m.slug === slug);
          if (!model) continue;

          const isAlreadyCached = await modelCache.isModelCached(slug);
          if (isAlreadyCached) {
            cachedCount++;
            continue;
          }

          // Store metadata
          await modelCache.storeMetadata({
            id: slug,
            slug: model.slug,
            title: model.title,
            description: model.description,
            fileSize: model.fileSize || 0,
            filePath: model.file_path
          });

          // Download and cache model
          const networkUrl = model.file_path?.startsWith('http') 
            ? model.file_path 
            : `${API_BASE_URL}${model.file_path || `/models/${model.file_name}`}`;

          const response = await fetch(networkUrl);
          if (response.ok) {
            const blob = await response.blob();
            await modelCache.cacheModel(slug, blob);
            cachedCount++;
            console.log(`🚀 Priority model cached: ${model.title}`);
          }
        } catch (error) {
          console.warn(`Failed to cache priority model ${slug}:`, error);
        }
      }

      setCacheStatus({ loading: false, cached: cachedCount, total: priorityModels.length });
    };

    cachePriorityModels();
  }, [models]);

  return cacheStatus;
}