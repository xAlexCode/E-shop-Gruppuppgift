import postgres from "postgres";

// One database client, shared by the whole server.
// The address comes from DATABASE_URL in .env and is only used on the server.
// DATABASE_URL uses Supabase's Transaction pooler (port 6543), where many
// programs share a few connections and each query may get a different one.
// prepare: false sends the whole query every time, instead of saving it on one
// connection, which the Transaction pooler doesn't support.
const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export default sql;
