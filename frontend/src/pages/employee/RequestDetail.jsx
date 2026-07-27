import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { requestsAPI } from '../../api/services'
import { useAuth } from '../../store/AuthContext'
import { FullPageSpinner, Modal } from '../../components/common'
import { formatCurrency, formatDateTime, statusBadgeClass, statusLabel, requestTypeLabel, priorityClass } from '../../utils/helpers'
import { ArrowLeft, CheckCircle, XCircle, Ban, Clock, User, Building2, DollarSign } from 'lucide-react'

function TimelineStep({ label, done, reviewer, reviewedAt, comment, active }) {
  return (
    <div className="flex items-start gap-4">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
        done ? 'bg-emerald-500 text-white' : active ? 'bg-primary-500 text-white animate-pulse' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
      }`}>
        {done ? <CheckCircle size={16} /> : <Clock size={16} />}
      </div>
      <div className="flex-1 pb-6">
        <p className={`text-sm font-semibold ${done ? 'text-emerald-600 dark:text-emerald-400' : active ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400'}`}>{label}</p>
        {reviewer && <p className="text-xs text-slate-500 mt-0.5">by {reviewer}</p>}
        {reviewedAt && <p className="text-xs text-slate-400">{formatDateTime(reviewedAt)}</p>}
        {comment && (
          <div className="mt-2 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <p className="text-xs text-slate-600 dark:text-slate-400">{comment}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function RequestDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { hasRole } = useAuth()
  const qc = useQueryClient()

  const [approvalModal, setApprovalModal] = useState(null) // 'dept-approve'|'dept-reject'|'finance-approve'|'finance-reject'
  const [comment, setComment] = useState('')

  const { data: request, isLoading } = useQuery({
    queryKey: ['request', id],
    queryFn: () => requestsAPI.getById(id).then(r => r.data.data),
  })

  const deptMutation = useMutation({
    mutationFn: (payload) => requestsAPI.reviewByDeptHead(id, payload),
    onSuccess: () => {
      toast.success('Review submitted')
      qc.invalidateQueries(['request', id])
      setApprovalModal(null); setComment('')
    },
    onError: err => toast.error(err.response?.data?.message || 'Action failed')
  })

  const financeMutation = useMutation({
    mutationFn: (payload) => requestsAPI.reviewByFinance(id, payload),
    onSuccess: () => {
      toast.success('Review submitted')
      qc.invalidateQueries(['request', id])
      setApprovalModal(null); setComment('')
    },
    onError: err => toast.error(err.response?.data?.message || 'Action failed')
  })

  const cancelMutation = useMutation({
    mutationFn: () => requestsAPI.cancel(id),
    onSuccess: () => { toast.success('Request cancelled'); qc.invalidateQueries(['request', id]) },
    onError: err => toast.error(err.response?.data?.message || 'Cannot cancel')
  })

  const handleApproval = () => {
    const approved = approvalModal?.includes('approve')
    const isDept   = approvalModal?.includes('dept')
    const payload  = { approved, comment, rejectionReason: !approved ? comment : '' }
    if (isDept) deptMutation.mutate(payload)
    else        financeMutation.mutate(payload)
  }

  if (isLoading) return <FullPageSpinner />
  if (!request)  return <div className="text-center text-slate-500 py-20">Request not found</div>

  const canDeptApprove    = hasRole('DEPARTMENT_HEAD','ADMIN') && request.status === 'PENDING_DEPARTMENT_HEAD'
  const canFinanceApprove = hasRole('FINANCE_MANAGER','ADMIN') && request.status === 'PENDING_FINANCE_MANAGER'
  const canCancel         = ['PENDING_DEPARTMENT_HEAD','PENDING_FINANCE_MANAGER','DRAFT'].includes(request.status)

  const steps = [
    { label: 'Submitted', done: true, reviewer: request.requesterName, reviewedAt: request.createdAt },
    { label: 'Department Head Review', done: !!request.departmentHeadReviewedAt, reviewer: request.departmentHeadReviewerName, reviewedAt: request.departmentHeadReviewedAt, comment: request.departmentHeadComment, active: request.status === 'PENDING_DEPARTMENT_HEAD' },
    { label: 'Finance Manager Review', done: !!request.financeManagerReviewedAt, reviewer: request.financeManagerReviewerName, reviewedAt: request.financeManagerReviewedAt, comment: request.financeManagerComment, active: request.status === 'PENDING_FINANCE_MANAGER' },
    { label: 'Completed', done: request.status === 'APPROVED' },
  ]

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white mb-6 transition-colors">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-xs font-mono text-slate-400 mb-1">{request.referenceNumber}</p>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">{request.title}</h1>
              </div>
              <span className={statusBadgeClass(request.status)}>{statusLabel(request.status)}</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">{request.description}</p>

            {request.status === 'REJECTED' && request.rejectionReason && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl mb-4">
                <p className="text-sm font-semibold text-red-700 dark:text-red-400 mb-1">Rejection Reason</p>
                <p className="text-sm text-red-600 dark:text-red-300">{request.rejectionReason}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                ['Type', requestTypeLabel(request.requestType)],
                ['Category', request.category || '—'],
                ['Vendor', request.vendorName || '—'],
                ['Priority', <span className={`px-2 py-0.5 rounded text-xs font-semibold ${priorityClass(request.priority)}`}>{request.priority}</span>],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-xs text-slate-400 mb-0.5">{k}</p>
                  <p className="font-semibold text-slate-900 dark:text-white">{v}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          {(canDeptApprove || canFinanceApprove || canCancel) && (
            <div className="card p-6">
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">Actions</h2>
              <div className="flex flex-wrap gap-3">
                {canDeptApprove && (
                  <>
                    <button onClick={() => setApprovalModal('dept-approve')} className="btn-success">
                      <CheckCircle size={16} /> Approve
                    </button>
                    <button onClick={() => setApprovalModal('dept-reject')} className="btn-danger">
                      <XCircle size={16} /> Reject
                    </button>
                  </>
                )}
                {canFinanceApprove && (
                  <>
                    <button onClick={() => setApprovalModal('finance-approve')} className="btn-success">
                      <CheckCircle size={16} /> Approve
                    </button>
                    <button onClick={() => setApprovalModal('finance-reject')} className="btn-danger">
                      <XCircle size={16} /> Reject
                    </button>
                  </>
                )}
                {canCancel && (
                  <button onClick={() => cancelMutation.mutate()} disabled={cancelMutation.isPending} className="btn-secondary text-red-600 border-red-200 hover:bg-red-50">
                    <Ban size={16} /> Cancel Request
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Amount */}
          <div className="card p-6 text-center">
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <DollarSign size={22} className="text-primary-600 dark:text-primary-400" />
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">{formatCurrency(request.amount, request.currency)}</p>
            <p className="text-xs text-slate-400 mt-1">{request.currency} · {request.isHighValue ? '⚠️ High Value' : 'Standard'}</p>
          </div>

          {/* Meta */}
          <div className="card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <User size={16} className="text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Submitted by</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{request.requesterName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Building2 size={16} className="text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Department</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{request.departmentName || '—'}</p>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="card p-6">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-5">Approval Timeline</h3>
            <div className="relative">
              <div className="absolute left-4 top-2 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-700" />
              {steps.map((s, i) => <TimelineStep key={i} {...s} />)}
            </div>
          </div>
        </div>
      </div>

      {/* Approval Modal */}
      <Modal
        open={!!approvalModal}
        onClose={() => { setApprovalModal(null); setComment('') }}
        title={approvalModal?.includes('approve') ? 'Confirm Approval' : 'Reject Request'}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {approvalModal?.includes('approve')
              ? 'Add an optional comment before approving this request.'
              : 'Please provide a reason for rejecting this request.'}
          </p>
          <textarea
            value={comment}
            onChange={e => setComment(e.target.value)}
            rows={4}
            placeholder={approvalModal?.includes('approve') ? 'Optional comment…' : 'Rejection reason (required)…'}
            className="input resize-none"
          />
          <div className="flex gap-3 justify-end">
            <button onClick={() => { setApprovalModal(null); setComment('') }} className="btn-secondary">Cancel</button>
            <button
              onClick={handleApproval}
              disabled={(!approvalModal?.includes('approve') && !comment.trim()) || deptMutation.isPending || financeMutation.isPending}
              className={approvalModal?.includes('approve') ? 'btn-success' : 'btn-danger'}
            >
              {approvalModal?.includes('approve') ? 'Confirm Approve' : 'Confirm Reject'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
