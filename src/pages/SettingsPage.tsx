import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { Save, RefreshCw, Mail } from 'lucide-react'

export default function SettingsPage() {
  const { profile, user } = useAuth()
  const [form, setForm] = useState({
    full_name: '', phone: '', telegram_handle: '',
    bank_name: '', bank_account_number: '', bank_branch: '', mobile_wallet: '',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // Update form when profile loads (fixes the "details not showing" bug)
  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        telegram_handle: profile.telegram_handle || '',
        bank_name: profile.bank_name || '',
        bank_account_number: profile.bank_account_number || '',
        bank_branch: profile.bank_branch || '',
        mobile_wallet: profile.mobile_wallet || '',
      })
    }
  }, [profile])

  async function save() {
    if (!user) return
    setSaving(true)
    await supabase.from('profiles').update(form).eq('id', user.id)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="p-5 sm:p-7 pb-14 lk-page max-w-2xl">
      <div className="mb-5">
        <h1 className="text-[19px] font-bold tracking-tight text-lk-text">Settings</h1>
        <p className="text-[12.5px] text-lk-text-4 mt-0.5">Manage your profile and payment details</p>
      </div>

      {/* Account info */}
      <div className="flex items-center gap-3 p-4 bg-lk-bg border border-lk-border rounded-xl mb-6">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-lk-green to-[#16a603] flex items-center justify-center text-white text-sm font-bold shrink-0">
          {profile?.full_name ? profile.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '?'}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-lk-text truncate">{profile?.full_name || 'User'}</div>
          <div className="text-xs text-lk-text-4 truncate flex items-center gap-1">
            <Mail className="w-3 h-3 shrink-0" />
            {profile?.email || user?.email || '—'}
          </div>
        </div>
        <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border capitalize shrink-0 ${
          profile?.approval_status === 'approved'
            ? 'bg-lk-green-bg text-lk-green border-[rgba(16,138,0,0.2)]'
            : 'bg-[#FFFBEB] text-[#D97706] border-[rgba(217,119,6,0.2)]'
        }`}>
          {profile?.approval_status || 'pending'}
        </span>
      </div>

      <div className="space-y-6">
        <section>
          <h3 className="text-sm font-semibold text-lk-text mb-3">Profile</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { k: 'full_name', l: 'Full Name', ph: 'Your name' },
              { k: 'phone', l: 'Phone', ph: '+94 7XX XXX XXX' },
              { k: 'telegram_handle', l: 'Telegram', ph: '@handle' },
            ].map(f => (
              <div key={f.k}>
                <label className="block text-xs font-medium text-lk-text-3 mb-1">{f.l}</label>
                <input
                  value={(form as any)[f.k]}
                  onChange={e => setForm({ ...form, [f.k]: e.target.value })}
                  placeholder={f.ph}
                  className="w-full px-3 py-2 text-sm border border-lk-border rounded-lg focus:outline-none focus:ring-2 focus:ring-[rgba(16,138,0,0.15)] focus:border-lk-green"
                />
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-lk-text mb-3">Payment Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { k: 'bank_name', l: 'Bank Name', ph: 'e.g. Commercial Bank' },
              { k: 'bank_account_number', l: 'Account Number', ph: 'XXXX XXXX XXXX' },
              { k: 'bank_branch', l: 'Branch', ph: 'Branch name' },
              { k: 'mobile_wallet', l: 'Mobile Wallet', ph: 'eZ Cash / Dialog Pay number' },
            ].map(f => (
              <div key={f.k}>
                <label className="block text-xs font-medium text-lk-text-3 mb-1">{f.l}</label>
                <input
                  value={(form as any)[f.k]}
                  onChange={e => setForm({ ...form, [f.k]: e.target.value })}
                  placeholder={f.ph}
                  className="w-full px-3 py-2 text-sm border border-lk-border rounded-lg focus:outline-none focus:ring-2 focus:ring-[rgba(16,138,0,0.15)] focus:border-lk-green"
                />
              </div>
            ))}
          </div>
        </section>

        <button onClick={save} disabled={saving} className="flex items-center gap-1.5 px-4 h-9 rounded-lg bg-lk-green text-white text-sm font-medium hover:bg-lk-green-2 disabled:opacity-50 transition-colors">
          {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : saved ? <span>&#10003; Saved</span> : <><Save className="w-4 h-4" />Save Changes</>}
        </button>
      </div>
    </div>
  )
}
