import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://aesthletic-server-1075547188062.us-central1.run.app';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only redirect to login for protected routes, not public pages
      const isAuthPage = window.location.pathname === '/login' || 
                        window.location.pathname === '/register' ||
                        window.location.pathname.startsWith('/admin/login');
      const isAuthMeRequest = error.config?.url?.endsWith('/auth/me');
      
      // List of public pages that don't require authentication
      const publicPages = ['/', '/search', '/cart', '/product/', '/collections/'];
      const isPublicPage = publicPages.some(page => 
        window.location.pathname === page || 
        window.location.pathname.startsWith(page)
      );
      
      // Only redirect if:
      // 1. Not already on an auth page
      // 2. Not from the /auth/me endpoint (which is used to check auth status)
      // 3. Not on a public page
      if (!isAuthPage && !isAuthMeRequest && !isPublicPage) {
        // Handle unauthorized - redirect to appropriate login page
        const isAdminRoute = window.location.pathname.startsWith('/admin');
        window.location.href = isAdminRoute ? '/admin/login' : '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

