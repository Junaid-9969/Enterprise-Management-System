import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { requestsAPI } from '../../api/services'
import { PageHeader, Table, EmptyState, Pagination } from '../../components/common'
import { formatCurrency, formatDate, statusBadgeClass, statusLabel, requestTypeLabel } from '../../utils/helpers'
import { Eye, CheckCircle } from 'lucide-react'

export default function PendingFinance() {
  const [page, setPage] = useState(0)
  const { data, isLoading } = useQuery({
    queryKey: ['pending-finance', page],
    queryFn: () => requestsAPI.getPendingFinance({ page, size: 10 }).then(r => r.data.data),
    keepPreviousData: true,
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Pending Finance Approval"
        subtitle={`${data?.totalElements ?? 0} requests awaiting finance review`} />
      <div className="card">
        <Table headers={['Reference','Title','Department','Type','Amount','Priority','Submitted','Actions']} loading={isLoading}>
          {!isLoading && data?.content?.length === 0 ? (
            <tr><td colSpan={8}><EmptyState title="No pending requests" description="All requests have been reviewed" /></td></tr>
          ) : data?.content?.map(r => (
            <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
              <td className="px-4 py-3 text-xs font-mono text-slate-500">{r.referenceNumber}</td>
              <td className="px-4 py-3">
                <p className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-1">{r.title}</p>
                {r.isHighValue && <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-semibold">High Value</span>}
              </td>
              <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{r.departmentName}</td>
              <td className="px-4 py-3 text-xs text-slate-500">{requestTypeLabel(r.requestType)}</td>
              <td className="px-4 py-3 text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(r.amount)}</td>
              <td className="px-4 py-3">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${r.priority === 'URGENT' ? 'bg-red-100 text-red-600' : r.priority === 'HIGH' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>{r.priority}</span>
              </td>
              <td className="px-4 py-3 text-xs text-slate-500">{formatDate(r.createdAt)}</td>
              <td className="px-4 py-3">
                <Link to={`/requests/${r.id}`} className="btn-primary py-1.5 px-3 text-xs">
                  <Eye size={13} /> Review
                </Link>
              </td>
            </tr>
          ))}
        </Table>
        <Pagination page={data?.page ?? 0} totalPages={data?.totalPages ?? 0} onPageChange={setPage} />
      </div>
    </div>
  )
}
