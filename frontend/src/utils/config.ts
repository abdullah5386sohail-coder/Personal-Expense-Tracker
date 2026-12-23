const env = import.meta.env;

export const config = {
  apiBaseUrl: String(env.VITE_API_BASE_URL ?? '').replace(/\/$/, ''),
  supabaseUrl: String(env.VITE_SUPABASE_URL ?? ''),
  supabaseAnonKey: String(env.VITE_SUPABASE_ANON_KEY ?? ''),
};

export const missingConfig = ['VITE_API_BASE_URL', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'].filter(
  (name) => !env[name],
);
