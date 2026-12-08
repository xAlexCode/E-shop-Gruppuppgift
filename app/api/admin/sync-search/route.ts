import { getUser } from "@/lib/auth";
import { syncAllProducts } from "@/lib/integrations/search";

// POST /api/admin/sync-search sends every wine to Algolia.
// 200 { count } when it worked, 401 if nobody is logged in,
// 403 if the account isn't ADMIN_EMAIL, and 503 if Algolia doesn't answer.
// The route checks the login itself: there is no admin layout to rely on.
export async function POST() {
  const user = await getUser();

  if (!user) {
    return Response.json({ error: "Logga in först" }, { status: 401 });
  }

  // Supabase saves emails in lowercase, so compare both in lowercase
  if (user.email.toLowerCase() !== process.env.ADMIN_EMAIL?.toLowerCase()) {
    return Response.json({ error: "Bara admin får göra det här" }, { status: 403 });
  }

  try {
    const count = await syncAllProducts();
    return Response.json({ count });
  } catch (error) {
    console.error("Could not sync the wines to Algolia:", error);
    return Response.json({ error: "Sökningen kunde inte uppdateras just nu." }, { status: 503 });
  }
}
