import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { dashboardAPI } from '../../api/services'
import { useAuth } from '../../store/AuthContext'
import { StatCard, FullPageSpinner, EmptyState, PageHeader } from '../../components/common'
import { formatCurrency, formatDate, statusBadgeClass, statusLabel, requestTypeLabel } from '../../utils/helpers'
import { FileText, CheckCircle, XCircle, Clock, DollarSign, PlusCircle, TrendingUp } from 'lucide-react'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

export default function EmployeeDashboard() {
  const { user } = useAuth()
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-employee'],
    queryFn: () => dashboardAPI.getEmployee().then(r => r.data.data),
  })

  if (isLoading) return <FullPageSpinner />

  const monthlyChartData = {
    labels: data?.monthlySpendingChart?.map(d => d.month) || [],
    datasets: [{
      label: 'Approved Amount ($)',
      data: data?.monthlySpendingChart?.map(d => d.amount) || [],
      backgroundColor: 'rgba(99,102,241,0.8)',
      borderRadius: 8,
      borderSkipped: false,
    }]
  }

  const statusChartData = {
    labels: data?.requestStatusChart?.map(d => statusLabel(d.status)) || [],
    datasets: [{
      data: data?.requestStatusChart?.map(d => d.count) || [],
      backgroundColor: ['#f59e0b','#6366f1','#10b981','#ef4444','#94a3b8'],
      borderWidth: 0,
    }]
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={`Good morning, ${user?.firstName} 👋`}
        subtitle="Here's your financial activity overview"
        actions={
          <Link to="/employee/new-request" className="btn-primary">
            <PlusCircle size={16} /> New Request
          </Link>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Requests" value={data?.totalRequests ?? 0}
          icon={FileText} iconBg="bg-blue-100 dark:bg-blue-900/30" iconColor="text-blue-600 dark:text-blue-400" />
        <StatCard title="Pending" value={data?.pendingRequests ?? 0}
          icon={Clock} iconBg="bg-amber-100 dark:bg-amber-900/30" iconColor="text-amber-600 dark:text-amber-400" />
        <StatCard title="Approved" value={data?.approvedRequests ?? 0}
          icon={CheckCircle} iconBg="bg-emerald-100 dark:bg-emerald-900/30" iconColor="text-emerald-600 dark:text-emerald-400" />
        <StatCard title="Total Approved Amount" value={formatCurrency(data?.approvedAmount)}
          icon={DollarSign} iconBg="bg-primary-100 dark:bg-primary-900/30" iconColor="text-primary-600 dark:text-primary-400" />
      </div>

      {/* Charts + Recent */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Monthly spending chart */}
        <div className="xl:col-span-2 card p-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp size={18} className="text-primary-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Monthly Approved Spending</h2>
          </div>
          {data?.monthlySpendingChart?.length > 0 ? (
            <Bar data={monthlyChartData} options={{
              responsive: true, maintainAspectRatio: true,
              plugins: { legend: { display: false } },
              scales: {
                y: { grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#94a3b8' } },
                x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
              }
            }} />
          ) : (
            <EmptyState title="No spending data yet" description="Submit and get requests approved to see your spending chart" />
          )}
        </div>

        {/* Status donut */}
        <div className="card p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-6">Request Status</h2>
          {data?.requestStatusChart?.length > 0 ? (
            <Doughnut data={statusChartData} options={{
              responsive: true, cutout: '70%',
              plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 12, font: { size: 12 } } } }
            }} />
          ) : (
            <EmptyState title="No data" />
          )}
        </div>
      </div>

      {/* Recent Requests */}
      <div className="card">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Requests</h2>
          <Link to="/employee/requests" className="text-sm text-primary-600 dark:text-primary-400 font-medium hover:underline">
            View all →
          </Link>
        </div>
        {data?.recentRequests?.length === 0 ? (
          <EmptyState title="No requests yet"
            description="Submit your first expense or payment request"
            action={<Link to="/employee/new-request" className="btn-primary"><PlusCircle size={16} /> New Request</Link>} />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data?.recentRequests?.map(r => (
              <Link key={r.id} to={`/requests/${r.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FileText size={16} className="text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{r.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{r.referenceNumber} · {requestTypeLabel(r.requestType)} · {formatDate(r.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(r.amount)}</span>
                  <span className={statusBadgeClass(r.status)}>{statusLabel(r.status)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
