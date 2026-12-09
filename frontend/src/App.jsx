import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import {
  GlobalStyle,
  Shell,
  Topbar,
  Brand,
  Layout,
  Sidebar,
  Nav,
  NavItem,
  Main,
  ErrorText,
} from "./styles";
import {
  LayoutDashboard,
  ListTodo,
  Users as UsersIcon,
  BarChart3,
  Settings as SettingsIcon,
} from "lucide-react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import CreateTask from "./pages/CreateTask";
import Users from "./pages/Users";
import Analytics from "./pages/Analytics";
import SettingsPage from "./pages/Settings";
import api, { getErrorMessage } from "./services/api";
import { AuthContext, useAuth } from "./context/AuthContext";

function LayoutShell({ children }) {
  const nav = useNavigate();
  const location = useLocation();
  const { user, setUser } = useAuth();
  const [error, setError] = useState("");
  const links = [
    ["/dashboard", "Dashboard", LayoutDashboard],
    ["/tasks", "Tasks", ListTodo],
    ["/users", "Users", UsersIcon],
    ["/analytics", "Analytics", BarChart3],
    ["/settings", "Settings", SettingsIcon],
  ];

  async function logout() {
    setError("");
    try {
      await api.post("/auth/logout");
      setUser(null);
      nav("/login", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to log out."));
    }
  }

  return (
    <Shell>
      <Topbar>
        <Brand>
          Pulse<span>Works</span>
        </Brand>
        <div>
          {user.name}
          <button onClick={logout} style={{ marginLeft: 12 }}>
            Logout
          </button>
        </div>
      </Topbar>
      <Layout>
        <Sidebar>
          <Nav>
            {links
              .filter(([path]) => user.role === "ADMIN" || path !== "/users")
              .map(([path, label, Icon]) => (
              <NavItem
                key={path}
                className={location.pathname === path ? "active" : ""}
                onClick={() => nav(path)}
              >
                <Icon size={18} />
                <span className="label">{label}</span>
              </NavItem>
            ))}
          </Nav>
        </Sidebar>
        <Main>
          {error && <ErrorText>{error}</ErrorText>}
          {children}
        </Main>
      </Layout>
    </Shell>
  );
}

function WorkspacePage({ children }) {
  return <LayoutShell>{children}</LayoutShell>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <GlobalStyle />
      <AuthContext.Provider value={{ user, setUser }}>
        <Routes>
          <Route
            path="/login"
            element={loading ? null : user ? <Navigate to="/dashboard" replace /> : <Login />}
          />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={
            loading ? null : user
              ? <WorkspacePage><Dashboard /></WorkspacePage>
              : <Navigate to="/login" replace />
          } />
          <Route path="/tasks" element={
            loading ? null : user
              ? <WorkspacePage><Tasks /></WorkspacePage>
              : <Navigate to="/login" replace />
          } />
          <Route path="/tasks/create" element={
            loading ? null : user?.role === "ADMIN"
              ? <WorkspacePage><CreateTask /></WorkspacePage>
              : user ? <Navigate to="/tasks" replace /> : <Navigate to="/login" replace />
          } />
          <Route path="/users" element={
            loading ? null : user?.role === "ADMIN"
              ? <WorkspacePage><Users /></WorkspacePage>
              : user ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
          } />
          <Route path="/analytics" element={
            loading ? null : user
              ? <WorkspacePage><Analytics /></WorkspacePage>
              : <Navigate to="/login" replace />
          } />
          <Route path="/settings" element={
            loading ? null : user
              ? <WorkspacePage><SettingsPage /></WorkspacePage>
              : <Navigate to="/login" replace />
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthContext.Provider>
    </>
  );
}
