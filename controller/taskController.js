const Task = require("../models/task");
const createTask = async (req, res) => {
  try {
    const task = await Task.create({
      ...req.body,
      createdBy: req.user._id
    });

    res.status(201).json({
      message: "Task created successfully",
      task
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create task",
      error: error.message
    });
  }
};
const getTasks = async (req, res) => {
  try {
    const { status, limit = 10 } = req.query;

    const filter = {};

    // Filter tasks based on status
    if (status) {
      filter.status = status;
    }

    const tasks = await Task.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .populate("assignedTo", "name email");

    res.status(200).json({
      message: "Tasks fetched successfully",
      count: tasks.length,
      tasks
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch tasks",
      error: error.message
    });
  }
};
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
  .populate("assignedTo", "name email role");

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({
      message: "Failed to get task",
      error: error.message
    });
  }
};
const updateTask = async (req, res) => {
  try {
    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedTask) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(500).json({
      message: "Failed to update task",
      error: error.message
    });
  }
};
const deleteTask = async (req, res) => {
  try {
    const taskId = req.params.id;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    if (task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You cannot delete a task created by another Admin"
      });
    }

    await Task.findByIdAndDelete(taskId);

    res.status(200).json({
      message: "Task deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete task",
      error: error.message
    });
  }
};
const taskStatus = (req, res) => {

  Promise.all([
    Task.countDocuments(),
    Task.countDocuments({ status: "PENDING" }),
    Task.countDocuments({ status: "IN_PROGRESS" }),
    Task.countDocuments({ status: "COMPLETED" })
  ])
  .then((results) => {

    const totalTasks = results[0];
    const pendingTasks = results[1];
    const inProgressTasks = results[2];
    const completedTasks = results[3];

    res.status(200).json({
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks
    });
  })
  .catch((error) => {

    res.status(500).json({
      message: "Failed to get task status",
      error: error.message
    });

  });

};
const getTasksByUser = async (req, res) => {
  try {
    const tasks = await Task.find({
      assignedTo: req.params.userId
    });

    res.status(200).json(tasks);

  } catch (error) {
    res.status(500).json({
      message: "Failed to get user tasks",
      error: error.message
    });
  }
};
// Add this function inside controller/taskController.js

const getMyTasks = async (req, res) => {
  try {
    const { status, limit = 10 } = req.query;

    const filter = {
      assignedTo: req.user._id
    };

    // Filter the student's own tasks
    if (status) {
      filter.status = status;
    }

    const tasks = await Task.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .populate("assignedTo", "name email role");

    res.status(200).json({
      message: "Your tasks fetched successfully",
      count: tasks.length,
      tasks
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch your tasks",
      error: error.message
    });
  }
};
const completeMyTask = async (req, res) => {
  try {
    // Get task ID from URL
    const taskId = req.params.id;

    // Find task
    const task = await Task.findById(taskId);

    // Check task exists
    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    // Check task ownership
    if (task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You cannot update another student's task"
      });
    }

    // Update status
    task.status = "COMPLETED";

    // Save changes
    await task.save();

    return res.status(200).json({
      message: "Task completed successfully",
      task: task
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};
const startMyTask = async (req, res) => {
  try {
    const taskId = req.params.id;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    if (task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You cannot update another student's task"
      });
    }

    if (task.status !== "PENDING") {
      return res.status(400).json({
        message: "Only pending tasks can be started"
      });
    }

    task.status = "IN_PROGRESS";

    await task.save();

    return res.status(200).json({
      message: "Task started successfully",
      task
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};
const getMyTaskSummary = async (req, res) => {
  try {
    const userId = req.user._id;

    const totalTasks = await Task.countDocuments({
      assignedTo: userId
    });

    const completedTasks = await Task.countDocuments({
      assignedTo: userId,
      status: "COMPLETED"
    });

    const pendingTasks = await Task.countDocuments({
      assignedTo: userId,
      status: "PENDING"
    });

    const inProgressTasks = await Task.countDocuments({
      assignedTo: userId,
      status: "IN_PROGRESS"
    });

    return res.status(200).json({
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch task summary",
      error: error.message
    });
  }
};
const getRecentTasks = async (req, res) => {
  try {
    const tasks = await Task.find()
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      message: "Recent tasks fetched successfully",
      tasks
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch recent tasks",
      error: error.message
    });
  }
};
const getMyRecentTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      assignedTo: req.user._id
    })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      message: "Your recent tasks fetched successfully",
      tasks
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch your recent tasks",
      error: error.message
    });
  }
};
module.exports = { createTask, getTasks, getTaskById, updateTask , deleteTask, taskStatus, getTasksByUser, getMyTasks, completeMyTask,startMyTask, getMyTaskSummary ,getRecentTasks,getMyRecentTasks}; 