const SUPABASE_URL = "https://fmmeyahufpmnxoyaiemr.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_pS1JcHH7dBKA-QP_g4fTjA_7rWBIfep";

window.classhubSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log("ClassHub Supabase client initialized!");
