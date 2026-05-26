import { apiGet, apiPost, apiPatch } from '../axiosClient'

export const authApi = {
  signup: (body) => apiPost('/api/auth/signup', body),
  login: (body) => apiPost('/api/auth/login', body),
  refresh: (refreshToken) => apiPost('/api/auth/refresh', { refreshToken }),
  logout: (refreshToken) => apiPost('/api/auth/logout', { refreshToken }),
  forgotPassword: (email) => apiPost('/api/auth/forgot-password', { email }),
  resetPassword: (body) => apiPost('/api/auth/reset-password', body),
  me: () => apiGet('/api/auth/me'),
  updateMe: (body) => apiPatch('/api/auth/me', body),
  redditAuthUrl: () => apiGet('/api/auth/reddit'),
}
