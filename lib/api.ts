// API utility functions for frontend-backend communication

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

// Helper function to get auth token
const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
};

// Helper function to create headers with auth
const getAuthHeaders = (additionalHeaders?: Record<string, string>) => {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...additionalHeaders,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

// Generic API request function
export const apiRequest = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> => {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = getAuthHeaders(options.headers as Record<string, string>);

  const response = await fetch(url, {
    ...options,
    headers,
  });

  return response;
};

// API endpoints
export const api = {
  // Auth
  login: (data: any) => apiRequest('/login', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  register: (data: any) => apiRequest('/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  googleAuth: (data: any) => apiRequest('/auth/google', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Products
  getProducts: (params?: URLSearchParams) => {
    const query = params ? `?${params.toString()}` : '';
    return apiRequest(`/products${query}`);
  },

  getProduct: (slug: string) => apiRequest(`/products/${slug}`),

  // Categories
  getCategories: () => apiRequest('/categories'),

  // Cart
  getCart: () => apiRequest('/cart'),

  addToCart: (productId: number, quantity: number) => apiRequest('/products/cart', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, quantity }),
  }),

  updateCartItem: (productId: number, quantity: number) => apiRequest('/products/cart', {
    method: 'PUT',
    body: JSON.stringify({ product_id: productId, quantity }),
  }),

  removeFromCart: (productId: number) => apiRequest(`/products/cart/${productId}`, {
    method: 'DELETE',
  }),

  // Favorites
  addToFavorites: (productId: number) => apiRequest('/products/favorite', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId }),
  }),

  removeFromFavorites: (productId: number) => apiRequest(`/products/${productId}/favorite`, {
    method: 'DELETE',
  }),

  getFavorites: () => apiRequest('/products/favorites'),

  // Orders
  createOrder: (data: any) => apiRequest('/orders', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  getOrderHistory: () => apiRequest('/orders/history'),

  getOrder: (orderId: number) => apiRequest(`/orders/${orderId}`),

  // Reviews
  getProductReviews: (productId: number) => apiRequest(`/products/${productId}/reviews`),

  submitReview: (productId: number, data: any) => apiRequest(`/products/${productId}/reviews`, {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // OTP
  sendOTP: (data: any) => apiRequest('/send-otp', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  verifyOTP: (data: any) => apiRequest('/verify-otp', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Banners
  getBanners: () => apiRequest('/banners'),
};

export default api;
