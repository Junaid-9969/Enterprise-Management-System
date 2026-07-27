import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { requestsAPI } from '../api/services'
import { PageHeader, Table, EmptyState, Pagination } from '../components/common'
import { formatCurrency, formatDate, statusBadgeClass, statusLabel, requestTypeLabel } from '../utils/helpers'
import { Eye } from 'lucide-react'

export default function AllRequestsPage() {
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery({
    queryKey: ['all-requests', page],
    queryFn:  () => requestsAPI.getAll({ page, size: 10 }).then(r => r.data.data),
    keepPreviousData: true,
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="All Requests"
        subtitle={`${data?.totalElements ?? 0} total financial requests`}
      />
      <div className="card">
        <Table
          headers={['Reference', 'Title', 'Requester', 'Department', 'Type', 'Amount', 'Status', 'Date', '']}
          loading={isLoading}
        >
          {!isLoading && data?.content?.length === 0 ? (
            <tr><td colSpan={9}><EmptyState title="No requests found" /></td></tr>
          ) : (
            data?.content?.map(r => (
              <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="px-4 py-3 text-xs font-mono text-slate-500">{r.referenceNumber}</td>
                <td className="px-4 py-3">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-1">{r.title}</p>
                </td>
                <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{r.requesterName}</td>
                <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{r.departmentName}</td>
                <td className="px-4 py-3 text-xs text-slate-500">{requestTypeLabel(r.requestType)}</td>
                <td className="px-4 py-3 text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(r.amount)}</td>
                <td className="px-4 py-3">
                  <span className={statusBadgeClass(r.status)}>{statusLabel(r.status)}</span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">{formatDate(r.createdAt)}</td>
                <td className="px-4 py-3">
                  <Link to={`/requests/${r.id}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors inline-flex">
                    <Eye size={15} />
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
