import React, { useEffect, useState } from "react";
import {
  Title,
  Muted,
  Card,
  Form,
  Field,
  Input,
  Button,
  ErrorText,
} from "../styles";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Settings() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { user, setUser } = useAuth();

  useEffect(() => {
    setName(user.name);
  }, [user.name]);

  async function save(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const { data } = await api.put("/users/me", { name });
      setUser(data.user);
      setMessage(data.message);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to save profile."));
    }
  }

  return (
    <>
      <Title>Settings</Title>
      <Muted>Manage your basic profile details.</Muted>
      <Card style={{ marginTop: 20 }}>
        <Form onSubmit={save}>
          <Field>
            Name
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </Field>
          <Field>
            Email
            <Input value={user.email} disabled />
          </Field>
          <Button>Save Changes</Button>
          {message && <div>{message}</div>}
          {error && <ErrorText>{error}</ErrorText>}
        </Form>
      </Card>
    </>
  );
}
