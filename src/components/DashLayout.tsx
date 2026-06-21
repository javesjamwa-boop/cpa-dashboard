import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useState, useEffect, useRef } from 'react'
import { cn, lkr } from '@/lib/utils'
import { supabase } from '@/lib/supabase'
import {
  LayoutDashboard, Store, Link2, ArrowRightLeft, Wallet,
  Search, Settings, HelpCircle, LogOut, Bell, Menu
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/marketplace', icon: Store, label: 'Marketplace' },
  { to: '/links', icon: Link2, label: 'My Links' },
  { to: '/conversions', icon: ArrowRightLeft, label: 'Conversions' },
  { to: '/payouts', icon: Wallet, label: 'Payouts' },
]

export default function DashLayout() {
  const { profile, balance, signOut } = useAuth()
  const navigate = useNavigate()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [notifsOpen, setNotifsOpen] = useState(false)

  const searchRef = useRef<HTMLInputElement>(null)
  const notifsRef = useRef<HTMLDivElement>(null)

  const isPending = profile?.approval_status === 'pending'
  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  // Keyboard shortcut Ctrl+K
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setSearchOpen(true) }
      if (e.key === 'Escape') { setSearchOpen(false); setNotifsOpen(false) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Auto-focus search
  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 80)
  }, [searchOpen])

  // Close notifs on outside click
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (notifsRef.current && !notifsRef.current.contains(e.target as Node)) setNotifsOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  // Close mobile sidebar on route change
  useEffect(() => { setMobileOpen(false) }, [])

  // Live search
  async function handleSearch(q: string) {
    setSearchQuery(q)
    if (q.length < 2) { setSearchResults([]); return }
    const { data } = await supabase
      .from('offers')
      .select('id, name, category, affiliate_payout, conversion_type')
      .eq('status', 'active')
      .ilike('name', `%${q}%`)
      .limit(5)
    setSearchResults(data || [])
  }

  const quickPages = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Marketplace', path: '/marketplace' },
    { label: 'My Links', path: '/links' },
    { label: 'Conversions', path: '/conversions' },
    { label: 'Payouts', path: '/payouts' },
    { label: 'Settings', path: '/settings' },
  ]

  return (
    <div className="flex h-[100dvh] lg:p-4 lg:gap-4 bg-lk-bg overflow-hidden">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/30 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* ═══ SIDEBAR ═══ */}
      <aside className={cn(
        'fixed lg:static inset-y-3 lg:inset-y-auto left-3 lg:left-auto z-50 w-[260px] lg:w-[244px] flex flex-col bg-lk-surface border border-lk-border rounded-[20px] shadow-[0_8px_32px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.08)] overflow-hidden transition-transform duration-200 lg:translate-x-0',
        mobileOpen ? 'translate-x-0' : '-translate-x-[280px] lg:translate-x-0'
      )}>
        {/* Brand */}
        <div className="p-5 pb-4 border-b border-lk-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[10px] bg-lk-green flex items-center justify-center shadow-[0_2px_8px_rgba(16,138,0,0.35)]">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 4l-3 8 3 8" /><path d="M17 4l3 8-3 8" />
              </svg>
            </div>
            <div>
              <div className="flex items-baseline gap-px leading-tight">
                <span className="text-[15px] font-extrabold tracking-tight text-lk-text">LK</span>
                <span className="text-[15px] font-extrabold tracking-tight text-lk-green">offers</span>
              </div>
              <div className="text-[10px] text-lk-text-4 tracking-widest font-medium uppercase">Pay-per-action</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2.5 flex flex-col gap-0.5 overflow-y-auto">
          <div className="text-[10px] font-bold tracking-[0.07em] text-lk-text-4 uppercase px-2.5 py-2 pt-2">
            Affiliate
          </div>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => cn(
                'flex items-center gap-2.5 px-3 py-[9px] rounded-xl text-[13.5px] font-medium transition-colors w-full',
                isActive
                  ? 'bg-lk-green-bg text-lk-green'
                  : 'text-lk-text-3 hover:bg-[rgba(15,23,42,0.04)] hover:text-lk-text'
              )}
            >
              <item.icon className="w-[17px] h-[17px] shrink-0" />
              <span className="flex-1">{item.label}</span>
            </NavLink>
          ))}

          <div className="text-[10px] font-bold tracking-[0.07em] text-lk-text-4 uppercase px-2.5 py-2 pt-4">
            Platform
          </div>
          <button
            type="button"
            onClick={() => { setSearchOpen(true); setMobileOpen(false) }}
            className="flex items-center gap-2.5 px-3 py-[9px] rounded-xl text-[13.5px] font-medium text-lk-text-3 hover:bg-[rgba(15,23,42,0.04)] hover:text-lk-text transition-colors w-full text-left"
          >
            <Search className="w-[17px] h-[17px]" />
            <span className="flex-1">Search</span>
          </button>
          <NavLink
            to="/settings"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => cn(
              'flex items-center gap-2.5 px-3 py-[9px] rounded-xl text-[13.5px] font-medium transition-colors w-full',
              isActive ? 'bg-lk-green-bg text-lk-green' : 'text-lk-text-3 hover:bg-[rgba(15,23,42,0.04)] hover:text-lk-text'
            )}
          >
            <Settings className="w-[17px] h-[17px]" />
            <span className="flex-1">Settings</span>
          </NavLink>
          <button className="flex items-center gap-2.5 px-3 py-[9px] rounded-xl text-[13.5px] font-medium text-lk-text-3 hover:bg-[rgba(15,23,42,0.04)] hover:text-lk-text transition-colors w-full text-left">
            <HelpCircle className="w-[17px] h-[17px]" />
            <span className="flex-1">Help &amp; docs</span>
          </button>
        </nav>

        {/* Profile card */}
        <div className="p-2.5 border-t border-lk-border">
          <div className="flex items-center gap-2.5 p-2 px-2.5 rounded-xl bg-lk-bg border border-lk-border">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-lk-green to-[#16a603] flex items-center justify-center text-white text-xs font-bold shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-lk-text truncate">
                {profile?.full_name || 'User'}
              </div>
              <div className="text-[11px] text-lk-text-4 capitalize">
                {profile?.role || 'Affiliate'}
              </div>
            </div>
            <button
              onClick={async () => { await signOut(); navigate('/login') }}
              className="text-lk-text-3 hover:text-lk-text p-1"
              title="Sign out"
            >
              <LogOut className="w-[13px] h-[13px]" />
            </button>
          </div>
        </div>
      </aside>

      {/* ═══ MAIN ═══ */}
      <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex-none flex items-center gap-3 px-4 lg:px-0 py-2.5 lg:py-1 lg:pb-3.5">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-lk-surface border border-lk-border"
          >
            <Menu className="w-5 h-5 text-lk-text-3" />
          </button>

          {/* Mobile brand */}
          <div className="flex items-baseline gap-px lg:hidden">
            <span className="text-[14px] font-extrabold tracking-tight text-lk-text">LK</span>
            <span className="text-[14px] font-extrabold tracking-tight text-lk-green">offers</span>
          </div>

          <div className="flex-1 min-w-0" />

          {/* Search button */}
          <button
            onClick={() => setSearchOpen(true)}
            className="hidden sm:flex items-center gap-2 px-2.5 h-8 rounded-lg border border-lk-border bg-lk-surface text-lk-text-4 text-xs hover:border-lk-border-2 transition-colors"
          >
            <Search className="w-[13px] h-[13px]" />
            <span>Search</span>
            <span className="font-mono text-[10px] px-1.5 py-px bg-lk-bg border border-lk-border rounded ml-0.5">⌘K</span>
          </button>

          {/* Search button mobile */}
          <button
            onClick={() => setSearchOpen(true)}
            className="sm:hidden w-8 h-8 flex items-center justify-center rounded-lg border border-lk-border bg-lk-surface text-lk-text-3"
          >
            <Search className="w-[14px] h-[14px]" />
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifsRef}>
            <button
              onClick={() => setNotifsOpen(!notifsOpen)}
              className="relative w-8 h-8 flex items-center justify-center rounded-lg border border-lk-border bg-lk-surface text-lk-text-3 hover:text-lk-text hover:border-lk-border-2 transition-colors"
            >
              <Bell className="w-[14px] h-[14px]" />
              <span className="absolute top-[5px] right-[5px] w-[5px] h-[5px] bg-lk-green rounded-full shadow-[0_0_0_2px_var(--color-lk-surface)]" />
            </button>

            {notifsOpen && (
              <>
                {/* Mobile: full overlay centered modal */}
                <div className="sm:hidden fixed inset-0 bg-black/30 z-50" onClick={() => setNotifsOpen(false)} />
                <div className={cn(
                  'bg-lk-surface border border-lk-border rounded-[20px] shadow-[0_12px_40px_rgba(15,23,42,0.15)] z-50 overflow-hidden',
                  'fixed sm:absolute',
                  'inset-x-4 top-1/2 -translate-y-1/2 sm:translate-y-0 sm:inset-x-auto sm:right-0 sm:top-10 sm:w-80'
                )}>
                <div className="px-4 py-3 border-b border-lk-border flex items-center justify-between">
                  <span className="text-sm font-semibold text-lk-text">Notifications</span>
                  <span className="text-[10px] font-medium text-lk-green bg-lk-green-bg px-2 py-0.5 rounded-full border border-[rgba(16,138,0,0.2)]">New</span>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  <div className="px-4 py-3 hover:bg-[#FAFBFC] border-b border-lk-border">
                    <div className="flex items-start gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-lk-green mt-1.5 shrink-0" />
                      <div>
                        <p className="text-[13px] text-lk-text font-medium">Welcome to LKoffers!</p>
                        <p className="text-[12px] text-lk-text-4 mt-0.5">Your account has been created. Browse the marketplace to get started.</p>
                        <p className="text-[11px] text-lk-text-4 mt-1">Just now</p>
                      </div>
                    </div>
                  </div>
                  {isPending && (
                    <div className="px-4 py-3 hover:bg-[#FAFBFC] border-b border-lk-border">
                      <div className="flex items-start gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-lk-amber mt-1.5 shrink-0" />
                        <div>
                          <p className="text-[13px] text-lk-text font-medium">Application under review</p>
                          <p className="text-[12px] text-lk-text-4 mt-0.5">Your affiliate application is being reviewed by our team.</p>
                          <p className="text-[11px] text-lk-text-4 mt-1">Recently</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="px-4 py-2.5 border-t border-lk-border">
                  <button onClick={() => setNotifsOpen(false)} className="text-[12px] text-lk-green font-medium hover:underline w-full text-center">
                    Close
                  </button>
                </div>
                </div>
              </>
            )}
          </div>

          {/* Balance pill */}
          {balance && (
            <div className="flex items-center gap-2 px-3 pl-[7px] py-[5px] bg-lk-surface border border-lk-border rounded-full shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
              <span className="flex items-center justify-center w-[22px] h-[22px] rounded-full bg-lk-green-bg border border-[rgba(16,138,0,0.2)]">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--color-lk-green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </span>
              <div>
                <div className="text-[9.5px] text-lk-text-4 leading-tight font-medium">Earnings</div>
                <div className="font-mono text-[13px] font-bold text-lk-text leading-tight">{lkr(balance.available_balance)}</div>
              </div>
            </div>
          )}
        </div>

        {/* Pending banner */}
        {isPending && (
          <div className="flex-none flex items-center gap-2.5 px-4 lg:px-0 mb-2.5">
            <div className="flex-1 flex items-center gap-2.5 px-4 py-2.5 bg-[#FFFBEB] border border-[rgba(217,119,6,0.25)] rounded-xl">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span className="flex-1 text-[12.5px] text-[#92400E] font-medium">
                Your application is pending review. Some features may be limited.
              </span>
              <span className="hidden sm:flex items-center gap-[5px] px-2 py-px rounded-full text-[11px] font-medium text-lk-amber border border-[rgba(217,119,6,0.2)]">
                <span className="lk-pulse w-[5px] h-[5px] rounded-full bg-lk-amber" />Pending
              </span>
            </div>
          </div>
        )}

        {/* Content — key fix for mobile: use min-h-0 so flex child can scroll */}
        <div className="flex-1 min-h-0 mx-4 mb-4 lg:mx-0 lg:mb-0 bg-lk-surface border border-lk-border rounded-[20px] shadow-[0_4px_16px_rgba(15,23,42,0.07)] flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto overscroll-contain">
            <Outlet />
          </div>
        </div>
      </main>

      {/* ═══ SEARCH MODAL ═══ */}
      {searchOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-[60] flex items-start justify-center pt-[12vh] sm:pt-[15vh] px-4"
          onClick={() => { setSearchOpen(false); setSearchQuery(''); setSearchResults([]) }}
        >
          <div
            className="bg-lk-surface rounded-[20px] w-full max-w-lg shadow-[0_12px_40px_rgba(15,23,42,0.15)] border border-lk-border overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 border-b border-lk-border">
              <Search className="w-4 h-4 text-lk-text-4 shrink-0" />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={e => handleSearch(e.target.value)}
                placeholder="Search offers, pages..."
                className="flex-1 py-3.5 text-sm bg-transparent focus:outline-none placeholder:text-lk-text-4"
              />
              <button
                onClick={() => { setSearchOpen(false); setSearchQuery(''); setSearchResults([]) }}
                className="text-[11px] font-medium text-lk-text-4 bg-lk-bg border border-lk-border rounded px-1.5 py-0.5"
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto">
              {searchQuery.length < 2 ? (
                <div className="p-5 text-center">
                  <p className="text-sm text-lk-text-4 mb-3">Type to search offers — or jump to:</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {quickPages.map(p => (
                      <button
                        key={p.path}
                        onClick={() => { setSearchOpen(false); setSearchQuery(''); navigate(p.path) }}
                        className="px-2.5 py-1 text-[12px] font-medium text-lk-text-3 bg-lk-bg border border-lk-border rounded-lg hover:bg-[#F1F5F9] transition-colors"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="p-6 text-center text-sm text-lk-text-4">
                  No offers found for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                searchResults.map(o => (
                  <button
                    key={o.id}
                    onClick={() => { setSearchOpen(false); setSearchQuery(''); navigate('/marketplace') }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#FAFBFC] border-b border-lk-border text-left transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-lk-green-bg flex items-center justify-center text-lk-green font-bold text-xs">{o.name.charAt(0)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium text-lk-text truncate">{o.name}</div>
                      <div className="text-[11px] text-lk-text-4">{o.category || 'Offer'} &middot; {o.conversion_type}</div>
                    </div>
                    <div className="font-mono text-[13px] font-bold text-lk-green">{lkr(o.affiliate_payout)}</div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
