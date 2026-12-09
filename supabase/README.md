# Supabase setup

1. Create a Supabase project and run `schema.sql` in its SQL Editor.
2. Copy `.env.example` to `.env` and set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and a strong `JWT_SECRET`. Keep the service-role key server-side; never expose it in frontend variables.
3. Start the app with `npm run dev`. The server verifies that the `users` table is reachable on startup.
4. To import existing MongoDB data, keep `MONGO_URI` set in `.env` and run `node scripts/migrate-mongodb-to-supabase.js` after applying the schema. The migration preserves Mongo document IDs, password hashes, and task/user relationships and can be re-run safely.
5. To create the initial admin after the migration (or in a new database), run `node createAdmin.js`.

The backend uses its Supabase service-role key for database access, while row-level security stays enabled and no client policies are added. Do not use the service-role key in the frontend.
