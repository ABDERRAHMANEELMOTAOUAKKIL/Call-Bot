import apiClient from './apiClient';

const authService = {
  // Register new user
  register: async (userData) => {
    try {
      const response = await apiClient.post('/v1/auth/signup', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Login existing user
  login: async (credentials) => {
    try {
      const response = await apiClient.post('/v1/auth/login', credentials);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Forgot password request
  forgotPassword: async (email) => {
    try {
      const response = await apiClient.post('/v1/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Reset password for authenticated user
  resetPassword: async ({oldPassword, newPassword, confirmPassword}) => {
    try {
      const response = await apiClient.post('/v1/auth/reset-password', {
        oldPassword,
        newPassword,
        confirmPassword,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get current user profile
//   getProfile: async () => {
//     try {
//       const response = await apiClient.get('/auth/profile');
//       return response.data;
//     } catch (error) {
//       throw error.response?.data || error.message;
//     }
//   },

  // Logout user (both server-side and client-side)
  logout: async () => {
    try {
      await apiClient.post('/v1/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },
};

export default authService;