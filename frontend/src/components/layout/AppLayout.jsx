import { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../store/AuthContext'
import { useQuery } from '@tanstack/react-query'
import { notificationsAPI } from '../../api/services'
import {
  LayoutDashboard, FileText, PlusCircle, Users, Building2,
  ShieldCheck, Bell, LogOut, Menu, X, ChevronRight,
  ClipboardList, BarChart3, Settings, Sun, Moon, User
} from 'lucide-react'
import { roleLabel, clsx } from '../../utils/helpers'

function NavItem({ to, icon: Icon, label, badge }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => clsx(
        'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group',
        isActive
          ? 'bg-primary-600 text-white shadow-md shadow-primary-600/30'
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
      )}
    >
      <Icon size={18} />
      <span className="flex-1">{label}</span>
      {badge > 0 && (
        <span className="ml-auto bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </NavLink>
  )
}

export default function AppLayout() {
  const { user, logout, hasRole } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')

  // Notification count
  const { data: notifData } = useQuery({
    queryKey: ['unread-count'],
    queryFn: () => notificationsAPI.getUnreadCount().then(r => r.data.data),
    refetchInterval: 30000,
  })
  const unreadCount = notifData?.unreadCount || 0

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  const handleLogout = () => { logout(); navigate('/login') }

  // Build nav items based on role
  const navItems = []
  if (hasRole('EMPLOYEE', 'ADMIN')) {
    navItems.push(
      { to: '/employee/dashboard', icon: LayoutDashboard, label: 'My Dashboard' },
      { to: '/employee/requests',  icon: FileText,         label: 'My Requests' },
      { to: '/employee/new-request', icon: PlusCircle,     label: 'New Request' },
    )
  }
  if (hasRole('DEPARTMENT_HEAD', 'ADMIN')) {
    navItems.push(
      { to: '/dept/dashboard', icon: BarChart3,     label: 'Dept. Dashboard' },
      { to: '/dept/pending',   icon: ClipboardList, label: 'Pending Approvals' },
    )
  }
  if (hasRole('FINANCE_MANAGER', 'ADMIN')) {
    navItems.push(
      { to: '/finance/dashboard', icon: BarChart3,     label: 'Finance Dashboard' },
      { to: '/finance/pending',   icon: ClipboardList, label: 'Pending Finance' },
      { to: '/finance/all',       icon: FileText,      label: 'All Requests' },
    )
  }
  if (hasRole('ADMIN')) {
    navItems.push(
      { to: '/admin/dashboard',    icon: LayoutDashboard, label: 'Admin Dashboard' },
      { to: '/admin/users',        icon: Users,           label: 'Manage Users' },
      { to: '/admin/departments',  icon: Building2,       label: 'Departments' },
      { to: '/admin/audit-logs',   icon: ShieldCheck,     label: 'Audit Logs' },
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Sidebar */}
      <aside className={clsx(
        'flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 flex-shrink-0',
        sidebarOpen ? 'w-64' : 'w-16'
      )}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-200 dark:border-slate-800">
          <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <BarChart3 size={16} className="text-white" />
          </div>
          {sidebarOpen && (
            <div className="animate-fade-in">
              <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">EFWS</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Financial System</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
          {navItems.map((item) => sidebarOpen ? (
            <NavItem key={item.to} {...item} badge={item.to.includes('notifications') ? unreadCount : 0} />
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              title={item.label}
              className={({ isActive }) => clsx(
                'flex items-center justify-center w-10 h-10 mx-auto rounded-xl transition-all',
                isActive ? 'bg-primary-600 text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              )}
            >
              <item.icon size={18} />
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        {sidebarOpen && (
          <div className="p-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3 px-2 py-2 rounded-xl">
              <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary-600 dark:text-primary-400 text-xs font-bold">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{user?.fullName}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{roleLabel(user?.role)}</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(v => !v)}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Dark mode */}
            <button onClick={() => setDark(v => !v)}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notifications */}
            <NavLink to="/notifications"
              className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </NavLink>

            {/* Profile */}
            <NavLink to="/profile"
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <User size={18} />
            </NavLink>

            {/* Logout */}
            <button onClick={handleLogout}
              className="p-2 rounded-xl text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors">
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
