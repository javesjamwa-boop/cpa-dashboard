import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { lkr, fullDate } from '@/lib/utils'
import { ArrowRightLeft, AlertTriangle } from 'lucide-react'

export default function ConversionsPage() {
  const { profile } = useAuth()
  const [convs, setConvs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (profile) load()
    else { const t = setTimeout(() => setLoading(false), 1500); return () => clearTimeout(t) }
  }, [profile, filter])

  async function load() {
    let q = supabase.from('conversions').select('*, offer:offer_id(name)').eq('affiliate_id', profile!.id).order('created_at', { ascending: false }).limit(100)
    if (filter !== 'all') q = q.eq('status', filter)
    const { data } = await q; setConvs(data || []); setLoading(false)
  }

  const sc: Record<string, string> = { pending: 'bg-[#FFFBEB] text-[#D97706] border-[rgba(217,119,6,0.2)]', approved: 'bg-lk-green-bg text-lk-green border-[rgba(16,138,0,0.2)]', rejected: 'bg-[#FFF1F2] text-[#E11D48] border-[rgba(225,29,72,0.2)]' }
  const tabs = [{ v: 'all', l: 'All' }, { v: 'pending', l: 'Pending' }, { v: 'approved', l: 'Approved' }, { v: 'rejected', l: 'Rejected' }]

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-6 h-6 border-2 border-lk-green border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="p-5 sm:p-7 pb-14 lk-page">
      <div className="mb-5"><h1 className="text-[19px] font-bold tracking-tight text-lk-text">Conversions</h1><p className="text-[12.5px] text-lk-text-4 mt-0.5">Your conversion history</p></div>
      <div className="flex items-center gap-1 p-[3px] bg-[#F1F5F9] rounded-xl w-fit mb-5 border border-lk-border overflow-x-auto">
        {tabs.map(t => (<button key={t.v} onClick={() => setFilter(t.v)} className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${filter === t.v ? 'bg-lk-surface text-lk-text shadow-sm' : 'text-lk-text-4'}`}>{t.l}</button>))}
      </div>
      {convs.length === 0 ? (
        <div className="text-center py-16"><ArrowRightLeft className="w-8 h-8 text-lk-text-4 mx-auto mb-3" /><p className="text-sm text-lk-text-4">No conversions found</p></div>
      ) : (
        <div className="space-y-3">
          {convs.map(c => (
            <div key={c.id} className={`bg-lk-surface border border-lk-border rounded-[16px] p-4 shadow-sm ${c.is_flagged ? 'border-[rgba(225,29,72,0.3)]' : ''}`}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="text-[14px] font-semibold text-lk-text truncate">{(c.offer as any)?.name || '—'}</div>
                <span className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11.5px] font-medium border capitalize ${sc[c.status] || ''}`}>{c.is_flagged && <AlertTriangle className="w-3 h-3" />}{c.status}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-lk-text-4">{fullDate(c.created_at)}</span>
                <span className="font-mono text-[14px] font-bold text-lk-text">{lkr(c.affiliate_earning)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
