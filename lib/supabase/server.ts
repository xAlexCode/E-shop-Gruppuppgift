import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Skapar en Supabase-klient på servern som sparar inloggningen i cookies.
// Används i Route Handlers (som får skriva cookies) och i getUser() (som bara läser).
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          // En Server Component får inte skriva cookies. Då hoppar vi över det,
          // eftersom proxy.ts redan har förnyat inloggningen.
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {}
        },
      },
    },
  );
}
