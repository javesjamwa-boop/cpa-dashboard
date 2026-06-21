import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { lkr, fullDate } from '@/lib/utils'
import { Wallet, Plus, X } from 'lucide-react'

export default function PayoutsPage() {
  const { profile, balance, refreshBalance } = useAuth()
  const [payouts, setPayouts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showReq, setShowReq] = useState(false)
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<'bank_transfer' | 'mobile_wallet'>('bank_transfer')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (profile) load()
    else { const t = setTimeout(() => setLoading(false), 1500); return () => clearTimeout(t) }
  }, [profile])

  async function load() { const { data } = await supabase.from('payouts').select('*').eq('affiliate_id', profile!.id).order('created_at', { ascending: false }); setPayouts(data || []); setLoading(false) }

  async function requestPayout() {
    if (!profile || !balance) return
    const amt = parseFloat(amount)
    if (isNaN(amt) || amt < 500 || amt > balance.available_balance) return
    setSubmitting(true)
    await supabase.from('payouts').insert({ affiliate_id: profile.id, amount: amt, method, payment_details: method === 'bank_transfer' ? { bank: profile.bank_name, account: profile.bank_account_number, branch: profile.bank_branch } : { wallet: profile.mobile_wallet } })
    await refreshBalance(); setShowReq(false); setAmount(''); load(); setSubmitting(false)
  }

  const sc: Record<string, string> = { requested: 'bg-[#FFFBEB] text-[#D97706] border-[rgba(217,119,6,0.2)]', processing: 'bg-[#EFF6FF] text-[#2563EB] border-[rgba(37,99,235,0.2)]', completed: 'bg-lk-green-bg text-lk-green border-[rgba(16,138,0,0.2)]', rejected: 'bg-[#FFF1F2] text-[#E11D48] border-[rgba(225,29,72,0.2)]' }
  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-6 h-6 border-2 border-lk-green border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="p-5 sm:p-7 pb-14 lk-page">
      <div className="flex items-center justify-between mb-5">
        <div><h1 className="text-[19px] font-bold tracking-tight text-lk-text">Payouts</h1><p className="text-[12.5px] text-lk-text-4 mt-0.5">Request withdrawals and track status</p></div>
        <button onClick={() => setShowReq(true)} className="flex items-center justify-center gap-1.5 px-3.5 h-8 rounded-lg bg-lk-green text-white text-[12.5px] font-medium hover:bg-lk-green-2 transition-colors whitespace-nowrap"><Plus className="w-3.5 h-3.5 shrink-0" /><span className="hidden sm:inline">Request Payout</span><span className="sm:hidden">Withdraw</span></button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        {[{ l: 'Available', v: lkr(balance?.available_balance || 0), c: 'text-lk-green' }, { l: 'Pending', v: lkr(balance?.pending_balance || 0), c: 'text-lk-amber' }, { l: 'Withdrawn', v: lkr(balance?.total_withdrawn || 0), c: 'text-lk-text' }].map((c, i) => (
          <div key={i} className="bg-lk-surface border border-lk-border rounded-[16px] sm:rounded-[20px] p-4 sm:p-5 shadow-sm"><div className="text-[12px] text-lk-text-4 font-medium">{c.l}</div><div className={`font-mono text-[18px] sm:text-[22px] font-bold ${c.c} mt-1`}>{c.v}</div></div>
        ))}
      </div>
      {payouts.length === 0 ? (
        <div className="text-center py-16"><Wallet className="w-8 h-8 text-lk-text-4 mx-auto mb-3" /><p className="text-sm text-lk-text-4">No payouts yet</p></div>
      ) : (
        <div className="space-y-3">
          {payouts.map(p => (
            <div key={p.id} className="bg-lk-surface border border-lk-border rounded-[16px] p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="font-mono text-[16px] font-bold text-lk-text">{lkr(p.amount)}</div>
                <span className={`shrink-0 inline-flex px-2 py-0.5 rounded-full text-[11.5px] font-medium border capitalize ${sc[p.status]}`}>{p.status}</span>
              </div>
              <div className="flex items-center justify-between text-[12px] text-lk-text-4">
                <span className="capitalize">{p.method.replace('_', ' ')}</span>
                <span>{fullDate(p.created_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
      {showReq && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4" onClick={() => setShowReq(false)}>
          <div className="bg-lk-surface rounded-[20px] w-full max-w-sm shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-lk-border"><h3 className="text-base font-semibold text-lk-text">Request Payout</h3><button onClick={() => setShowReq(false)} className="text-lk-text-4 hover:text-lk-text"><X className="w-5 h-5" /></button></div>
            <div className="p-5 space-y-4">
              <div><label className="block text-xs font-medium text-lk-text-3 mb-1">Amount (LKR)</label><input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Min 500" className="w-full px-3 py-2 text-sm border border-lk-border rounded-lg focus:outline-none focus:ring-2 focus:ring-[rgba(16,138,0,0.15)]" /><p className="text-[11px] text-lk-text-4 mt-1">Available: {lkr(balance?.available_balance || 0)}</p></div>
              <div><label className="block text-xs font-medium text-lk-text-3 mb-1">Method</label><select value={method} onChange={e => setMethod(e.target.value as any)} className="w-full px-3 py-2 text-sm border border-lk-border rounded-lg focus:outline-none focus:ring-2 focus:ring-[rgba(16,138,0,0.15)]"><option value="bank_transfer">Bank Transfer</option><option value="mobile_wallet">Mobile Wallet</option></select></div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowReq(false)} className="flex-1 h-9 rounded-lg border border-lk-border text-sm font-medium text-lk-text-2 hover:bg-lk-bg">Cancel</button>
                <button onClick={requestPayout} disabled={submitting || !amount || parseFloat(amount) < 500} className="flex-1 h-9 rounded-lg bg-lk-green text-white text-sm font-medium hover:bg-lk-green-2 disabled:opacity-50">{submitting ? 'Submitting...' : 'Request'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
