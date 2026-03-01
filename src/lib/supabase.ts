import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "🔥 Supabase Error: Missing environment variables."
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co', 
  supabaseAnonKey || 'placeholder',
  {
    auth: {
      persistSession: true, // This is the key! It saves the token in LocalStorage
      autoRefreshToken: true, // Keeps you logged in by refreshing the token
      detectSessionInUrl: true // Important for magic links/social login
    }
  }
);