// routes/auth.js

const express = require("express");
const router = express.Router();

const {
    loginUser,
    logoutUser,
    getCurrentUser
} = require("../controller/authController");

const { auth } = require("../middleware/authMiddleware");

router.post("/login", loginUser);

router.get("/me", auth, getCurrentUser);

router.post("/logout", auth, logoutUser);

module.exports = router;