const User = require("../models/user");
const bcrypt = require("bcryptjs");

const createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, Email and Password are required" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: req.body.role || "Student"
    });

    res.status(201).json({
      message: "User created successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create user", error: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Failed to get users", error: error.message });
  }
};

const updateCurrentUser = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (!name) return res.status(400).json({ message: "Name is required" });

    const user = await User.updateById(req.user._id, { name });
    return res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update profile",
      error: error.message
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const deletedUser = await User.deleteById(req.params.id);
    if (!deletedUser) return res.status(404).json({ message: "User not found" });

    res.status(200).json({
      message: "User deleted successfully",
      deletedUser: {
        id: deletedUser._id,
        name: deletedUser.name,
        email: deletedUser.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete user", error: error.message });
  }
};

const setUserBlocked = async (req, res, isBlocked) => {
  try {
    const user = await User.updateById(req.params.id, { isBlocked });
    if (!user) return res.status(404).json({ message: "User not found" });

    return res.status(200).json({
      message: isBlocked ? "User blocked successfully" : "User unblocked successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isBlocked: user.isBlocked
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: isBlocked ? "Failed to block user" : "Failed to unblock user",
      error: error.message
    });
  }
};

const blockUser = (req, res) => setUserBlocked(req, res, true);
const unblockUser = (req, res) => setUserBlocked(req, res, false);

module.exports = {
  createUser,
  getAllUsers,
  updateCurrentUser,
  deleteUser,
  blockUser,
  unblockUser
};
