import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { dashboardAPI } from '../../api/services'
import { StatCard, FullPageSpinner, EmptyState, PageHeader } from '../../components/common'
import { formatCurrency, formatDate } from '../../utils/helpers'
import { ClipboardList, DollarSign, TrendingUp, Wallet, Eye } from 'lucide-react'

export default function DeptDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-dept'],
    queryFn: () => dashboardAPI.getDepartmentHead().then(r => r.data.data),
  })
  if (isLoading) return <FullPageSpinner />

  const budgetPct = data?.departmentBudget?.gt?.(0)
    ? Math.min((parseFloat(data.departmentSpent || 0) / parseFloat(data.departmentBudget)) * 100, 100)
    : 0

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Department Head Dashboard"
        subtitle="Department budget and approval overview"
        actions={<Link to="/dept/pending" className="btn-primary"><ClipboardList size={16} />Pending Approvals</Link>} />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Pending Approvals" value={data?.pendingDeptApprovals ?? 0} icon={ClipboardList} iconBg="bg-amber-100 dark:bg-amber-900/30" iconColor="text-amber-600 dark:text-amber-400" />
        <StatCard title="Annual Budget" value={formatCurrency(data?.departmentBudget)} icon={Wallet} iconBg="bg-blue-100 dark:bg-blue-900/30" iconColor="text-blue-600 dark:text-blue-400" />
        <StatCard title="Spent" value={formatCurrency(data?.departmentSpent)} icon={DollarSign} iconBg="bg-rose-100 dark:bg-rose-900/30" iconColor="text-rose-600 dark:text-rose-400" />
        <StatCard title="Remaining" value={formatCurrency(data?.departmentRemaining)} icon={TrendingUp} iconBg="bg-emerald-100 dark:bg-emerald-900/30" iconColor="text-emerald-600 dark:text-emerald-400" />
      </div>

      {/* Budget bar */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Budget Utilization</h2>
          <span className="text-sm font-bold text-slate-900 dark:text-white">{budgetPct.toFixed(1)}%</span>
        </div>
        <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div className={`h-full rounded-full transition-all duration-700 ${budgetPct > 90 ? 'bg-red-500' : budgetPct > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}
            style={{ width: `${budgetPct}%` }} />
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-xs text-slate-400">Spent: {formatCurrency(data?.departmentSpent)}</span>
          <span className="text-xs text-slate-400">Budget: {formatCurrency(data?.departmentBudget)}</span>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Pending Department Approvals</h2>
          <Link to="/dept/pending" className="text-sm text-primary-600 font-medium hover:underline">View all →</Link>
        </div>
        {data?.recentRequests?.length === 0 ? <EmptyState title="No pending approvals" /> : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data?.recentRequests?.map(r => (
              <Link key={r.id} to={`/requests/${r.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-primary-600 transition-colors">{r.title}</p>
                  <p className="text-xs text-slate-400">{r.referenceNumber} · {r.requesterName} · {formatDate(r.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(r.amount)}</span>
                  <Eye size={16} className="text-slate-400" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
