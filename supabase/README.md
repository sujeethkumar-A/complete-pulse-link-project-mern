# Supabase setup

1. Create a Supabase project and run `schema.sql` in its SQL Editor.
2. Copy `.env.example` to `.env` and set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and a strong `JWT_SECRET`. Keep the service-role key server-side; never expose it in frontend variables.
3. Start the app with `npm run dev`. The server verifies that the `users` table is reachable on startup.
4. To import existing MongoDB data, keep `MONGO_URI` set in `.env` and run `node scripts/migrate-mongodb-to-supabase.js` after applying the schema. The migration preserves Mongo document IDs, password hashes, and task/user relationships and can be re-run safely.
5. To create the initial admin after the migration (or in a new database), set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in the environment and run `node createAdmin.js`.

The backend uses its Supabase service-role key for database access, while row-level security stays enabled and no client policies are added. Do not use the service-role key in the frontend.

## Deploy with Render and Vercel

The backend repository is the root project. The frontend is a separate GitHub repository checked out in `frontend/`; connect that repository directly to Vercel.

1. In Supabase, run `schema.sql` in the SQL Editor.
2. Push the backend changes to GitHub. In Render, create a Blueprint from the backend repository and apply `render.yaml`. Set `SUPABASE_SERVICE_ROLE_KEY` and `CLIENT_URL` in the Render service environment. Render generates `JWT_SECRET`.
3. In Vercel, import the frontend repository. Use its repository root as the project root, framework Vite, build command `npm run build`, and output directory `dist`.
4. Set Vercel's `VITE_API_URL` environment variable to `/api`. The frontend `vercel.json` proxies `/api` to the Render service. If Render assigns a different service URL, update the destination in that file and redeploy Vercel.
5. Set Render's `CLIENT_URL` to the Vercel production origin (for example, `https://your-project.vercel.app`).
6. To create the first admin, set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` temporarily in your local `.env` (which must also contain the Supabase URL and service-role key), then run `node createAdmin.js`. Remove the admin variables from `.env` afterward.

Do not add Supabase service-role keys, JWT secrets, or admin passwords to Git or Vercel environment variables.
