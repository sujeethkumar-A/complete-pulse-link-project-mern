// index.js

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");

const { connectDB } = require("./db/db");

const app = express();
let databaseInitialization;

app.use(express.json());
app.use(cookieParser());

const validateEnvironment = () => {
  const missing = [];
  if (!process.env.SUPABASE_URL) missing.push("SUPABASE_URL");
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!process.env.JWT_SECRET) missing.push("JWT_SECRET");

  if (missing.length) {
    const variables = missing.join(" and ");
    const verb = missing.length > 1 ? "are" : "is";
    throw new Error(`${variables} environment variable${missing.length > 1 ? "s" : ""} ${verb} required`);
  }
};

const initializeDatabase = () => {
  if (!databaseInitialization) {
    databaseInitialization = connectDB().catch((error) => {
      databaseInitialization = undefined;
      throw error;
    });
  }
  return databaseInitialization;
};

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

app.use(async (req, res, next) => {
  try {
    validateEnvironment();
    await initializeDatabase();
    next();
  } catch (error) {
    next(error);
  }
});

const taskRoutes = require("./routes/task");
const userRoutes = require("./routes/user");
const authRoutes = require("./routes/auth");

app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

if (process.env.VERCEL) {
  app.get("/", (req, res) => {
    res.status(200).json({ status: "ok", service: "PulseLink API" });
  });
} else if (process.env.NODE_ENV === "production") {
  const frontendPath = path.join(__dirname, "frontend", "dist");
  app.use(express.static(frontendPath));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api") || !req.accepts("html")) {
      return next();
    }
    res.sendFile(path.join(frontendPath, "index.html"));
  });
}

const startServer = async () => {
    validateEnvironment();
    await initializeDatabase();

    return app.listen(process.env.PORT || 5000, () => {
      console.log("PulseLink server running");
    });
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Unable to start PulseLink server:", error.message);
    process.exitCode = 1;
  });
}

module.exports = app;
// const tasks = [
//         {
//             id: 1,
//             title: "Build Login Page",
//             priority: "HIGH",
//             status: "PENDING"
//         },
//         {
//             id: 2,
//             title: "Create Dashboard",
//             priority: "MEDIUM",
//             status: "IN_PROGRESS"
//         }
//     ];
// app.get("/", (req, res) => {
//   res.send("Welcome to PulseLink");
// });
// app.get("/api/tasks", (req, res) => {
//     res.json(tasks);
// });

// app.post("/api/tasks", (req, res) => {
// if (!req.body.title) {
//     return res.status(400).json({
//         message: "Task title is required"
//     });
// }
//     const newTask = {
//         id: tasks.length + 1,
//         title: req.body.title,
//         priority: req.body.priority,
//         status: "PENDING"
//     };

//     tasks.push(newTask);

//     res.status(201).json(newTask);
// });
