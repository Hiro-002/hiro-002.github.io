import { createClient } from '@supabase/supabase-js'

// Paste your project's values from Supabase → Project Settings → API.
// The anon key is meant to be public: the database rules in supabase/setup.sql
// decide what visitors can do with it.
const SUPABASE_URL = 'https://uykbeeicyrhrfxwwthev.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_ZcS6GKAOOQNWS2cErQrbMA_I1sLBkwc'

const url = import.meta.env.VITE_SUPABASE_URL || SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || SUPABASE_ANON_KEY

/** null until the values above are filled in; the site then keeps using this browser's storage. */
export const supabase = url && key ? createClient(url, key) : null
