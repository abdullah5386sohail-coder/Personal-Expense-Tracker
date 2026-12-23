import { createClient } from '@supabase/supabase-js';
import { config } from '../utils/config';

const STORAGE_KEY = 'gutech-auth';

/** Keeps the session across reloads and refreshes the access token. All data goes through the backend API. */
export const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey, {
  auth: { storageKey: STORAGE_KEY },
});

/** Signs out on this device. Removing the stored session first means it works offline too. */
export async function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
  await supabase.auth.signOut({ scope: 'local' });
}
