import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { requestsAPI } from '../../api/services'
import { PageHeader, Table, EmptyState, Pagination } from '../../components/common'
import { formatCurrency, formatDate, requestTypeLabel, priorityClass } from '../../utils/helpers'
import { Eye } from 'lucide-react'

export default function PendingDeptHead() {
  const [page, setPage] = useState(0)
  const { data, isLoading } = useQuery({
    queryKey: ['pending-dept-head', page],
    queryFn: () => requestsAPI.getPendingDeptHead({ page, size: 10 }).then(r => r.data.data),
    keepPreviousData: true,
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Pending Department Approvals"
        subtitle={`${data?.totalElements ?? 0} requests awaiting your review`}
      />
      <div className="card">
        <Table
          headers={['Reference', 'Title', 'Submitted By', 'Type', 'Amount', 'Priority', 'Date', 'Action']}
          loading={isLoading}
        >
          {!isLoading && data?.content?.length === 0 ? (
            <tr>
              <td colSpan={8}>
                <EmptyState
                  title="No pending approvals"
                  description="All department requests have been reviewed"
                />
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
                  {r.isHighValue && (
                    <span className="text-xs bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 px-1.5 py-0.5 rounded font-semibold">High Value</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm text-slate-700 dark:text-slate-300">{r.requesterName}</p>
                  <p className="text-xs text-slate-400">{r.requesterEmail}</p>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{requestTypeLabel(r.requestType)}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(r.amount)}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${priorityClass(r.priority)}`}>
                    {r.priority}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(r.createdAt)}</span>
                </td>
                <td className="px-4 py-3">
                  <Link to={`/requests/${r.id}`} className="btn-primary py-1.5 px-3 text-xs">
                    <Eye size={13} /> Review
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
