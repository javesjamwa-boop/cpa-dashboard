import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase, TRACKING_BASE } from '@/lib/supabase'
import { lkr, num } from '@/lib/utils'
import { Link2, Copy, Check } from 'lucide-react'

export default function LinksPage() {
  const { profile } = useAuth()
  const [links, setLinks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    if (profile) loadLinks()
    else { const t = setTimeout(() => setLoading(false), 1500); return () => clearTimeout(t) }
  }, [profile])

  async function loadLinks() {
    const { data } = await supabase.from('tracking_links').select('*, offers:offer_id(name, affiliate_payout, conversion_type, status)').eq('affiliate_id', profile!.id).order('created_at', { ascending: false })
    setLinks(data || []); setLoading(false)
  }

  function copy(code: string) { navigator.clipboard.writeText(TRACKING_BASE + '/' + code); setCopied(code); setTimeout(() => setCopied(null), 2000) }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-6 h-6 border-2 border-lk-green border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="p-5 sm:p-7 pb-14 lk-page">
      <div className="mb-5"><h1 className="text-[19px] font-bold tracking-tight text-lk-text">My Links</h1><p className="text-[12.5px] text-lk-text-4 mt-0.5">Your tracking links and performance</p></div>
      {links.length === 0 ? (
        <div className="text-center py-16"><Link2 className="w-8 h-8 text-lk-text-4 mx-auto mb-3" /><p className="text-sm font-semibold text-lk-text">No links yet</p><p className="text-sm text-lk-text-4 mt-1">Go to the Marketplace to generate tracking links</p></div>
      ) : (
        <div className="space-y-3">
          {links.map(l => (
            <div key={l.id} className="bg-lk-surface border border-lk-border rounded-[16px] p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="text-[14px] font-semibold text-lk-text truncate">{(l.offers as any)?.name || '—'}</div>
                <button onClick={() => copy(l.short_code)} className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg border border-lk-border bg-lk-surface text-lk-text-3 hover:text-lk-text">
                  {copied === l.short_code ? <Check className="w-3.5 h-3.5 text-lk-green" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <code className="block font-mono text-[11px] text-lk-text-4 bg-lk-bg px-2 py-1.5 rounded-lg mb-3 break-all">{TRACKING_BASE}/{l.short_code}</code>
              <div className="flex items-center gap-4 text-[12px]">
                <span className="text-lk-text-3"><span className="font-mono font-bold text-lk-text">{num(l.total_clicks)}</span> clicks</span>
                <span className="text-lk-text-3"><span className="font-mono font-bold text-lk-text">{num(l.total_conversions)}</span> conv.</span>
                <span className="ml-auto font-mono font-bold text-lk-green text-[13px]">{lkr(l.total_earnings)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
