import { useState, useEffect } from 'react';
import { api } from '../utils/api';

export function useHeritageModels() {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getModels();
      setModels(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setModels([]);
    } finally {
      setLoading(false);
    }
  };

  const refreshModels = () => {
    fetchModels();
  };

  return {
    models,
    loading,
    error,
    refreshModels,
  };
}

export function useHeritageModel(slug) {
  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) {
      setModel(null);
      setLoading(false);
      return;
    }

    fetchModel();
  }, [slug]);

  const fetchModel = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getModel(slug);
      setModel(data);
    } catch (err) {
      setError(err.message);
      setModel(null);
    } finally {
      setLoading(false);
    }
  };

  const refreshModel = () => {
    if (slug) {
      fetchModel();
    }
  };

  return {
    model,
    loading,
    error,
    refreshModel,
  };
}