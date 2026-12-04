import {createClient} from '@supabase/supabase-js'
const url=import.meta.env.VITE_SUPABASE_URL||'https://wcrjxphxzdqrcqtaawjk.supabase.co'
const key=import.meta.env.VITE_SUPABASE_ANON_KEY||'sb_publishable_Y9mCmkAg_NnbPZZeged5nA_Ite1x_dU'
export const sb=createClient(url,key)
