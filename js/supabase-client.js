import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://bluupglgwosegiieisua.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_jYE-an-xreOnFnaEtrf9dQ_xMCnVeba";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);