import postgres from "postgres";

// One connection to the Supabase database, shared by the whole server.
// The address comes from DATABASE_URL in .env and is only used on the server.
// max: 1 gives every program (dev server, each test file, each build worker)
// only one connection. Supabase allows 15 at a time, and postgres.js would
// otherwise open up to 10 per program.
const sql = postgres(process.env.DATABASE_URL!, { max: 1 });

export default sql;
