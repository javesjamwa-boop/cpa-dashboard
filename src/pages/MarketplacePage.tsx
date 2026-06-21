import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase, TRACKING_BASE } from '@/lib/supabase'
import { lkr } from '@/lib/utils'
import { Search, Copy, Check, Tag } from 'lucide-react'

export default function MarketplacePage() {
  const { profile } = useAuth()
  const [offers, setOffers] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState<string | null>(null)
  const [generating, setGenerating] = useState<string | null>(null)

  useEffect(() => { loadOffers() }, [])
  async function loadOffers() {
    const { data } = await supabase.from('offers').select('*').eq('status', 'active').order('created_at', { ascending: false })
    setOffers(data || []); setLoading(false)
  }

  async function getLink(offerId: string) {
    if (!profile) return
    setGenerating(offerId)
    const { data: existing } = await supabase.from('tracking_links').select('short_code').eq('affiliate_id', profile.id).eq('offer_id', offerId).single()
    if (existing) { copyLink(existing.short_code); setGenerating(null); return }
    const { data: newLink } = await supabase.from('tracking_links').insert({ affiliate_id: profile.id, offer_id: offerId, short_code: '' }).select('short_code').single()
    if (newLink) copyLink(newLink.short_code)
    setGenerating(null)
  }

  function copyLink(code: string) {
    navigator.clipboard.writeText(TRACKING_BASE + '/' + code)
    setCopied(code); setTimeout(() => setCopied(null), 2000)
  }

  const filtered = offers.filter(o => !search || o.name.toLowerCase().includes(search.toLowerCase()) || o.category?.toLowerCase().includes(search.toLowerCase()))
  const oc = ['#108A00', '#2563EB', '#D97706', '#E11D48', '#7C3AED', '#0891B2', '#4F46E5']

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-6 h-6 border-2 border-lk-green border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="p-5 sm:p-7 pb-14 lk-page">
      <div className="mb-5"><h1 className="text-[19px] font-bold tracking-tight text-lk-text">Marketplace</h1><p className="text-[12.5px] text-lk-text-4 mt-0.5">Browse available offers and get your tracking links</p></div>
      <div className="relative mb-5">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-lk-text-4" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search offers by name or category..." className="w-full pl-10 pr-4 py-2.5 text-sm border border-lk-border rounded-xl bg-lk-surface focus:outline-none focus:ring-2 focus:ring-[rgba(16,138,0,0.15)] focus:border-lk-green" />
      </div>
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-sm text-lk-text-4">{search ? 'No offers match your search' : 'No active offers available yet'}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filtered.map((offer, i) => (
            <div key={offer.id} className="bg-lk-surface border border-lk-border rounded-[20px] p-5 shadow-[0_4px_16px_rgba(15,23,42,0.07)] hover:border-[rgba(16,138,0,0.35)] hover:shadow-[0_8px_32px_rgba(16,138,0,0.08)] hover:-translate-y-0.5 transition-all flex flex-col gap-3.5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0" style={{ background: oc[i % 7] }}>{offer.name.charAt(0)}</div>
                <div className="min-w-0 flex-1"><div className="text-[14px] font-semibold text-lk-text truncate">{offer.name}</div><div className="text-[12px] text-lk-text-4 mt-0.5">{offer.short_description || offer.description || 'No description'}</div></div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {offer.category && <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[11.5px] font-medium bg-[#F8FAFC] text-lk-text-3 border border-lk-border"><Tag className="w-3 h-3" />{offer.category}</span>}
                <span className="px-2 py-0.5 rounded-full text-[11.5px] font-medium bg-lk-green-bg text-lk-green border border-[rgba(16,138,0,0.2)] capitalize">{offer.conversion_type.replace('_', ' ')}</span>
                {offer.is_internal && <span className="px-2 py-0.5 rounded-full text-[11.5px] font-medium bg-[#EFF6FF] text-[#2563EB] border border-[rgba(37,99,235,0.2)]">Internal</span>}
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-lk-border">
                <div><div className="text-[11px] text-lk-text-4">You earn</div><div className="font-mono text-[16px] font-bold text-lk-green">{lkr(offer.affiliate_payout)}</div><div className="text-[10px] text-lk-text-4">per {offer.conversion_type.replace('_', ' ')}</div></div>
                <button onClick={() => getLink(offer.id)} disabled={generating === offer.id || profile?.approval_status !== 'approved'} className="flex items-center gap-1.5 px-3.5 h-8 rounded-lg bg-lk-green text-white text-[12.5px] font-medium hover:bg-lk-green-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-[0_1px_0_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.15)]">
                  {copied ? <><Check className="w-3.5 h-3.5" />Copied!</> : generating === offer.id ? 'Generating...' : <><Copy className="w-3.5 h-3.5" />Get Link</>}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
