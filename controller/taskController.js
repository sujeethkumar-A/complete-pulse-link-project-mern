const Task = require("../models/task");

const createTask = async (req, res) => {
  try {
    const task = await Task.create({
      ...req.body,
      createdBy: req.user._id
    });

    res.status(201).json({ message: "Task created successfully", task });
  } catch (error) {
    res.status(500).json({ message: "Failed to create task", error: error.message });
  }
};

const getTasks = async (req, res) => {
  try {
    const { status, limit = 10 } = req.query;
    const tasks = await Task.findMany({
      status,
      limit: Number(limit),
      includeAssignee: true
    });

    res.status(200).json({
      message: "Tasks fetched successfully",
      count: tasks.length,
      tasks
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch tasks", error: error.message });
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id, { includeAssignee: true });

    if (!task) return res.status(404).json({ message: "Task not found" });
    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: "Failed to get task", error: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const updatedTask = await Task.updateById(req.params.id, req.body);

    if (!updatedTask) return res.status(404).json({ message: "Task not found" });
    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: "Failed to update task", error: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.createdBy !== req.user._id) {
      return res.status(403).json({
        message: "You cannot delete a task created by another Admin"
      });
    }

    await Task.deleteById(req.params.id);
    res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete task", error: error.message });
  }
};

const taskStatus = async (req, res) => {
  try {
    const [totalTasks, pendingTasks, inProgressTasks, completedTasks] = await Promise.all([
      Task.count(),
      Task.count({ status: "PENDING" }),
      Task.count({ status: "IN_PROGRESS" }),
      Task.count({ status: "COMPLETED" })
    ]);

    res.status(200).json({ totalTasks, pendingTasks, inProgressTasks, completedTasks });
  } catch (error) {
    res.status(500).json({
      message: "Failed to get task status",
      error: error.message
    });
  }
};

const getTasksByUser = async (req, res) => {
  try {
    const tasks = await Task.findMany({ assignedTo: req.params.userId });
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Failed to get user tasks", error: error.message });
  }
};

const getMyTasks = async (req, res) => {
  try {
    const { status, limit = 10 } = req.query;
    const tasks = await Task.findMany({
      status,
      assignedTo: req.user._id,
      limit: Number(limit),
      includeAssignee: true
    });

    res.status(200).json({
      message: "Your tasks fetched successfully",
      count: tasks.length,
      tasks
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch your tasks", error: error.message });
  }
};

const updateMyTaskStatus = async (req, res, status, message) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.assignedTo !== req.user._id) {
      return res.status(403).json({ message: "You cannot update another student's task" });
    }
    if (status === "IN_PROGRESS" && task.status !== "PENDING") {
      return res.status(400).json({ message: "Only pending tasks can be started" });
    }

    const updatedTask = await Task.updateById(req.params.id, { status });
    return res.status(200).json({ message, task: updatedTask });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const completeMyTask = (req, res) =>
  updateMyTaskStatus(req, res, "COMPLETED", "Task completed successfully");

const startMyTask = (req, res) =>
  updateMyTaskStatus(req, res, "IN_PROGRESS", "Task started successfully");

const getMyTaskSummary = async (req, res) => {
  try {
    const assignedTo = req.user._id;
    const [totalTasks, completedTasks, pendingTasks, inProgressTasks] = await Promise.all([
      Task.count({ assignedTo }),
      Task.count({ assignedTo, status: "COMPLETED" }),
      Task.count({ assignedTo, status: "PENDING" }),
      Task.count({ assignedTo, status: "IN_PROGRESS" })
    ]);

    res.status(200).json({ totalTasks, completedTasks, pendingTasks, inProgressTasks });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch task summary",
      error: error.message
    });
  }
};

const getRecentTasks = async (req, res) => {
  try {
    const tasks = await Task.findMany({ limit: 5 });
    res.status(200).json({ message: "Recent tasks fetched successfully", tasks });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch recent tasks",
      error: error.message
    });
  }
};

const getMyRecentTasks = async (req, res) => {
  try {
    const tasks = await Task.findMany({ assignedTo: req.user._id, limit: 5 });
    res.status(200).json({ message: "Your recent tasks fetched successfully", tasks });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch your recent tasks",
      error: error.message
    });
  }
};

module.exports = {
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
};
