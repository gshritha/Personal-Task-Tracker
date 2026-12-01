import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8080' })

// Always send the latest access token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshPromise = null

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const status = error.response?.status
    const isAuthCall = original?.url?.includes('/api/v1/auth/')

    if (status === 401 && !original._retry && !isAuthCall) {
      original._retry = true

      try {
        // If several requests fail at once, refresh only one time
        if (!refreshPromise) {
          refreshPromise = axios
            .post('http://localhost:8080/api/v1/auth/refresh-token', {
              refreshToken: localStorage.getItem('refreshToken')
            })
            .finally(() => { refreshPromise = null })
        }

        const res = await refreshPromise
        localStorage.setItem('token', res.data.token)
        return api(original)          // retry the original request

      } catch (refreshError) {
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
        window.location.href = '/login?expired=true'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default api