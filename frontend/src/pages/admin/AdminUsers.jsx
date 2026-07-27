import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { usersAPI, departmentsAPI } from '../../api/services'
import { PageHeader, Table, EmptyState, Pagination, Modal, FormField, Spinner } from '../../components/common'
import { formatDate, roleLabel, roleColor, clsx } from '../../utils/helpers'
import { Plus, Edit2, ToggleLeft, ToggleRight, Search } from 'lucide-react'

const userSchema = z.object({
  firstName:    z.string().min(2),
  lastName:     z.string().min(2),
  email:        z.string().email(),
  password:     z.string().min(8).optional().or(z.literal('')),
  role:         z.enum(['EMPLOYEE', 'FINANCE_MANAGER', 'DEPARTMENT_HEAD', 'ADMIN']),
  departmentId: z.string().optional(),
  phone:        z.string().optional(),
})

function UserModal({ open, onClose, editUser, departments }) {
  const qc = useQueryClient()
  const isEdit = !!editUser

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: editUser
      ? { ...editUser, password: '', departmentId: editUser.departmentId?.toString() ?? '' }
      : { role: 'EMPLOYEE' },
  })

  const mutation = useMutation({
    mutationFn: (data) => {
      const payload = { ...data, departmentId: data.departmentId ? Number(data.departmentId) : undefined }
      if (isEdit) return usersAPI.update(editUser.id, payload)
      return usersAPI.create(payload)
    },
    onSuccess: () => {
      toast.success(isEdit ? 'User updated' : 'User created')
      qc.invalidateQueries(['admin-users'])
      onClose(); reset()
    },
    onError: err => toast.error(err.response?.data?.message || 'Operation failed'),
  })

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Edit User' : 'Create New User'}>
      <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="First Name" error={errors.firstName?.message} required>
            <input {...register('firstName')} className="input" placeholder="Jane" />
          </FormField>
          <FormField label="Last Name" error={errors.lastName?.message} required>
            <input {...register('lastName')} className="input" placeholder="Doe" />
          </FormField>
        </div>
        <FormField label="Email" error={errors.email?.message} required>
          <input {...register('email')} type="email" className="input" placeholder="jane@company.com" />
        </FormField>
        <FormField label={isEdit ? 'New Password (leave blank to keep)' : 'Password'} error={errors.password?.message} required={!isEdit}>
          <input {...register('password')} type="password" className="input" placeholder="Min 8 chars" />
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Role" error={errors.role?.message} required>
            <select {...register('role')} className="input">
              <option value="EMPLOYEE">Employee</option>
              <option value="FINANCE_MANAGER">Finance Manager</option>
              <option value="DEPARTMENT_HEAD">Department Head</option>
              <option value="ADMIN">Administrator</option>
            </select>
          </FormField>
          <FormField label="Department" error={errors.departmentId?.message}>
            <select {...register('departmentId')} className="input">
              <option value="">None</option>
              {departments?.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </FormField>
        </div>
        <FormField label="Phone" error={errors.phone?.message}>
          <input {...register('phone')} className="input" placeholder="+1 (555) 000-0000" />
        </FormField>
        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={mutation.isPending} className="btn-primary">
            {mutation.isPending ? <Spinner size={16} className="text-white" /> : isEdit ? 'Save Changes' : 'Create User'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function AdminUsers() {
  const [page, setPage]         = useState(0)
  const [search, setSearch]     = useState('')
  const [modal, setModal]       = useState(false)
  const [editUser, setEditUser] = useState(null)
  const qc                      = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page],
    queryFn: () => usersAPI.getAll({ page, size: 10 }).then(r => r.data.data),
    keepPreviousData: true,
  })

  const { data: depts } = useQuery({
    queryKey: ['active-depts'],
    queryFn:  () => departmentsAPI.getAllActive().then(r => r.data.data),
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => usersAPI.toggleStatus(id),
    onSuccess: () => { toast.success('User status updated'); qc.invalidateQueries(['admin-users']) },
    onError: err => toast.error(err.response?.data?.message || 'Failed'),
  })

  const openCreate = () => { setEditUser(null); setModal(true) }
  const openEdit   = (u)  => { setEditUser(u);   setModal(true) }

  const filtered = data?.content?.filter(u =>
    !search || u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="User Management"
        subtitle={`${data?.totalElements ?? 0} total users`}
        actions={
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> Add User
          </button>
        }
      />

      <div className="card">
        {/* Search */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search users…"
              className="input pl-10"
            />
          </div>
        </div>

        <Table
          headers={['User', 'Role', 'Department', 'Employee ID', 'Status', 'Joined', 'Actions']}
          loading={isLoading}
        >
          {!isLoading && filtered?.length === 0 ? (
            <tr><td colSpan={7}><EmptyState title="No users found" /></td></tr>
          ) : (
            filtered?.map(u => (
              <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-600 dark:text-primary-400 text-xs font-bold">
                        {u.firstName?.[0]}{u.lastName?.[0]}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{u.fullName}</p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={clsx('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold', roleColor(u.role))}>
                    {roleLabel(u.role)}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                  {u.departmentName || '—'}
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{u.employeeId}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={clsx(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold',
                    u.isActive
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  )}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                  {formatDate(u.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEdit(u)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                      title="Edit"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={() => toggleMutation.mutate(u.id)}
                      className={clsx(
                        'p-1.5 rounded-lg transition-colors',
                        u.isActive
                          ? 'text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20'
                          : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
                      )}
                      title={u.isActive ? 'Deactivate' : 'Activate'}
                    >
                      {u.isActive ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </Table>
        <Pagination page={data?.page ?? 0} totalPages={data?.totalPages ?? 0} onPageChange={setPage} />
      </div>

      <UserModal
        open={modal}
        onClose={() => { setModal(false); setEditUser(null) }}
        editUser={editUser}
        departments={depts}
      />
    </div>
  )
}
