import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function LoginPage() {
  const [email, setEmail] = useState(''); const [pw, setPw] = useState('')
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false)
  const { signIn } = useAuth(); const navigate = useNavigate()

  async function handle(e: React.FormEvent) {
    e.preventDefault(); setError(''); setLoading(true)
    try { await signIn(email, pw); navigate('/dashboard') }
    catch (err: any) { setError(err?.message || 'Invalid credentials') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-lk-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2.5 mb-3">
            <div className="w-10 h-10 rounded-xl bg-lk-green flex items-center justify-center shadow-[0_2px_8px_rgba(16,138,0,0.35)]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4l-3 8 3 8"/><path d="M17 4l3 8-3 8"/></svg>
            </div>
          </div>
          <div className="flex items-baseline justify-center gap-px">
            <span className="text-xl font-extrabold tracking-tight text-lk-text">LK</span>
            <span className="text-xl font-extrabold tracking-tight text-lk-green">offers</span>
          </div>
          <p className="text-sm text-lk-text-4 mt-1">Sign in to your account</p>
        </div>
        <form onSubmit={handle} className="bg-lk-surface rounded-[20px] border border-lk-border p-6 shadow-[0_4px_16px_rgba(15,23,42,0.07)] space-y-4">
          {error && <div className="px-3 py-2 text-sm bg-[#FFF1F2] border border-[rgba(225,29,72,0.2)] text-[#E11D48] rounded-xl">{error}</div>}
          <div>
            <label className="block text-xs font-medium text-lk-text-3 mb-1.5">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoFocus className="w-full px-3 py-2.5 text-sm border border-lk-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[rgba(16,138,0,0.15)] focus:border-lk-green" />
          </div>
          <div>
            <label className="block text-xs font-medium text-lk-text-3 mb-1.5">Password</label>
            <input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="••••••••" className="w-full px-3 py-2.5 text-sm border border-lk-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[rgba(16,138,0,0.15)] focus:border-lk-green" />
          </div>
          <button type="submit" disabled={loading || !email || !pw} className="w-full py-2.5 bg-lk-green text-white text-sm font-medium rounded-xl hover:bg-lk-green-2 disabled:opacity-50 transition-colors shadow-[0_1px_0_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.15)]">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className="text-center text-xs text-lk-text-4 mt-4">Don't have an account? <Link to="/signup" className="text-lk-green hover:underline font-medium">Apply now</Link></p>
      </div>
    </div>
  )
}
