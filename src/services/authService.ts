import apiClient from './api'
import type { AuthResponse, LoginRequest } from '../types/auth'

export const authService = {
  async loginAdmin(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(
      '/api/auth/login',
      credentials,
    )
    return response.data
  },
}
