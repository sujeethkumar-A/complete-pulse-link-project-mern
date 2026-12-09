import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HeaderRow,
  Title,
  Muted,
  Grid,
  Card,
  StatNumber,
  Button,
  ErrorText,
} from "../styles";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const [data, setData] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });
  const nav = useNavigate();
  const { user } = useAuth();
  const [error, setError] = useState("");

  async function loadDashboard() {
    setError("");
    try {
      const path = user.role === "ADMIN" ? "/tasks/taskStatus" : "/tasks/myTasks/summary";
      const { data } = await api.get(path);
      setData({
        total: data.totalTasks,
        pending: data.pendingTasks,
        inProgress: data.inProgressTasks,
        completed: data.completedTasks,
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load dashboard."));
    }
  }

  useEffect(() => {
    loadDashboard();
  }, [user.role]);

  return (
    <>
      <HeaderRow>
        <div>
          <Title>Dashboard</Title>
          <Muted>Simple task management for your workspace.</Muted>
        </div>
        {user.role === "ADMIN" && (
          <Button onClick={() => nav("/tasks/create")}>+ Create Task</Button>
        )}
      </HeaderRow>
      {error && <ErrorText>{error}</ErrorText>}
      <Grid>
        <Card>
          <Muted>Total Tasks</Muted>
          <StatNumber>{data.total}</StatNumber>
        </Card>
        <Card>
          <Muted>Pending</Muted>
          <StatNumber>{data.pending}</StatNumber>
        </Card>
        <Card>
          <Muted>In Progress</Muted>
          <StatNumber>{data.inProgress}</StatNumber>
        </Card>
        <Card>
          <Muted>Completed</Muted>
          <StatNumber>{data.completed}</StatNumber>
        </Card>
      </Grid>
      <Card>
        <h3>Quick overview</h3>
        <p>Use Tasks to manage work in your workspace.</p>
      </Card>
    </>
  );
}
