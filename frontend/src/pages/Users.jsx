import React, { useEffect, useState } from "react";
import {
  Title,
  Muted,
  Card,
  Form,
  Field,
  Input,
  Button,
  Table,
  TableRow,
  DangerButton,
  SecondaryButton,
  ErrorText,
} from "../styles";
import api, { getErrorMessage } from "../services/api";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const { data } = await api.get("/users/getAllUsers");
      setUsers(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load users."));
    }
  }

  useEffect(() => {
    load();
  }, []);

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function add(event) {
    event.preventDefault();
    setError("");
    try {
      await api.post("/users/createUser", form);
      setForm({ name: "", email: "", password: "" });
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to create user."));
    }
  }

  async function block(id, isBlocked) {
    setError("");
    try {
      await api.put(`/users/${isBlocked ? "unblockUser" : "blockUser"}/${id}`);
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update user."));
    }
  }

  async function del(id) {
    setError("");
    try {
      await api.delete(`/users/deleteUser/${id}`);
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to delete user."));
    }
  }

  return (
    <>
      <Title>Users</Title>
      <Muted>Create and manage workspace users.</Muted>
      <Card style={{ margin: "20px 0" }}>
        <h3>Add User</h3>
        <Form onSubmit={add}>
          <Field>
            Name
            <Input name="name" value={form.name} onChange={change} required />
          </Field>
          <Field>
            Email
            <Input name="email" type="email" value={form.email} onChange={change} required />
          </Field>
          <Field>
            Temporary Password
            <Input name="password" type="password" value={form.password} onChange={change} required />
          </Field>
          {error && <ErrorText>{error}</ErrorText>}
          <Button>Add User</Button>
        </Form>
      </Card>
      <Table>
        <TableRow style={{ fontWeight: 800 }}>
          <div>Name</div><div>Email</div><div>Role</div><div>Status</div><div>Actions</div>
        </TableRow>
        {users.map((user) => (
          <TableRow key={user._id}>
            <div>{user.name}</div>
            <div>{user.email}</div>
            <div>{user.role}</div>
            <div>{user.isBlocked ? "Blocked" : "Active"}</div>
            <div>
              {user.role === "Student" && (
                <>
                  <SecondaryButton onClick={() => block(user._id, user.isBlocked)}>
                    {user.isBlocked ? "Unblock" : "Block"}
                  </SecondaryButton>{" "}
                  <DangerButton onClick={() => del(user._id)}>Delete</DangerButton>
                </>
              )}
            </div>
          </TableRow>
        ))}
      </Table>
    </>
  );
}
