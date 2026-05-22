import { defineStore } from 'pinia'
import http from '../api/http'

interface UserData {
  id: number
  username: string
  email: string
  phone: string
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    user: null as UserData | null
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
    currentUser: (state) => state.user
  },
  actions: {
    async login(username: string, password: string) {
      const res = await http.post('/auth/login', { username, password })
      const { token, user } = res.data.data
      this.token = token
      this.user = user
      localStorage.setItem('token', token)
    },
    async register(payload: any) {
      const res = await http.post('/auth/register', payload)
      const { token, user } = res.data.data
      this.token = token
      this.user = user
      localStorage.setItem('token', token)
    },
    async initAuth() {
      if (this.token) {
        try {
          const res = await http.get('/user/info')
          this.user = res.data.data
        } catch (error) {
          console.error('Failed to fetch user info:', error)
          this.logout() // If token is invalid, log out
        }
      }
    },
    logout() {
      this.token = ''
      this.user = null
      localStorage.removeItem('token')
    }
  }
})