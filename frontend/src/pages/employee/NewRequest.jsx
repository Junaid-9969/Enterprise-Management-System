import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { requestsAPI } from '../../api/services'
import { PageHeader, FormField, Spinner } from '../../components/common'
import { Send, FileText } from 'lucide-react'
import { useState } from 'react'

const schema = z.object({
  title:          z.string().min(5,  'Title must be at least 5 characters'),
  description:    z.string().min(10, 'Description must be at least 10 characters'),
  requestType:    z.enum(['EXPENSE','PAYMENT','BUDGET'], { required_error: 'Select request type' }),
  amount:         z.string().min(1, 'Amount is required').refine(v => !isNaN(Number(v)) && Number(v) > 0, 'Enter a valid positive amount'),
  currency:       z.string().default('USD'),
  category:       z.string().optional(),
  vendorName:     z.string().optional(),
  priority:       z.enum(['LOW','MEDIUM','HIGH','URGENT']).default('MEDIUM'),
  expenseDate:    z.string().optional(),
  paymentDueDate: z.string().optional(),
})

const CATEGORIES = ['Technology','Marketing','Operations','Training','Travel','Office','Legal','HR','Other']

export default function NewRequest() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { currency: 'USD', priority: 'MEDIUM' },
  })

  const requestType = watch('requestType')
  const amount = watch('amount')

  const onSubmit = async (data) => {
    setSubmitting(true)
    try {
      const payload = {
        ...data,
        amount: parseFloat(data.amount),
        departmentId: undefined,
      }
      const res = await requestsAPI.create(payload)
      toast.success(`Request ${res.data.data.referenceNumber} submitted!`)
      navigate('/employee/requests')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit request')
    } finally {
      setSubmitting(false)
    }
  }

  const isHighValue = amount && parseFloat(amount) >= 10000

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <PageHeader
        title="New Financial Request"
        subtitle="Submit an expense, payment, or budget request for approval"
      />

      {isHighValue && (
        <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
          <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
            ⚠️ High-value request — amounts over $10,000 require both Department Head and Finance Manager approval.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="card p-8 space-y-6">
        {/* Type & Priority */}
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Request Type" error={errors.requestType?.message} required>
            <select {...register('requestType')} className="input">
              <option value="">Select type…</option>
              <option value="EXPENSE">Expense</option>
              <option value="PAYMENT">Payment</option>
              <option value="BUDGET">Budget</option>
            </select>
          </FormField>
          <FormField label="Priority" error={errors.priority?.message} required>
            <select {...register('priority')} className="input">
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </FormField>
        </div>

        {/* Title */}
        <FormField label="Title" error={errors.title?.message} required>
          <input {...register('title')} placeholder="e.g. Cloud Infrastructure Upgrade" className="input" />
        </FormField>

        {/* Description */}
        <FormField label="Description" error={errors.description?.message} required>
          <textarea {...register('description')} rows={4}
            placeholder="Provide a clear description of this request, its business purpose and expected outcomes…"
            className="input resize-none" />
        </FormField>

        {/* Amount & Currency */}
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2">
            <FormField label="Amount" error={errors.amount?.message} required>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
                <input {...register('amount')} type="number" step="0.01" min="0.01"
                  placeholder="0.00" className="input pl-7" />
              </div>
            </FormField>
          </div>
          <FormField label="Currency" error={errors.currency?.message}>
            <select {...register('currency')} className="input">
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="INR">INR</option>
            </select>
          </FormField>
        </div>

        {/* Category & Vendor */}
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Category" error={errors.category?.message}>
            <select {...register('category')} className="input">
              <option value="">Select category…</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </FormField>
          <FormField label="Vendor / Payee" error={errors.vendorName?.message}>
            <input {...register('vendorName')} placeholder="e.g. Amazon Web Services" className="input" />
          </FormField>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          {requestType === 'EXPENSE' && (
            <FormField label="Expense Date" error={errors.expenseDate?.message}>
              <input {...register('expenseDate')} type="date" className="input" />
            </FormField>
          )}
          {requestType === 'PAYMENT' && (
            <FormField label="Payment Due Date" error={errors.paymentDueDate?.message}>
              <input {...register('paymentDueDate')} type="date" className="input" />
            </FormField>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary ml-auto">
            {submitting ? <Spinner size={16} className="text-white" /> : <><Send size={16} /> Submit Request</>}
          </button>
        </div>
      </form>
    </div>
  )
}
