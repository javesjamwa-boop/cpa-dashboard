import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { Mail, CheckCircle } from 'lucide-react'

export default function SignupPage() {
  const [form, setForm] = useState({ email: '', password: '', full_name: '', promotion_methods: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const { signUp } = useAuth()

  async function handle(e: React.FormEvent) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      await signUp(form.email, form.password, {
        full_name: form.full_name,
        role: 'affiliate',
        promotion_methods: form.promotion_methods,
      })
      setSuccess(true)
    } catch (err: any) { setError(err?.message || 'Signup failed') }
    finally { setLoading(false) }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-lk-bg flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="bg-lk-surface rounded-[20px] border border-lk-border p-8 shadow-[0_4px_16px_rgba(15,23,42,0.07)] text-center">
            <div className="w-14 h-14 rounded-full bg-lk-green-bg border-2 border-[rgba(16,138,0,0.2)] flex items-center justify-center mx-auto mb-4">
              <Mail className="w-7 h-7 text-lk-green" />
            </div>
            <h2 className="text-lg font-bold text-lk-text mb-2">Check your email</h2>
            <p className="text-sm text-lk-text-3 mb-1">We sent a confirmation link to:</p>
            <p className="text-sm font-semibold text-lk-text mb-4">{form.email}</p>
            <div className="bg-lk-green-bg border border-[rgba(16,138,0,0.15)] rounded-xl p-4 mb-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 text-lk-green mt-0.5 shrink-0" />
                <div className="text-left">
                  <p className="text-[13px] text-lk-text font-medium">Account created!</p>
                  <p className="text-[12px] text-lk-text-3 mt-1">Click the confirmation link in your email to activate your account, then sign in.</p>
                </div>
              </div>
            </div>
            <p className="text-xs text-lk-text-4 mb-4">Didn't get it? Check your spam folder.</p>
            <Link to="/login" className="inline-flex items-center justify-center w-full py-2.5 bg-lk-green text-white text-sm font-medium rounded-xl hover:bg-lk-green-2 transition-colors">Go to Sign In</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-lk-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2.5 mb-3">
            <div className="w-10 h-10 rounded-xl bg-lk-green flex items-center justify-center shadow-[0_2px_8px_rgba(16,138,0,0.35)]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4l-3 8 3 8"/><path d="M17 4l3 8-3 8"/></svg>
            </div>
          </div>
          <div className="flex items-baseline justify-center gap-px mb-1">
            <span className="text-xl font-extrabold tracking-tight text-lk-text">LK</span>
            <span className="text-xl font-extrabold tracking-tight text-lk-green">offers</span>
          </div>
          <p className="text-sm text-lk-text-4">Apply to become an affiliate</p>
        </div>
        <form onSubmit={handle} className="bg-lk-surface rounded-[20px] border border-lk-border p-6 shadow-[0_4px_16px_rgba(15,23,42,0.07)] space-y-4">
          {error && <div className="px-3 py-2 text-sm bg-[#FFF1F2] border border-[rgba(225,29,72,0.2)] text-[#E11D48] rounded-xl">{error}</div>}
          <div><label className="block text-xs font-medium text-lk-text-3 mb-1">Full Name</label><input value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} placeholder="Your full name" className="w-full px-3 py-2.5 text-sm border border-lk-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[rgba(16,138,0,0.15)] focus:border-lk-green" /></div>
          <div><label className="block text-xs font-medium text-lk-text-3 mb-1">Email</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="you@example.com" className="w-full px-3 py-2.5 text-sm border border-lk-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[rgba(16,138,0,0.15)] focus:border-lk-green" /></div>
          <div><label className="block text-xs font-medium text-lk-text-3 mb-1">Password</label><input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Min 6 characters" className="w-full px-3 py-2.5 text-sm border border-lk-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[rgba(16,138,0,0.15)] focus:border-lk-green" /></div>
          <div><label className="block text-xs font-medium text-lk-text-3 mb-1">How will you promote offers?</label><textarea value={form.promotion_methods} onChange={e => setForm({...form, promotion_methods: e.target.value})} rows={2} placeholder="Social media, blog, Telegram groups..." className="w-full px-3 py-2.5 text-sm border border-lk-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[rgba(16,138,0,0.15)] focus:border-lk-green resize-none" /></div>
          <button type="submit" disabled={loading || !form.email || !form.password || !form.full_name} className="w-full py-2.5 bg-lk-green text-white text-sm font-medium rounded-xl hover:bg-lk-green-2 disabled:opacity-50 transition-colors shadow-[0_1px_0_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.15)]">{loading ? 'Creating account...' : 'Apply Now'}</button>
          <p className="text-[11px] text-lk-text-4 text-center">You will receive a confirmation email. Applications require admin approval.</p>
        </form>
        <p className="text-center text-xs text-lk-text-4 mt-4">Already have an account? <Link to="/login" className="text-lk-green hover:underline font-medium">Sign in</Link></p>
      </div>
    </div>
  )
}
