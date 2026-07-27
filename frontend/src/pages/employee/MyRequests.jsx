import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { requestsAPI } from '../../api/services'
import { PageHeader, Table, EmptyState, Pagination, FullPageSpinner } from '../../components/common'
import { formatCurrency, formatDate, statusBadgeClass, statusLabel, requestTypeLabel, priorityClass } from '../../utils/helpers'
import { PlusCircle, Eye } from 'lucide-react'

export default function MyRequests() {
  const [page, setPage] = useState(0)
  const [statusFilter, setStatusFilter] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['my-requests', page, statusFilter],
    queryFn: () => requestsAPI.getMyRequests({ page, size: 10 }).then(r => r.data.data),
    keepPreviousData: true,
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="My Requests"
        subtitle="Track all your submitted financial requests"
        actions={
          <Link to="/employee/new-request" className="btn-primary">
            <PlusCircle size={16} /> New Request
          </Link>
        }
      />

      <div className="card">
        {/* Filters */}
        <div className="flex items-center gap-3 p-4 border-b border-slate-200 dark:border-slate-800">
          {['', 'PENDING_DEPARTMENT_HEAD','PENDING_FINANCE_MANAGER','APPROVED','REJECTED','CANCELLED'].map(s => (
            <button key={s}
              onClick={() => { setStatusFilter(s); setPage(0) }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                statusFilter === s
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}>
              {s === '' ? 'All' : statusLabel(s)}
            </button>
          ))}
        </div>

        <Table
          headers={['Reference', 'Title', 'Type', 'Amount', 'Priority', 'Status', 'Date', '']}
          loading={isLoading}
        >
          {!isLoading && data?.content?.length === 0 ? (
            <tr>
              <td colSpan={8}>
                <EmptyState title="No requests yet"
                  description="Submit your first expense or payment request"
                  action={<Link to="/employee/new-request" className="btn-primary"><PlusCircle size={16} />New Request</Link>} />
              </td>
            </tr>
          ) : (
            data?.content?.map(r => (
              <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="px-4 py-3">
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{r.referenceNumber}</span>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-1">{r.title}</p>
                  {r.vendorName && <p className="text-xs text-slate-400">{r.vendorName}</p>}
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-slate-600 dark:text-slate-400">{requestTypeLabel(r.requestType)}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(r.amount)}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold ${priorityClass(r.priority)}`}>
                    {r.priority}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={statusBadgeClass(r.status)}>{statusLabel(r.status)}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(r.createdAt)}</span>
                </td>
                <td className="px-4 py-3">
                  <Link to={`/requests/${r.id}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors inline-flex">
                    <Eye size={16} />
                  </Link>
                </td>
              </tr>
            ))
          )}
        </Table>

        <Pagination page={data?.page ?? 0} totalPages={data?.totalPages ?? 0} onPageChange={setPage} />
      </div>
    </div>
  )
}
