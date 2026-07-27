import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { notificationsAPI } from '../api/services'
import { PageHeader, EmptyState, Pagination, FullPageSpinner } from '../components/common'
import { fromNow, clsx } from '../utils/helpers'
import { Bell, CheckCheck, Circle } from 'lucide-react'

const typeIcon = {
  REQUEST_SUBMITTED: '📋',
  REQUEST_APPROVED:  '✅',
  REQUEST_REJECTED:  '❌',
  REQUEST_CANCELLED: '🚫',
  BUDGET_ALERT:      '⚠️',
  SYSTEM_ALERT:      '🔔',
  COMMENT_ADDED:     '💬',
  PASSWORD_RESET:    '🔑',
}

export default function NotificationsPage() {
  const [page, setPage] = useState(0)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['notifications', page],
    queryFn:  () => notificationsAPI.getAll({ page, size: 20 }).then(r => r.data.data),
    keepPreviousData: true,
  })

  const readMutation = useMutation({
    mutationFn: (id) => notificationsAPI.markAsRead(id),
    onSuccess: () => { qc.invalidateQueries(['notifications']); qc.invalidateQueries(['unread-count']) },
  })

  const readAllMutation = useMutation({
    mutationFn: () => notificationsAPI.markAllAsRead(),
    onSuccess: () => {
      toast.success('All notifications marked as read')
      qc.invalidateQueries(['notifications'])
      qc.invalidateQueries(['unread-count'])
    },
  })

  if (isLoading) return <FullPageSpinner />

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <PageHeader
        title="Notifications"
        subtitle={`${data?.totalElements ?? 0} notifications`}
        actions={
          <button onClick={() => readAllMutation.mutate()} className="btn-secondary text-xs">
            <CheckCheck size={14} /> Mark all read
          </button>
        }
      />

      <div className="card divide-y divide-slate-100 dark:divide-slate-800">
        {data?.content?.length === 0 ? (
          <EmptyState
            title="No notifications"
            description="You're all caught up!"
            action={<Bell size={32} className="text-slate-300 mx-auto" />}
          />
        ) : (
          data?.content?.map(n => (
            <div
              key={n.id}
              onClick={() => !n.isRead && readMutation.mutate(n.id)}
              className={clsx(
                'flex items-start gap-4 p-5 transition-colors cursor-pointer',
                !n.isRead
                  ? 'bg-primary-50 dark:bg-primary-900/10 hover:bg-primary-100 dark:hover:bg-primary-900/20'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
              )}
            >
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center flex-shrink-0 text-lg shadow-sm">
                {typeIcon[n.type] || '🔔'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={clsx('text-sm font-semibold', !n.isRead ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300')}>
                    {n.title}
                  </p>
                  {!n.isRead && (
                    <Circle size={8} className="text-primary-500 fill-primary-500 flex-shrink-0 mt-1.5" />
                  )}
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">{fromNow(n.createdAt)}</p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4">
        <Pagination page={data?.page ?? 0} totalPages={data?.totalPages ?? 0} onPageChange={setPage} />
      </div>
    </div>
  )
}
