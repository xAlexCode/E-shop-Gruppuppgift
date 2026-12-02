import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { canViewOrder } from "@/lib/orders";

// Runs before every page. The login in the cookie expires after about an hour,
// so here Supabase refreshes it and sends the new cookie with the response.
// Pages check access themselves. The order check here also sets the status before streaming.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // getUser() is what refreshes the login if it has expired
  const { data } = await supabase.auth.getUser();

  const orderPath = /^\/order\/([^/]+)\/?$/.exec(request.nextUrl.pathname);
  if (orderPath) {
    let id = "";
    try {
      id = decodeURIComponent(orderPath[1]);
    } catch {
      // An invalid URL segment is handled like an unknown order.
    }

    if (!(await canViewOrder(id, data.user?.id ?? null))) {
      const notFound = new NextResponse("Ordern hittades inte", {
        status: 404,
        headers: { "Cache-Control": "private, no-store" },
      });
      response.cookies.getAll().forEach((cookie) => notFound.cookies.set(cookie));
      return notFound;
    }
  }

  return response;
}

// Don't run the proxy for Next's own files and images
export const config = {
  matcher: [
    "/order/:uuid",
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)",
  ],
};
