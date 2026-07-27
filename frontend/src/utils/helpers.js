import { format, formatDistanceToNow } from 'date-fns'
import clsx from 'clsx'

// ── Currency ─────────────────────────────────────────────
export const formatCurrency = (amount, currency = 'USD') => {
  if (amount == null) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency, minimumFractionDigits: 2
  }).format(amount)
}

// ── Date ─────────────────────────────────────────────────
export const formatDate = (date) => {
  if (!date) return '—'
  return format(new Date(date), 'MMM dd, yyyy')
}

export const formatDateTime = (date) => {
  if (!date) return '—'
  return format(new Date(date), 'MMM dd, yyyy HH:mm')
}

export const fromNow = (date) => {
  if (!date) return '—'
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

// ── Status badge class ───────────────────────────────────
export const statusBadgeClass = (status) => ({
  PENDING_DEPARTMENT_HEAD: 'badge-pending',
  PENDING_FINANCE_MANAGER: 'badge-pending',
  APPROVED:                'badge-approved',
  REJECTED:                'badge-rejected',
  CANCELLED:               'badge-cancelled',
  DRAFT:                   'badge-cancelled',
}[status] || 'badge-cancelled')

export const statusLabel = (status) => ({
  PENDING_DEPARTMENT_HEAD: 'Pending Dept. Head',
  PENDING_FINANCE_MANAGER: 'Pending Finance',
  APPROVED:                'Approved',
  REJECTED:                'Rejected',
  CANCELLED:               'Cancelled',
  DRAFT:                   'Draft',
}[status] || status)

// ── Priority ─────────────────────────────────────────────
export const priorityClass = (p) => ({
  LOW:    'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  MEDIUM: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  HIGH:   'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  URGENT: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}[p] || '')

// ── Role label ───────────────────────────────────────────
export const roleLabel = (role) => ({
  EMPLOYEE:        'Employee',
  FINANCE_MANAGER: 'Finance Manager',
  DEPARTMENT_HEAD: 'Department Head',
  ADMIN:           'Administrator',
}[role] || role)

// ── Request type ─────────────────────────────────────────
export const requestTypeLabel = (type) => ({
  EXPENSE: 'Expense',
  PAYMENT: 'Payment',
  BUDGET:  'Budget',
}[type] || type)

// ── Pagination defaults ──────────────────────────────────
export const DEFAULT_PAGE_SIZE = 10

// ── Role colour ──────────────────────────────────────────
export const roleColor = (role) => ({
  EMPLOYEE:        'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  FINANCE_MANAGER: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
  DEPARTMENT_HEAD: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  ADMIN:           'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
}[role] || 'bg-slate-100 text-slate-600')

export { clsx }
