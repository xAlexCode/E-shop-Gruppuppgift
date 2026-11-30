import postgres from "postgres";

// One connection to the Supabase database, shared by the whole server.
// The address comes from DATABASE_URL in .env and is only used on the server.
const sql = postgres(process.env.DATABASE_URL!);

export default sql;
