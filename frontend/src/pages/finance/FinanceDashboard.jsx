import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { dashboardAPI } from '../../api/services'
import { StatCard, FullPageSpinner, EmptyState, PageHeader } from '../../components/common'
import { formatCurrency, formatDate, statusBadgeClass, statusLabel } from '../../utils/helpers'
import { ClipboardList, CheckCircle, XCircle, DollarSign, TrendingUp, Eye } from 'lucide-react'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

export default function FinanceDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-finance'],
    queryFn: () => dashboardAPI.getFinance().then(r => r.data.data),
  })
  if (isLoading) return <FullPageSpinner />

  const deptChart = {
    labels: data?.departmentSpendingChart?.map(d => d.department) || [],
    datasets: [{
      label: 'Spending ($)',
      data: data?.departmentSpendingChart?.map(d => d.amount) || [],
      backgroundColor: ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6'],
      borderRadius: 8, borderSkipped: false,
    }]
  }
  const statusChart = {
    labels: data?.requestStatusChart?.map(d => statusLabel(d.status)) || [],
    datasets: [{ data: data?.requestStatusChart?.map(d => d.count) || [], backgroundColor: ['#f59e0b','#6366f1','#10b981','#ef4444'], borderWidth: 0 }]
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Finance Dashboard" subtitle="Financial overview and pending approvals" actions={
        <Link to="/finance/pending" className="btn-primary"><ClipboardList size={16} /> Pending Approvals</Link>
      } />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Pending Finance Review" value={data?.pendingFinanceApprovals ?? 0} icon={ClipboardList} iconBg="bg-amber-100 dark:bg-amber-900/30" iconColor="text-amber-600 dark:text-amber-400" />
        <StatCard title="Total Approved" value={data?.approvedRequests ?? 0} icon={CheckCircle} iconBg="bg-emerald-100 dark:bg-emerald-900/30" iconColor="text-emerald-600 dark:text-emerald-400" />
        <StatCard title="Total Rejected" value={data?.rejectedRequests ?? 0} icon={XCircle} iconBg="bg-red-100 dark:bg-red-900/30" iconColor="text-red-600 dark:text-red-400" />
        <StatCard title="Disbursed (Month)" value={formatCurrency(data?.monthlyDisbursement)} icon={DollarSign} iconBg="bg-primary-100 dark:bg-primary-900/30" iconColor="text-primary-600 dark:text-primary-400" />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 card p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2"><TrendingUp size={18} className="text-primary-600" />Department Spending (12 Months)</h2>
          {data?.departmentSpendingChart?.length > 0 ? (
            <Bar data={deptChart} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#94a3b8' } }, x: { grid: { display: false }, ticks: { color: '#94a3b8' } } } }} />
          ) : <EmptyState title="No spending data" />}
        </div>
        <div className="card p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-6">Status Distribution</h2>
          {data?.requestStatusChart?.length > 0 ? (
            <Doughnut data={statusChart} options={{ responsive: true, cutout: '70%', plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 10, font: { size: 11 } } } } }} />
          ) : <EmptyState title="No data" />}
        </div>
      </div>
      <div className="card">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Pending Finance Approval</h2>
          <Link to="/finance/pending" className="text-sm text-primary-600 font-medium hover:underline">View all →</Link>
        </div>
        {data?.recentRequests?.length === 0 ? <EmptyState title="No pending requests" /> : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data?.recentRequests?.map(r => (
              <Link key={r.id} to={`/requests/${r.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-primary-600 transition-colors">{r.title}</p>
                  <p className="text-xs text-slate-400">{r.referenceNumber} · {r.departmentName} · {formatDate(r.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(r.amount)}</span>
                  {r.isHighValue && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-semibold">High Value</span>}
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
