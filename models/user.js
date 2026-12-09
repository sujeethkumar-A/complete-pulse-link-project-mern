const { getSupabase } = require("../db/db");

const mapUser = (row) => {
  if (!row) return null;

  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    password: row.password,
    role: row.role,
    isBlocked: row.is_blocked,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

const User = {
  async create(user) {
    const { data, error } = await getSupabase()
      .from("users")
      .insert({
        name: user.name,
        email: user.email.trim().toLowerCase(),
        password: user.password,
        role: user.role || "Student"
      })
      .select("*")
      .single();

    if (error) throw error;
    return mapUser(data);
  },

  async findById(id) {
    const { data, error } = await getSupabase()
      .from("users")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    return mapUser(data);
  },

  async findByEmail(email) {
    const { data, error } = await getSupabase()
      .from("users")
      .select("*")
      .eq("email", email.trim().toLowerCase())
      .maybeSingle();

    if (error) throw error;
    return mapUser(data);
  },

  async findFirstAdmin() {
    const { data, error } = await getSupabase()
      .from("users")
      .select("id")
      .eq("role", "ADMIN")
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async findAll() {
    const { data, error } = await getSupabase()
      .from("users")
      .select("id, name, email, role, is_blocked, created_at, updated_at")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data.map(mapUser);
  },

  async updateById(id, changes) {
    const values = {};
    if (changes.name !== undefined) values.name = changes.name;
    if (changes.isBlocked !== undefined) values.is_blocked = changes.isBlocked;
    if (changes.role !== undefined) values.role = changes.role;

    const { data, error } = await getSupabase()
      .from("users")
      .update(values)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) throw error;
    return mapUser(data);
  },

  async deleteById(id) {
    const { data, error } = await getSupabase()
      .from("users")
      .delete()
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) throw error;
    return mapUser(data);
  }
};

module.exports = User;
