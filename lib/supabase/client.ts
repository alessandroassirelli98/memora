// import { createBrowserClient } from "@supabase/ssr"

// export function createSSRClient() {
//   return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
// }

import { createClient } from '@supabase/supabase-js';

let supabaseClient: ReturnType<typeof createClient> | null = null;

export function createSupabaseClient() {
  if (!supabaseClient) {
    // Check if environment variables are available
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('Supabase environment variables are not configured');
      throw new Error('Supabase configuration is missing. Please check your .env.local file.');
    }
    
    try {
      supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true
        }
      });
    } catch (error) {
      console.error('Failed to create Supabase client:', error);
      throw new Error('Failed to initialize Supabase client. Please check your configuration.');
    }
  }
  return supabaseClient;
}
