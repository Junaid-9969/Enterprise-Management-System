import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { usersAPI } from '../api/services'
import { useAuth } from '../store/AuthContext'
import { PageHeader, FormField, Spinner } from '../components/common'
import { roleLabel, roleColor, formatDateTime, clsx } from '../utils/helpers'
import { User, Mail, Phone, Building2, Shield, Calendar } from 'lucide-react'

const schema = z.object({
  firstName: z.string().min(2),
  lastName:  z.string().min(2),
  email:     z.string().email(),
  phone:     z.string().optional(),
  password:  z.string().optional().or(z.literal('')),
  role:      z.string(),
})

export default function ProfilePage() {
  const { user, updateUser } = useAuth()

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName:  user?.lastName  ?? '',
      email:     user?.email     ?? '',
      phone:     user?.phone     ?? '',
      password:  '',
      role:      user?.role      ?? '',
    },
  })

  const mutation = useMutation({
    mutationFn: (data) => usersAPI.updateProfile(data),
    onSuccess: (res) => {
      updateUser(res.data.data)
      toast.success('Profile updated successfully')
    },
    onError: err => toast.error(err.response?.data?.message || 'Update failed'),
  })

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <PageHeader title="Profile Settings" subtitle="Manage your personal information" />

      <div className="space-y-6">
        {/* Profile Card */}
        <div className="card p-6">
          <div className="flex items-center gap-5 mb-6">
            <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-600/20">
              <span className="text-white text-xl font-bold">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user?.fullName}</h2>
              <span className={clsx('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold mt-1', roleColor(user?.role))}>
                {roleLabel(user?.role)}
              </span>
            </div>
          </div>

          {/* Meta info */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl mb-6">
            {[
              { icon: User,     label: 'Employee ID',  value: user?.employeeId },
              { icon: Building2,label: 'Department',   value: user?.departmentName || '—' },
              { icon: Mail,     label: 'Email',        value: user?.email },
              { icon: Calendar, label: 'Last Login',   value: formatDateTime(user?.lastLoginAt) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon size={15} className="text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">{label}</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Edit form */}
          <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField label="First Name" error={errors.firstName?.message} required>
                <input {...register('firstName')} className="input" />
              </FormField>
              <FormField label="Last Name" error={errors.lastName?.message} required>
                <input {...register('lastName')} className="input" />
              </FormField>
            </div>

            <FormField label="Email" error={errors.email?.message} required>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input {...register('email')} type="email" className="input pl-9" />
              </div>
            </FormField>

            <FormField label="Phone" error={errors.phone?.message}>
              <div className="relative">
                <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input {...register('phone')} className="input pl-9" placeholder="+1 (555) 000-0000" />
              </div>
            </FormField>

            <FormField label="New Password (leave blank to keep current)" error={errors.password?.message}>
              <input {...register('password')} type="password" className="input" placeholder="Min 8 characters" />
            </FormField>

            {/* Role is read-only but needed for the API */}
            <input type="hidden" {...register('role')} />

            <div className="flex justify-end pt-2">
              <button type="submit" disabled={mutation.isPending} className="btn-primary">
                {mutation.isPending ? <Spinner size={16} className="text-white" /> : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* Security info */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Shield size={18} className="text-primary-600" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Account Security</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600 dark:text-slate-400">Email verified</p>
              <span className={clsx('text-xs font-semibold px-2.5 py-0.5 rounded-full',
                user?.isEmailVerified
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
              )}>
                {user?.isEmailVerified ? 'Verified' : 'Unverified'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600 dark:text-slate-400">Account status</p>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
