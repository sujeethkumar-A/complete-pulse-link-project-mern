import React, { useEffect, useState } from "react";
import { Title, Muted, Grid, Card, StatNumber, ErrorText } from "../styles";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Analytics() {
  const [data, setData] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });
  const [error, setError] = useState("");
  const { user } = useAuth();

  async function loadAnalytics() {
    setError("");
    try {
      const path = user.role === "ADMIN" ? "/tasks/taskStatus" : "/tasks/myTasks/summary";
      const { data: summary } = await api.get(path);
      setData({
        total: summary.totalTasks,
        pending: summary.pendingTasks,
        inProgress: summary.inProgressTasks,
        completed: summary.completedTasks,
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load analytics."));
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, [user.role]);

  return (
    <>
      <Title>Analytics</Title>
      <Muted>Simple overview of task progress.</Muted>
      {error && <ErrorText>{error}</ErrorText>}
      <Grid style={{ marginTop: 20 }}>
        <Card>
          <Muted>Total</Muted>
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
    </>
  );
}
