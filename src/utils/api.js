// API client for Heritage AR backend
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

class ApiClient {
  constructor(baseUrl = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  // Heritage Models API
  async getModels() {
    return this.request('/api/integrations/models');
  }

  async getModel(slug) {
    return this.request(`/api/integrations/models/${slug}`);
  }

  async getAllModels() {
    return this.request('/api/models');
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }

  // Authentication API
  async login(email, password) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(email, password, name) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
  }

  // File upload
  async uploadModel(formData) {
    return this.request('/api/models/upload', {
      method: 'POST',
      headers: {}, // Don't set Content-Type for FormData
      body: formData,
    });
  }
}

// Create singleton instance
export const apiClient = new ApiClient();

// Convenience methods
export const api = {
  // Models
  getModels: () => apiClient.getModels(),
  getModel: (slug) => apiClient.getModel(slug),
  getAllModels: () => apiClient.getAllModels(),
  
  // Health
  health: () => apiClient.healthCheck(),
  
  // Auth
  login: (email, password) => apiClient.login(email, password),
  register: (email, password, name) => apiClient.register(email, password, name),
  
  // Upload
  uploadModel: (formData) => apiClient.uploadModel(formData),
};

export default apiClient;