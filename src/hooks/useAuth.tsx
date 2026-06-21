import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

export interface Profile {
  id: string; email: string; full_name: string; role: 'advertiser' | 'affiliate' | 'admin'
  approval_status: 'pending' | 'approved' | 'rejected' | 'suspended'
  phone?: string; company_name?: string; website_url?: string; promotion_methods?: string
  telegram_handle?: string; bank_name?: string; bank_account_number?: string
  bank_branch?: string; mobile_wallet?: string; created_at: string
}

export interface Balance {
  available_balance: number; pending_balance: number; total_earned: number
  total_spent: number; total_withdrawn: number; total_deposited: number
}

interface AuthCtx {
  user: User | null; profile: Profile | null; balance: Balance | null; loading: boolean
  signIn: (e: string, p: string) => Promise<void>
  signUp: (e: string, p: string, meta: Record<string, any>) => Promise<void>
  signOut: () => Promise<void>; refreshBalance: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const Ctx = createContext<AuthCtx | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [balance, setBalance] = useState<Balance | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) load(session.user.id); else setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      setUser(s?.user ?? null)
      if (s?.user) load(s.user.id)
      else { setProfile(null); setBalance(null); setLoading(false) }
    })
    return () => subscription.unsubscribe()
  }, [])

  async function load(uid: string) {
    try {
      // Try loading profile — may not exist yet if trigger is slow
      const { data: p } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
      const { data: b } = await supabase.from('balances').select('*').eq('user_id', uid).maybeSingle()
      setProfile(p as any)
      setBalance(b as any)
    } catch (e) {
      console.error('Profile load error:', e)
    }
    setLoading(false)
  }

  async function refreshProfile() {
    if (!user) return
    const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
    const { data: b } = await supabase.from('balances').select('*').eq('user_id', user.id).maybeSingle()
    setProfile(p as any)
    setBalance(b as any)
  }

  async function refreshBalance() {
    if (!user) return
    const { data } = await supabase.from('balances').select('*').eq('user_id', user.id).maybeSingle()
    setBalance(data as any)
  }

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  async function signUp(email: string, password: string, meta: Record<string, any>) {
    // Pass metadata in options.data — the database trigger reads raw_user_meta_data
    // to auto-create the profile, so no separate INSERT needed
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: meta.full_name || '',
          role: meta.role || 'affiliate',
          promotion_methods: meta.promotion_methods || '',
          company_name: meta.company_name || '',
          website_url: meta.website_url || '',
        }
      }
    })
    if (error) throw error
  }

  async function signOut() {
    await supabase.auth.signOut()
    setUser(null); setProfile(null); setBalance(null)
  }

  return (
    <Ctx.Provider value={{ user, profile, balance, loading, signIn, signUp, signOut, refreshBalance, refreshProfile }}>
      {children}
    </Ctx.Provider>
  )
}

export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth must be within AuthProvider')
  return c
}
