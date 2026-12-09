import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LoginPage,
  LoginCard,
  Brand,
  Form,
  Field,
  Input,
  Button,
  ErrorText,
  Muted,
} from "../styles";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      setUser(data.user);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to log in."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <LoginPage>
      <LoginCard>
        <Brand>
          Pulse<span>Works</span>
        </Brand>
        <h2>Welcome back</h2>
        <Muted>Sign in to manage your workspace.</Muted>
        <Form onSubmit={submit}>
          <Field>
            Email
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </Field>
          <Field>
            Password
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </Field>
          {error && <ErrorText>{error}</ErrorText>}
          <Button disabled={submitting}>{submitting ? "Signing in..." : "Login"}</Button>
        </Form>
      </LoginCard>
    </LoginPage>
  );
}
