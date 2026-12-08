// npm run sync:search: sends every wine to Algolia.
// Node 24 runs this TypeScript file directly. The imports use relative paths
// with .ts, since Node resolves neither @/ nor imports without an extension,
// and package.json loads .env with --env-file.
import sql from "../lib/db.ts";
import { syncAllProducts } from "../lib/integrations/search.ts";

try {
  const count = await syncAllProducts();
  console.log(`Sent ${count} wines to Algolia`);
} catch (error) {
  console.error("Could not sync the wines to Algolia:", error);
  process.exitCode = 1;
} finally {
  // Close the database connection, or the script never ends
  await sql.end();
}
