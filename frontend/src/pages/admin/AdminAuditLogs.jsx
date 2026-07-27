import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { auditAPI } from '../../api/services'
import { PageHeader, Table, EmptyState, Pagination } from '../../components/common'
import { formatDateTime, clsx } from '../../utils/helpers'
import { ShieldCheck } from 'lucide-react'

const actionColor = (action) => {
  if (['APPROVE_REQUEST'].includes(action)) return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
  if (['REJECT_REQUEST', 'DELETE_USER', 'DELETE_DEPARTMENT'].includes(action)) return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
  if (['LOGIN', 'LOGOUT'].includes(action)) return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
  if (['CREATE_REQUEST', 'CREATE_USER', 'CREATE_DEPARTMENT'].includes(action)) return 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
  return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
}

export default function AdminAuditLogs() {
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery({
    queryKey: ['audit-logs', page],
    queryFn:  () => auditAPI.getAll({ page, size: 20 }).then(r => r.data.data),
    keepPreviousData: true,
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Audit Logs"
        subtitle="Complete system activity trail — every action recorded"
        actions={
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <ShieldCheck size={16} className="text-primary-600" />
            {data?.totalElements ?? 0} events logged
          </div>
        }
      />

      <div className="card">
        <Table
          headers={['Action', 'Description', 'Entity', 'Performed By', 'IP Address', 'Timestamp']}
          loading={isLoading}
        >
          {!isLoading && data?.content?.length === 0 ? (
            <tr><td colSpan={6}><EmptyState title="No audit logs found" /></td></tr>
          ) : (
            data?.content?.map(log => (
              <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="px-4 py-3">
                  <span className={clsx(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap',
                    actionColor(log.action)
                  )}>
                    {log.action?.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2 max-w-xs">{log.description}</p>
                </td>
                <td className="px-4 py-3">
                  {log.entityType && (
                    <div>
                      <span className="text-xs font-mono text-slate-500">{log.entityType}</span>
                      {log.entityId && <span className="text-xs text-slate-400 ml-1">#{log.entityId}</span>}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{log.performedByName}</p>
                  {log.performedByEmail && (
                    <p className="text-xs text-slate-400">{log.performedByEmail}</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs font-mono text-slate-400">{log.ipAddress || '—'}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {formatDateTime(log.performedAt)}
                  </span>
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
