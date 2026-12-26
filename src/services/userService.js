import { BaseService } from './baseService';
import apiClient from './api';

class UserService extends BaseService {
  constructor() {
    super('/users');
  }

  // Authentication endpoints
  async register(userData) {
    // Use the correct auth endpoint for registration
    const response = await apiClient.post('/auth/register', userData);
    return response;
  }

  async login(credentials) {
    // Use the correct auth endpoint for login
    const response = await apiClient.post('/auth/login', credentials);
    return response;
  }

  async getCurrentUser() {
    // Use the correct auth endpoint for getting profile
    const response = await apiClient.get('/auth/profile');
    return response;
  }

  // PATCH /users/{id}: owner or admin. userData uses the UserUpdate field names.
  async updateProfile(userId, userData) {
    return apiClient.patch(`/users/${userId}`, userData);
  }

  // POST /users/{id}/change-password: owner only. The backend checks the current
  // password and requires the new one to be at least 8 characters.
  async changePassword(userId, { currentPassword, newPassword }) {
    return apiClient.post(`/users/${userId}/change-password`, {
      current_password: currentPassword,
      new_password: newPassword,
    });
  }

  // GET /users/{id}/export: owner only. The profile and every review they wrote.
  async exportData(userId) {
    return apiClient.get(`/users/${userId}/export`);
  }

  // POST /users/{id}/delete-account: owner only, and it asks for the password.
  // Deletes the login, the profile and all reviews.
  async deleteAccount(userId, password) {
    return apiClient.post(`/users/${userId}/delete-account`, { current_password: password });
  }

  // Regular user management endpoints (for admin use)
  async getAllUsers() {
    return this.getAll();
  }

  async getUserById(id) {
    return this.getById(id);
  }

  async createUser(userData) {
    return this.create(userData);
  }

  async updateUser(id, userData) {
    return this.update(id, userData);
  }

  async deleteUser(id) {
    return this.delete(id);
  }
}

export default new UserService();