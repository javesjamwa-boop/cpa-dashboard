import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { lkr, num } from '@/lib/utils'
import { MousePointerClick, ArrowRightLeft, DollarSign, Wallet } from 'lucide-react'

export default function DashboardPage() {
  const { profile, balance } = useAuth()
  const [stats, setStats] = useState({ clicks: 0, conversions: 0 })
  const [topOffers, setTopOffers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (profile) loadData()
    else {
      // Don't spin forever — show empty state after a moment
      const t = setTimeout(() => setLoading(false), 1500)
      return () => clearTimeout(t)
    }
  }, [profile])

  async function loadData() {
    try {
      const [{ count: clicks }, { count: conversions }, { data: links }] = await Promise.all([
        supabase.from('clicks').select('*', { count: 'exact', head: true }).eq('affiliate_id', profile!.id),
        supabase.from('conversions').select('*', { count: 'exact', head: true }).eq('affiliate_id', profile!.id).eq('status', 'approved'),
        supabase.from('tracking_links').select('*, offers:offer_id(name)').eq('affiliate_id', profile!.id).order('total_earnings', { ascending: false }).limit(5),
      ])
      setStats({ clicks: clicks || 0, conversions: conversions || 0 })
      setTopOffers((links || []).map((l: any) => ({
        name: l.offers?.name || 'Unknown', earnings: l.total_earnings,
        clicks: l.total_clicks, conversions: l.total_conversions
      })))
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const kpis = [
    { label: 'Available Balance', value: lkr(balance?.available_balance || 0), icon: <DollarSign className="w-4 h-4" /> },
    { label: 'Total Clicks', value: num(stats.clicks), icon: <MousePointerClick className="w-4 h-4" /> },
    { label: 'Conversions', value: num(stats.conversions), icon: <ArrowRightLeft className="w-4 h-4" /> },
    { label: 'Pending', value: lkr(balance?.pending_balance || 0), icon: <Wallet className="w-4 h-4" /> },
  ]
  const colors = ['#108A00', '#2563EB', '#D97706', '#E11D48', '#7C3AED']

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-6 h-6 border-2 border-lk-green border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="p-5 sm:p-7 pb-14 lk-page">
      <div className="mb-5">
        <h1 className="text-[19px] font-bold tracking-tight text-lk-text">Dashboard</h1>
        <p className="text-[12.5px] text-lk-text-4 mt-0.5">Your affiliate performance at a glance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 mb-5">
        {kpis.map((k, i) => (
          <div key={i} className="bg-lk-surface border border-lk-border rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 shadow-[0_4px_16px_rgba(15,23,42,0.07)] flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-[12.5px] font-medium text-lk-text-3 leading-tight">{k.label}</span>
              <span className="hidden sm:flex w-[34px] h-[34px] items-center justify-center rounded-[10px] bg-lk-green-bg text-lk-green">{k.icon}</span>
            </div>
            <div className="text-[18px] sm:text-[28px] font-bold tracking-tight text-lk-text leading-none break-all">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-3.5">
        <div className="bg-lk-surface border border-lk-border rounded-[20px] shadow-[0_4px_16px_rgba(15,23,42,0.07)] overflow-hidden">
          <div className="p-5 pb-3">
            <div className="text-[14.5px] font-bold text-lk-text tracking-tight">Earnings</div>
            <div className="text-xs text-lk-text-4 mt-0.5">Daily approved commissions</div>
          </div>
          <div className="px-3 pb-4 h-[180px] sm:h-[220px] flex items-center justify-center text-sm text-lk-text-4">
            Earnings chart will appear as you drive conversions
          </div>
        </div>

        <div className="bg-lk-surface border border-lk-border rounded-[20px] shadow-[0_4px_16px_rgba(15,23,42,0.07)] p-5">
          <div className="mb-4">
            <div className="text-[14.5px] font-bold text-lk-text tracking-tight">Top offers</div>
            <div className="text-xs text-lk-text-4 mt-0.5">By approved commissions</div>
          </div>
          <div className="flex flex-col gap-3.5">
            {topOffers.length > 0 ? topOffers.map((o, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-[34px] h-[34px] flex-none rounded-[10px] flex items-center justify-center text-white font-bold text-[13px]" style={{ background: colors[i % 5] }}>{o.name.charAt(0)}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-lk-text truncate">{o.name}</div>
                  <div className="text-[11.5px] text-lk-text-4">{o.clicks} clicks · {o.conversions} conv.</div>
                </div>
                <div className="font-mono text-[12px] sm:text-[13px] font-bold text-lk-text">{lkr(o.earnings)}</div>
              </div>
            )) : (
              <div className="text-center py-8 text-sm text-lk-text-4">Start promoting offers to see your top performers</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
