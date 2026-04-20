import { defineStore } from 'pinia';
import { api } from '../utils/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('carbon_token') || '',
    user: JSON.parse(localStorage.getItem('carbon_user') || 'null'),
    initialized: false,
  }),
  actions: {
    async login(username, password) {
      const response = await api.post('/auth/login', { username, password }, false);
      this.token = response.token;
      this.user = response.user;
      this.initialized = true;
      localStorage.setItem('carbon_token', response.token);
      localStorage.setItem('carbon_user', JSON.stringify(response.user));
    },
    async validateSession() {
      if (!this.token) {
        this.initialized = true;
        return false;
      }

      try {
        const user = await api.get('/auth/me', true);
        this.user = user;
        this.initialized = true;
        localStorage.setItem('carbon_user', JSON.stringify(user));
        return true;
      } catch (_error) {
        this.clearSession();
        this.initialized = true;
        return false;
      }
    },
    clearSession() {
      this.token = '';
      this.user = null;
      localStorage.removeItem('carbon_token');
      localStorage.removeItem('carbon_user');
    },
    async logout() {
      if (this.token) {
        try {
          await api.post('/auth/logout', {}, true);
        } catch (error) {
          console.warn(error);
        }
      }
      this.clearSession();
      this.initialized = true;
    },
  },
});
