import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  login:      (data) => api.post('/auth/login', data),
  register:   (data) => api.post('/auth/register', data),
  me:         ()     => api.get('/auth/me'),
  switchRole: (role) => api.patch('/auth/switch-role', { role }),
  updateProfile: (data) => api.put('/auth/profile', data),
}

export const transactionAPI = {
  getAll:             (params) => api.get('/transactions', { params }),
  getSummary:         (params) => api.get('/transactions/summary', { params }),
  getMonthlyTrends:   (params) => api.get('/transactions/monthly-trends', { params }),
  getCategoryBreakdown: (params) => api.get('/transactions/category-breakdown', { params }),
  create:   (data)     => api.post('/transactions', data),
  update:   (id, data) => api.put(`/transactions/${id}`, data),
  delete:   (id)       => api.delete(`/transactions/${id}`),
}

export const insightAPI = {
  get: () => api.get('/insights'),
}

export default api
