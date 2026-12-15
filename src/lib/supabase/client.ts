import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

let cachedClient: SupabaseClient | null = null;

/**
 * Returns a browser Supabase client when env vars are configured, or null otherwise.
 */
export function createBrowserSupabaseClient(): SupabaseClient | null {
  const config = getSupabaseConfig();
  if (!config) return null;

  if (!cachedClient) {
    cachedClient = createBrowserClient(config.url, config.anonKey);
  }
  return cachedClient;
}
