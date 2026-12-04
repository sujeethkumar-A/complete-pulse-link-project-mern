// routes/task.js

const express = require("express");
const router = express.Router();

const {
    auth,
    authAdmin,
    authUsers
} = require("../middleware/authMiddleware");

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    taskStatus,
    getTasksByUser,
    getMyTasks,
    completeMyTask,
    startMyTask,
    getMyTaskSummary,
    getRecentTasks,
   getMyRecentTasks
} = require("../controller/taskController");

// Admin routes

router.post(
    "/createTask",
    auth,
    authAdmin,
    createTask
);

router.get(
    "/getTasks",
    auth,
    authAdmin,
    getTasks
);

router.get(
    "/getTaskById/:id",
    auth,
    authAdmin,
    getTaskById
);

router.put(
    "/updateTask/:id",
    auth,
    authAdmin,
    updateTask
);

router.delete(
    "/deleteTaskById/:id",
    auth,
    authAdmin,
    deleteTask
);

router.get(
    "/taskStatus",
    auth,
    authAdmin,
    taskStatus
);

router.get(
    "/user/:userId",
    auth,
    authAdmin,
    getTasksByUser
);

// Student route

router.get(
    "/myTasks",
    auth,
    authUsers,
    getMyTasks
);
router.put(
  "/myTasks/:id/complete",
  auth,
  authUsers,
  completeMyTask
);
router.put(
  "/myTasks/:id/start",
  auth,
  authUsers,
  startMyTask
);
router.get(
  "/myTasks/summary",
  auth,
  authUsers,
  getMyTaskSummary
);

router.get("/recentTasks", auth, authAdmin, getRecentTasks);


router.get("/myRecentTasks", auth, authUsers, getMyRecentTasks);
module.exports = router;