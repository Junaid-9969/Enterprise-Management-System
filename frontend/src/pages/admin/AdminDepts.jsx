import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { departmentsAPI } from '../../api/services'
import { PageHeader, Table, EmptyState, Pagination, Modal, FormField, Spinner } from '../../components/common'
import { formatCurrency, formatDate, clsx } from '../../utils/helpers'
import { Plus, Edit2, ToggleLeft, ToggleRight, Building2, TrendingUp } from 'lucide-react'

const deptSchema = z.object({
  name:         z.string().min(2, 'Min 2 characters'),
  code:         z.string().min(2, 'Min 2 characters').regex(/^[A-Z0-9_]+$/, 'Uppercase letters, numbers, underscores only'),
  description:  z.string().optional(),
  annualBudget: z.string().optional(),
})

function DeptModal({ open, onClose, editDept }) {
  const qc = useQueryClient()
  const isEdit = !!editDept

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(deptSchema),
    defaultValues: editDept
      ? { ...editDept, annualBudget: editDept.annualBudget?.toString() ?? '' }
      : {},
  })

  const mutation = useMutation({
    mutationFn: (data) => {
      const payload = { ...data, annualBudget: data.annualBudget ? parseFloat(data.annualBudget) : 0 }
      if (isEdit) return departmentsAPI.update(editDept.id, payload)
      return departmentsAPI.create(payload)
    },
    onSuccess: () => {
      toast.success(isEdit ? 'Department updated' : 'Department created')
      qc.invalidateQueries(['admin-depts'])
      qc.invalidateQueries(['active-depts'])
      onClose(); reset()
    },
    onError: err => toast.error(err.response?.data?.message || 'Operation failed'),
  })

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Edit Department' : 'Create Department'}>
      <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-4">
        <FormField label="Department Name" error={errors.name?.message} required>
          <input {...register('name')} className="input" placeholder="e.g. Engineering" />
        </FormField>
        <FormField label="Code" error={errors.code?.message} required>
          <input {...register('code')} className="input" placeholder="e.g. ENG" style={{ textTransform: 'uppercase' }} />
          <p className="mt-1 text-xs text-slate-400">Uppercase letters, numbers, underscores only</p>
        </FormField>
        <FormField label="Description" error={errors.description?.message}>
          <textarea {...register('description')} rows={3} className="input resize-none" placeholder="Brief description…" />
        </FormField>
        <FormField label="Annual Budget (USD)" error={errors.annualBudget?.message}>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
            <input {...register('annualBudget')} type="number" step="0.01" min="0" className="input pl-7" placeholder="0.00" />
          </div>
        </FormField>
        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={mutation.isPending} className="btn-primary">
            {mutation.isPending ? <Spinner size={16} className="text-white" /> : isEdit ? 'Save Changes' : 'Create Department'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function AdminDepts() {
  const [page, setPage]         = useState(0)
  const [modal, setModal]       = useState(false)
  const [editDept, setEditDept] = useState(null)
  const qc                      = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-depts', page],
    queryFn:  () => departmentsAPI.getAll({ page, size: 10 }).then(r => r.data.data),
    keepPreviousData: true,
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => departmentsAPI.toggleStatus(id),
    onSuccess: () => {
      toast.success('Department status updated')
      qc.invalidateQueries(['admin-depts'])
    },
    onError: err => toast.error(err.response?.data?.message || 'Failed'),
  })

  const openCreate = () => { setEditDept(null); setModal(true) }
  const openEdit   = (d)  => { setEditDept(d);   setModal(true) }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Department Management"
        subtitle={`${data?.totalElements ?? 0} departments`}
        actions={
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> Add Department
          </button>
        }
      />

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {data?.content?.slice(0, 3).map(d => {
          const pct = d.annualBudget > 0
            ? Math.min((d.spentBudget / d.annualBudget) * 100, 100)
            : 0
          return (
            <div key={d.id} className="card p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                  <Building2 size={16} className="text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{d.name}</p>
                  <p className="text-xs text-slate-400">{d.code}</p>
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Budget usage</span>
                  <span className="font-semibold">{pct.toFixed(0)}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={clsx('h-full rounded-full', pct > 90 ? 'bg-red-500' : pct > 70 ? 'bg-amber-500' : 'bg-emerald-500')}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Spent: {formatCurrency(d.spentBudget)}</span>
                  <span className="text-slate-400">Budget: {formatCurrency(d.annualBudget)}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="card">
        <Table
          headers={['Department', 'Code', 'Employees', 'Annual Budget', 'Spent', 'Remaining', 'Status', 'Actions']}
          loading={isLoading}
        >
          {!isLoading && data?.content?.length === 0 ? (
            <tr><td colSpan={8}><EmptyState title="No departments found" /></td></tr>
          ) : (
            data?.content?.map(d => (
              <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="px-4 py-3">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{d.name}</p>
                  {d.description && <p className="text-xs text-slate-400 line-clamp-1">{d.description}</p>}
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-400">{d.code}</span>
                </td>
                <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{d.employeeCount}</td>
                <td className="px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white">{formatCurrency(d.annualBudget)}</td>
                <td className="px-4 py-3 text-sm text-rose-600 dark:text-rose-400 font-semibold">{formatCurrency(d.spentBudget)}</td>
                <td className="px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400 font-semibold">{formatCurrency(d.remainingBudget)}</td>
                <td className="px-4 py-3">
                  <span className={clsx(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold',
                    d.isActive
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  )}>
                    {d.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(d)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors" title="Edit">
                      <Edit2 size={15} />
                    </button>
                    <button onClick={() => toggleMutation.mutate(d.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors" title="Toggle status">
                      {d.isActive ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </Table>
        <Pagination page={data?.page ?? 0} totalPages={data?.totalPages ?? 0} onPageChange={setPage} />
      </div>

      <DeptModal open={modal} onClose={() => { setModal(false); setEditDept(null) }} editDept={editDept} />
    </div>
  )
}
