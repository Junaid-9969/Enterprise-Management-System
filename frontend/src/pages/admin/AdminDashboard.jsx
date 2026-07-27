import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { dashboardAPI } from '../../api/services'
import { StatCard, FullPageSpinner, EmptyState, PageHeader } from '../../components/common'
import { formatCurrency, formatDate, statusBadgeClass, statusLabel } from '../../utils/helpers'
import { Users, Building2, FileText, Clock, CheckCircle, XCircle, TrendingUp, Eye } from 'lucide-react'
import { Bar, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, ArcElement, Tooltip, Legend
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-admin'],
    queryFn: () => dashboardAPI.getAdmin().then(r => r.data.data),
  })

  if (isLoading) return <FullPageSpinner />

  const monthlyChart = {
    labels: data?.monthlySpendingChart?.map(d => d.month) || [],
    datasets: [{
      label: 'Monthly Spending ($)',
      data: data?.monthlySpendingChart?.map(d => d.amount) || [],
      backgroundColor: 'rgba(99,102,241,0.85)',
      borderRadius: 8,
      borderSkipped: false,
    }]
  }

  const deptChart = {
    labels: data?.departmentSpendingChart?.map(d => d.department) || [],
    datasets: [{
      label: 'Dept Spending ($)',
      data: data?.departmentSpendingChart?.map(d => d.amount) || [],
      backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
      borderRadius: 6,
      borderSkipped: false,
    }]
  }

  const typeChart = {
    labels: data?.requestTypeChart?.map(d => d.type) || [],
    datasets: [{
      data: data?.requestTypeChart?.map(d => d.count) || [],
      backgroundColor: ['#6366f1', '#10b981', '#f59e0b'],
      borderWidth: 0,
    }]
  }

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      y: { grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#94a3b8' } },
      x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Admin Dashboard"
        subtitle="System-wide overview and analytics"
        actions={
          <div className="flex gap-3">
            <Link to="/admin/users" className="btn-secondary"><Users size={16} /> Users</Link>
            <Link to="/admin/departments" className="btn-primary"><Building2 size={16} /> Departments</Link>
          </div>
        }
      />

      {/* Stats Row 1 — System */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Active Users" value={data?.totalUsers ?? 0}
          icon={Users} iconBg="bg-blue-100 dark:bg-blue-900/30" iconColor="text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title="Departments" value={data?.activeDepartments ?? 0}
          icon={Building2} iconBg="bg-violet-100 dark:bg-violet-900/30" iconColor="text-violet-600 dark:text-violet-400"
        />
        <StatCard
          title="Pending Requests" value={data?.pendingRequests ?? 0}
          icon={Clock} iconBg="bg-amber-100 dark:bg-amber-900/30" iconColor="text-amber-600 dark:text-amber-400"
        />
        <StatCard
          title="Total Approved" value={data?.approvedRequests ?? 0}
          icon={CheckCircle} iconBg="bg-emerald-100 dark:bg-emerald-900/30" iconColor="text-emerald-600 dark:text-emerald-400"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 card p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <TrendingUp size={18} className="text-primary-600" /> Monthly Spending Trend
          </h2>
          {data?.monthlySpendingChart?.length > 0
            ? <Bar data={monthlyChart} options={chartOptions} />
            : <EmptyState title="No spending data" />
          }
        </div>

        <div className="card p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-6">Request Types</h2>
          {data?.requestTypeChart?.length > 0 ? (
            <Doughnut data={typeChart} options={{
              responsive: true, cutout: '68%',
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: { color: '#94a3b8', padding: 12, font: { size: 12 } }
                }
              }
            }} />
          ) : <EmptyState title="No data" />}
        </div>
      </div>

      {/* Department spending bar */}
      {data?.departmentSpendingChart?.length > 0 && (
        <div className="card p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-6">Department Spending Breakdown</h2>
          <Bar data={deptChart} options={chartOptions} />
        </div>
      )}

      {/* Recent requests */}
      <div className="card">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Requests</h2>
          <Link to="/finance/all" className="text-sm text-primary-600 dark:text-primary-400 font-medium hover:underline">
            View all →
          </Link>
        </div>
        {!data?.recentRequests?.length ? (
          <EmptyState title="No requests found" />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.recentRequests.map(r => (
              <Link
                key={r.id}
                to={`/requests/${r.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-9 h-9 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FileText size={15} className="text-primary-600 dark:text-primary-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {r.title}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {r.referenceNumber} · {r.requesterName} · {r.departmentName} · {formatDate(r.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(r.amount)}</span>
                  <span className={statusBadgeClass(r.status)}>{statusLabel(r.status)}</span>
                  <Eye size={15} className="text-slate-400" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

