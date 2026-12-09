import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HeaderRow,
  Title,
  Muted,
  Button,
  TaskGrid,
  Card,
  Badge,
  Row,
  SecondaryButton,
  Empty,
  ErrorText,
} from "../styles";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const nav = useNavigate();
  const { user } = useAuth();
  const isAdmin = user.role === "ADMIN";

  async function load() {
    setError("");
    try {
      const path = isAdmin ? "/tasks/getTasks?limit=100" : "/tasks/myTasks?limit=100";
      const { data } = await api.get(path);
      setTasks(data.tasks);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load tasks."));
    }
  }

  async function updateStatus(id, action) {
    setError("");
    try {
      await api.put(`/tasks/myTasks/${id}/${action}`);
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update task."));
    }
  }

  async function remove(id) {
    setError("");
    try {
      await api.delete(`/tasks/deleteTaskById/${id}`);
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to delete task."));
    }
  }

  useEffect(() => {
    load();
  }, [isAdmin]);

  return (
    <>
      <HeaderRow>
        <div>
          <Title>{isAdmin ? "All Tasks" : "My Tasks"}</Title>
          <Muted>View and manage task progress.</Muted>
        </div>
        {isAdmin && (
          <Button onClick={() => nav("/tasks/create")}>+ Create Task</Button>
        )}
      </HeaderRow>
      {error && <ErrorText>{error}</ErrorText>}
      {tasks.length === 0 ? (
        <Empty>No tasks found.</Empty>
      ) : (
        <TaskGrid>
          {tasks.map((task) => (
            <Card key={task._id}>
              <Row>
                <Badge $type={task.priority?.toLowerCase()}>
                  {task.priority?.toUpperCase()}
                </Badge>
                <Badge>{task.status?.replace("_", " ").toUpperCase()}</Badge>
              </Row>
              <h3>{task.title}</h3>
              <p>{task.description}</p>
              <Muted>Assigned to: {task.assignedTo?.name || "—"}</Muted>
              {isAdmin ? (
                <Row style={{ marginTop: 14 }}>
                  <SecondaryButton onClick={() => remove(task._id)}>
                    Delete
                  </SecondaryButton>
                </Row>
              ) : (
                <Row style={{ marginTop: 14 }}>
                  {task.status === "PENDING" && (
                    <Button onClick={() => updateStatus(task._id, "start")}>
                      Start task
                    </Button>
                  )}
                  {task.status === "IN_PROGRESS" && (
                    <Button onClick={() => updateStatus(task._id, "complete")}>
                      Complete task
                    </Button>
                  )}
                </Row>
              )}
            </Card>
          ))}
        </TaskGrid>
      )}
    </>
  );
}
