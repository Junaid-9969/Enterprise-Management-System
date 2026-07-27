import api from './axios'

// ─── AUTH ──────────────────────────────────────────────────
export const authAPI = {
  login:          (data) => api.post('/auth/login', data),
  register:       (data) => api.post('/auth/register', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword:  (data) => api.post('/auth/reset-password', data),
  refreshToken:   ()     => api.post('/auth/refresh-token'),
}

// ─── USERS ─────────────────────────────────────────────────
export const usersAPI = {
  getProfile:        ()           => api.get('/users/profile'),
  updateProfile:     (data)       => api.put('/users/profile', data),
  getAll:            (params)     => api.get('/users', { params }),
  getById:           (id)         => api.get(`/users/${id}`),
  create:            (data)       => api.post('/users', data),
  update:            (id, data)   => api.put(`/users/${id}`, data),
  toggleStatus:      (id)         => api.patch(`/users/${id}/toggle-status`),
  getByRole:         (role)       => api.get(`/users/by-role/${role}`),
  getByDepartment:   (deptId)     => api.get(`/users/department/${deptId}`),
}

// ─── DEPARTMENTS ───────────────────────────────────────────
export const departmentsAPI = {
  getAll:        (params) => api.get('/departments', { params }),
  getAllActive:   ()       => api.get('/departments/active'),
  getById:       (id)     => api.get(`/departments/${id}`),
  create:        (data)   => api.post('/departments', data),
  update:        (id, d)  => api.put(`/departments/${id}`, d),
  toggleStatus:  (id)     => api.patch(`/departments/${id}/toggle-status`),
}

// ─── FINANCIAL REQUESTS ────────────────────────────────────
export const requestsAPI = {
  create:                 (data)    => api.post('/requests', data),
  getMyRequests:          (params)  => api.get('/requests/my-requests', { params }),
  getById:                (id)      => api.get(`/requests/${id}`),
  getAll:                 (params)  => api.get('/requests/all', { params }),
  getPendingDeptHead:     (params)  => api.get('/requests/pending-department-head', { params }),
  getPendingFinance:      (params)  => api.get('/requests/pending-finance', { params }),
  reviewByDeptHead:       (id, d)   => api.post(`/requests/${id}/review/department-head`, d),
  reviewByFinance:        (id, d)   => api.post(`/requests/${id}/review/finance`, d),
  cancel:                 (id)      => api.patch(`/requests/${id}/cancel`),
}

// ─── DASHBOARD ─────────────────────────────────────────────
export const dashboardAPI = {
  getEmployee:      () => api.get('/dashboard/employee'),
  getFinance:       () => api.get('/dashboard/finance'),
  getDepartmentHead:() => api.get('/dashboard/department-head'),
  getAdmin:         () => api.get('/dashboard/admin'),
}

// ─── NOTIFICATIONS ─────────────────────────────────────────
export const notificationsAPI = {
  getAll:         (params) => api.get('/notifications', { params }),
  getUnreadCount: ()       => api.get('/notifications/unread-count'),
  markAsRead:     (id)     => api.patch(`/notifications/${id}/read`),
  markAllAsRead:  ()       => api.patch('/notifications/mark-all-read'),
}

// ─── AUDIT LOGS ────────────────────────────────────────────
export const auditAPI = {
  getAll:     (params)  => api.get('/audit-logs', { params }),
  getByUser:  (id, p)   => api.get(`/audit-logs/user/${id}`, { params: p }),
}
