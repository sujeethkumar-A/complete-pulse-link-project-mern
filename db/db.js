const { createClient } = require("@supabase/supabase-js");

let supabase;

const getSupabase = () => {
  if (!supabase) {
    const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error(
        "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables are required"
      );
    }

    supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
  }

  return supabase;
};

const connectDB = async () => {
  const { error } = await getSupabase()
    .from("users")
    .select("id", { head: true, count: "exact" })
    .limit(1);

  if (error) {
    throw new Error(`Supabase connection failed: ${error.message}`);
  }

  console.log("Supabase connected successfully");
};

module.exports = { connectDB, getSupabase };
