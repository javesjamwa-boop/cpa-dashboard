import { createClient } from '@supabase/supabase-js'
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || '',
  import.meta.env.VITE_SUPABASE_ANON_KEY || ''
)
export const TRACKING_BASE = import.meta.env.VITE_TRACKING_BASE_URL || ''
