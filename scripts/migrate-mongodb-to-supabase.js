require("dotenv").config();

const { MongoClient } = require("mongodb");
const { createClient } = require("@supabase/supabase-js");

const batchSize = 500;

const migrateCollection = async (supabase, table, cursor, transform) => {
  let migrated = 0;
  let batch = [];

  const flush = async () => {
    if (batch.length === 0) return;

    const { error } = await supabase.from(table).upsert(batch, { onConflict: "id" });
    if (error) throw new Error(`Failed migrating ${table}: ${error.message}`);

    migrated += batch.length;
    batch = [];
  };

  for await (const document of cursor) {
    batch.push(transform(document));
    if (batch.length >= batchSize) await flush();
  }

  await flush();
  console.log(`Migrated ${migrated} ${table}`);
};

const run = async () => {
  const { MONGO_URI, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!MONGO_URI || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "MONGO_URI, SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for migration"
    );
  }

  const mongo = new MongoClient(MONGO_URI);
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  try {
    await mongo.connect();
    const database = mongo.db();

    await migrateCollection(supabase, "users", database.collection("users").find(), (user) => ({
      id: user._id.toString(),
      name: user.name,
      email: user.email.trim().toLowerCase(),
      password: user.password,
      role: user.role || "Student",
      is_blocked: Boolean(user.isBlocked),
      created_at: user.createdAt || new Date(),
      updated_at: user.updatedAt || new Date()
    }));

    await migrateCollection(supabase, "tasks", database.collection("tasks").find(), (task) => ({
      id: task._id.toString(),
      title: task.title,
      description: task.description || null,
      priority: task.priority || "MEDIUM",
      status: task.status || "PENDING",
      due_date: task.dueDate || null,
      assigned_to: task.assignedTo ? task.assignedTo.toString() : null,
      created_by: task.createdBy.toString(),
      created_at: task.createdAt || new Date(),
      updated_at: task.updatedAt || new Date()
    }));
  } finally {
    await mongo.close();
  }
};

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
