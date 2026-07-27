import { Link } from 'react-router-dom'
import { Home, AlertTriangle } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <div className="text-center animate-slide-up">
        <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <AlertTriangle size={36} className="text-amber-600 dark:text-amber-400" />
        </div>
        <h1 className="text-6xl font-black text-slate-900 dark:text-white mb-2">404</h1>
        <h2 className="text-xl font-bold text-slate-700 dark:text-slate-300 mb-3">Page Not Found</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-xs mx-auto">
          The page you're looking for doesn't exist or you don't have permission to view it.
        </p>
        <Link to="/" className="btn-primary inline-flex">
          <Home size={16} /> Return to Dashboard
        </Link>
      </div>
    </div>
  )
}
