const { getSupabase } = require("../db/db");

const taskColumns = "*, assignedTo:users!tasks_assigned_to_fkey(id, name, email, role)";

const mapTask = (row) => {
  if (!row) return null;

  const { created_at, updated_at, due_date, assigned_to, created_by, assignedTo, ...task } = row;

  return {
    ...task,
    _id: row.id,
    createdAt: created_at,
    updatedAt: updated_at,
    dueDate: due_date,
    assignedTo: assignedTo
      ? {
          _id: assignedTo.id,
          id: assignedTo.id,
          name: assignedTo.name,
          email: assignedTo.email,
          role: assignedTo.role
        }
      : assigned_to,
    createdBy: created_by
  };
};

const toDatabaseTask = (task) => {
  const values = {};
  const fields = {
    title: "title",
    description: "description",
    priority: "priority",
    status: "status",
    dueDate: "due_date",
    assignedTo: "assigned_to",
    createdBy: "created_by"
  };

  for (const [field, column] of Object.entries(fields)) {
    if (task[field] !== undefined) values[column] = task[field];
  }

  return values;
};

const Task = {
  async create(task) {
    const { data, error } = await getSupabase()
      .from("tasks")
      .insert(toDatabaseTask(task))
      .select("*")
      .single();

    if (error) throw error;
    return mapTask(data);
  },

  async findMany({ status, assignedTo, limit, includeAssignee = false } = {}) {
    const supabase = getSupabase();
    let query = supabase
      .from("tasks")
      .select(includeAssignee ? taskColumns : "*")
      .order("created_at", { ascending: false });

    if (status) query = query.eq("status", status);
    if (assignedTo) query = query.eq("assigned_to", assignedTo);
    if (limit !== undefined) query = query.limit(limit);

    const { data, error } = await query;
    if (error) throw error;
    return data.map(mapTask);
  },

  async findById(id, { includeAssignee = false } = {}) {
    const { data, error } = await getSupabase()
      .from("tasks")
      .select(includeAssignee ? taskColumns : "*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    return mapTask(data);
  },

  async updateById(id, changes) {
    const { data, error } = await getSupabase()
      .from("tasks")
      .update(toDatabaseTask(changes))
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) throw error;
    return mapTask(data);
  },

  async deleteById(id) {
    const { data, error } = await getSupabase()
      .from("tasks")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async count({ status, assignedTo } = {}) {
    let query = getSupabase()
      .from("tasks")
      .select("id", { count: "exact", head: true });

    if (status) query = query.eq("status", status);
    if (assignedTo) query = query.eq("assigned_to", assignedTo);

    const { count, error } = await query;
    if (error) throw error;
    return count;
  }
};

module.exports = Task;
