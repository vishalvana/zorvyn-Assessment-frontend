import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// On 401 → clear token and redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const login = (data) => api.post('/auth/login', data)
export const register = (data) => api.post('/auth/register', data)

// Dashboard
export const getSummary = () => api.get('/dashboard/summary')
export const getCategoryBreakdown = () => api.get('/dashboard/category-breakdown')
export const getTrends = () => api.get('/dashboard/trends')
export const getRecent = () => api.get('/dashboard/recent')

// Transactions
export const getTransactions = (params) => api.get('/transactions', { params })
export const getTransaction = (id) => api.get(`/transactions/${id}`)
export const createTransaction = (data) => api.post('/transactions', data)
export const updateTransaction = (id, data) => api.put(`/transactions/${id}`, data)
export const deleteTransaction = (id) => api.delete(`/transactions/${id}`)

// Users
export const getUsers = (params) => api.get('/users', { params })
export const getUser = (id) => api.get(`/users/${id}`)
export const createUser = (data) => api.post('/users', data)
export const updateUser = (id, data) => api.put(`/users/${id}`, data)
export const changeRole = (id, role) => api.patch(`/users/${id}/role`, null, { params: { role } })
export const changeStatus = (id, status) => api.patch(`/users/${id}/status`, null, { params: { status } })

export default api
