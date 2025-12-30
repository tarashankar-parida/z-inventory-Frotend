// API Base URL - can be configured via environment variable
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Log API configuration on module load (only once, in browser)
if (typeof window !== 'undefined' && !(window as any).__API_CONFIG_LOGGED) {
  console.log('🔗 API Base URL:', API_BASE_URL);
  console.log('💡 To change API URL, set VITE_API_URL in .env.local file');
  (window as any).__API_CONFIG_LOGGED = true;
}

// Helper function to get auth token
const getToken = (): string | null => {
  return localStorage.getItem('z_auth_token');
};

// Helper function for API requests
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  try {
    const token = getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const url = `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include', // Include credentials for CORS
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ 
        message: `Server error: ${response.status} ${response.statusText}` 
      }));
      throw new Error(error.message || `Request failed with status ${response.status}`);
    }

    return response.json();
  } catch (error: any) {
    // Handle fetch errors (network errors, CORS, backend not running, etc.)
    if (error.name === 'TypeError' && (error.message.includes('fetch') || error.message.includes('Failed to fetch'))) {
      const helpfulMessage = `Cannot connect to backend server at ${API_BASE_URL}.\n\nPlease ensure:\n1. Backend server is running (cd backend && npm run dev)\n2. Server is accessible at ${API_BASE_URL}\n3. Check browser console for CORS errors`;
      throw new Error(helpfulMessage);
    }
    // Re-throw other errors as-is
    throw error;
  }
};

// Auth API
export const authAPI = {
  register: async (data: { name: string; email: string; password: string; role?: string }) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  login: async (email: string, password: string) => {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
  getCurrentUser: async () => {
    return apiRequest('/auth/me');
  },
};

// Admin Auth API
export const adminAuthAPI = {
  register: async (data: { name: string; email: string; password: string }) => {
    return apiRequest('/admin/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  login: async (email: string, password: string) => {
    return apiRequest('/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
};

// Users API
export const usersAPI = {
  getAll: async () => {
    return apiRequest('/users');
  },
  delete: async (id: string) => {
    return apiRequest(`/users/${id}`, {
      method: 'DELETE',
    });
  },
  update: async (id: string, data: any) => {
    return apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  logout: async () => {
    return apiRequest('/users/logout', {
      method: 'POST',
    });
  },
};

// Products API
export const productsAPI = {
  getAll: async () => {
    return apiRequest('/products');
  },
  getById: async (id: string) => {
    return apiRequest(`/products/${id}`);
  },
  create: async (data: any) => {
    return apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  update: async (id: string, data: any) => {
    return apiRequest(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  delete: async (id: string) => {
    return apiRequest(`/products/${id}`, {
      method: 'DELETE',
    });
  },
};

// Suppliers API
export const suppliersAPI = {
  getAll: async () => {
    return apiRequest('/suppliers');
  },
  getById: async (id: string) => {
    return apiRequest(`/suppliers/${id}`);
  },
  create: async (data: any) => {
    return apiRequest('/suppliers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  update: async (id: string, data: any) => {
    return apiRequest(`/suppliers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  delete: async (id: string) => {
    return apiRequest(`/suppliers/${id}`, {
      method: 'DELETE',
    });
  },
};

// Transactions API
export const transactionsAPI = {
  getAll: async () => {
    return apiRequest('/transactions');
  },
  getById: async (id: string) => {
    return apiRequest(`/transactions/${id}`);
  },
  create: async (data: any) => {
    return apiRequest('/transactions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  delete: async (id: string) => {
    return apiRequest(`/transactions/${id}`, {
      method: 'DELETE',
    });
  },
};

// Activities API
export const activitiesAPI = {
  getAll: async (limit?: number) => {
    const params = limit ? `?limit=${limit}` : '';
    return apiRequest(`/activities${params}`);
  },
  clearAll: async () => {
    return apiRequest('/activities', {
      method: 'DELETE',
    });
  },
};
