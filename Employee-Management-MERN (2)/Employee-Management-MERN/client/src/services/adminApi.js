import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://localhost:8000/admin',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/login', credentials),
  logout: () => api.post('/logout'),
  getProfile: () => api.get('/profile'),
  updateProfile: (data) => api.put('/profile', data),
  //changePassword: (data) => api.put('/change-password', data),
  verifyToken: () => api.get('/verify-token'),
};

// Users API
export const usersAPI = {
  getUsers: (params = {}) => api.get('/users', { params }),
  getUser: (id) => api.get(`/user/${id}`),
  updateUserStatus: (id, status) => api.put(`/user/${id}/status`, { status }),
  deleteUser: (id) => api.delete(`/user/${id}`),
  getUserStats: () => api.get('/users/stats'),
};

// Logs API
export const logsAPI = {
  getAuthLogs: (params = {}) => api.get('/auth-logs', { params }),
  getLivenessLogs: (params = {}) => api.get('/liveness-logs', { params }),
  getAuthLog: (id) => api.get(`/auth-log/${id}`),
  getLivenessLog: (id) => api.get(`/liveness-log/${id}`),
  getLogsStats: () => api.get('/logs/stats'),
};

// Stats API
export const statsAPI = {
  getEmbeddingStats: () => api.get('/embedding-stats'),
  getSystemStats: () => api.get('/system-stats'),
};

// Airflow API
export const airflowAPI = {
  getAirflowJobs: (params = {}) => api.get('/airflow-jobs', { params }),
  getAirflowJob: (id) => api.get(`/airflow-job/${id}`),
  getJobsByStatus: (status, params = {}) => api.get(`/airflow-jobs/status/${status}`, { params }),
  getAirflowStats: () => api.get('/airflow-jobs/stats'),
};

export default api; 