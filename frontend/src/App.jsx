import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './store/AuthContext'
import AppLayout from './components/layout/AppLayout'

// Auth pages
import LoginPage      from './pages/auth/LoginPage'
import RegisterPage   from './pages/auth/RegisterPage'
import ForgotPassword from './pages/auth/ForgotPasswordPage'
import ResetPassword  from './pages/auth/ResetPasswordPage'

// Employee
import EmployeeDashboard from './pages/employee/EmployeeDashboard'
import MyRequests        from './pages/employee/MyRequests'
import NewRequest        from './pages/employee/NewRequest'
import RequestDetail     from './pages/employee/RequestDetail'

// Finance
import FinanceDashboard from './pages/finance/FinanceDashboard'
import PendingFinance   from './pages/finance/PendingFinance'

// Department Head
import DeptDashboard  from './pages/department/DeptDashboard'
import PendingDeptHead from './pages/department/PendingDeptHead'

// Admin
import AdminDashboard  from './pages/admin/AdminDashboard'
import AdminUsers      from './pages/admin/AdminUsers'
import AdminDepts      from './pages/admin/AdminDepts'
import AdminAuditLogs  from './pages/admin/AdminAuditLogs'

// Common
import ProfilePage         from './pages/ProfilePage'
import NotificationsPage   from './pages/NotificationsPage'
import AllRequestsPage     from './pages/AllRequestsPage'
import NotFound            from './pages/NotFound'

function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, hasRole } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles && !hasRole(...roles)) return <Navigate to="/" replace />
  return children
}

function RoleRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  switch (user.role) {
    case 'ADMIN':           return <Navigate to="/admin/dashboard" replace />
    case 'FINANCE_MANAGER': return <Navigate to="/finance/dashboard" replace />
    case 'DEPARTMENT_HEAD': return <Navigate to="/dept/dashboard" replace />
    default:                return <Navigate to="/employee/dashboard" replace />
  }
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"           element={<LoginPage />} />
          <Route path="/register"        element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password"  element={<ResetPassword />} />

          {/* Protected — wrapped in AppLayout */}
          <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<RoleRedirect />} />

            {/* Profile & Notifications (all roles) */}
            <Route path="profile"       element={<ProfilePage />} />
            <Route path="notifications" element={<NotificationsPage />} />

            {/* Employee */}
            <Route path="employee/dashboard" element={<ProtectedRoute><EmployeeDashboard /></ProtectedRoute>} />
            <Route path="employee/requests"  element={<ProtectedRoute><MyRequests /></ProtectedRoute>} />
            <Route path="employee/new-request" element={<ProtectedRoute><NewRequest /></ProtectedRoute>} />
            <Route path="requests/:id"       element={<ProtectedRoute><RequestDetail /></ProtectedRoute>} />

            {/* Finance Manager */}
            <Route path="finance/dashboard" element={<ProtectedRoute roles={['FINANCE_MANAGER','ADMIN']}><FinanceDashboard /></ProtectedRoute>} />
            <Route path="finance/pending"   element={<ProtectedRoute roles={['FINANCE_MANAGER','ADMIN']}><PendingFinance /></ProtectedRoute>} />
            <Route path="finance/all"       element={<ProtectedRoute roles={['FINANCE_MANAGER','ADMIN']}><AllRequestsPage /></ProtectedRoute>} />

            {/* Department Head */}
            <Route path="dept/dashboard" element={<ProtectedRoute roles={['DEPARTMENT_HEAD','ADMIN']}><DeptDashboard /></ProtectedRoute>} />
            <Route path="dept/pending"   element={<ProtectedRoute roles={['DEPARTMENT_HEAD','ADMIN']}><PendingDeptHead /></ProtectedRoute>} />

            {/* Admin */}
            <Route path="admin/dashboard"  element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="admin/users"      element={<ProtectedRoute roles={['ADMIN']}><AdminUsers /></ProtectedRoute>} />
            <Route path="admin/departments" element={<ProtectedRoute roles={['ADMIN']}><AdminDepts /></ProtectedRoute>} />
            <Route path="admin/audit-logs" element={<ProtectedRoute roles={['ADMIN']}><AdminAuditLogs /></ProtectedRoute>} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
