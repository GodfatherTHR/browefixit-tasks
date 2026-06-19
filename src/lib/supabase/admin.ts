import { createClient } from "@supabase/supabase-js";

// Server-only admin client (bypasses RLS). NEVER import in client components.
// Use only in Server Actions / Route Handlers for trusted operations.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
