import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { BarChart3, Mail, Lock, ArrowRight, Sun, Moon } from 'lucide-react'
import { authAPI } from '../../api/services'
import { useAuth } from '../../store/AuthContext'
import { Spinner } from '../../components/common'
import { useState, useEffect } from 'react'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [dark, setDark] = useState(() => localStorage.getItem('theme') !== 'light')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const res = await authAPI.login(data)
      login(res.data.data)
      toast.success('Welcome back!')
      navigate('/', { replace: true })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 transition-colors duration-300 ${dark
      ? 'bg-gradient-to-br from-slate-900 via-primary-950 to-slate-900'
      : 'bg-gradient-to-br from-slate-100 via-blue-50 to-slate-200'
      }`}>

      {/* Fixed top-right dark/light toggle */}
      <button
        onClick={() => setDark(v => !v)}
        title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg transition-all duration-200 ${dark
          ? 'bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20'
          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:shadow-md'
          }`}
      >
        {dark
          ? <><Sun size={16} className="text-amber-400" /> Light</>
          : <><Moon size={16} className="text-primary-600" /> Dark</>
        }
      </button>

      <div className="w-full max-w-md animate-slide-up">

        {/* Logo */}
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-600/30">
            <BarChart3 size={24} className="text-white" />
          </div>
          <div>
            <h1 className={`text-xl font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>EFWS</h1>
            <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              Enterprise Financial Workflow
            </p>
          </div>
        </div>

        {/* Card */}
        <div className={`rounded-3xl p-8 transition-all duration-300 ${dark
          ? 'bg-white/5 backdrop-blur-xl border border-white/10'
          : 'bg-white shadow-xl border border-slate-200'
          }`}>
          <h2 className={`text-2xl font-bold mb-1 ${dark ? 'text-white' : 'text-slate-900'}`}>
            Sign in
          </h2>
          <p className={`text-sm mb-8 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            Access your financial dashboard
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            {/* Email */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                Email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@company.com"
                  autoComplete="email"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${dark
                    ? 'bg-white/10 border border-white/20 text-white placeholder-slate-500'
                    : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400'
                    }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className={`block text-sm font-medium ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-primary-500 hover:text-primary-400 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  {...register('password')}
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${dark
                    ? 'bg-white/10 border border-white/20 text-white placeholder-slate-500'
                    : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400'
                    }`}
                />
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-red-400">{errors.password.message}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-primary-600/30 disabled:opacity-60 mt-2"
            >
              {loading
                ? <Spinner size={18} className="text-white" />
                : <> Sign In <ArrowRight size={16} /> </>
              }
            </button>
          </form>

          <p className={`text-center text-sm mt-6 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-primary-500 hover:text-primary-400 font-medium transition-colors"
            >
              Create one
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className={`text-center text-xs mt-6 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
          2026 EFWS · Enterprise Financial Workflow System
        </p>
      </div>
    </div>
  )
}
