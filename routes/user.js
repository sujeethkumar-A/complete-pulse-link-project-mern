// routes/user.js

const express = require("express");
const router = express.Router();

const {
    auth,
    authAdmin
} = require("../middleware/authMiddleware");

const {
    createUser,
    getAllUsers,
    updateCurrentUser,
    deleteUser,
    blockUser,
    unblockUser
} = require("../controller/userController");

router.post(
    "/createUser",
    auth,
    authAdmin,
    createUser
);

router.get(
    "/getAllUsers",
    auth,
    authAdmin,
    getAllUsers
);

router.put("/me", auth, updateCurrentUser);

router.delete(
    "/deleteUser/:id",
    auth,
    authAdmin,
    deleteUser
);

router.put(
    "/blockUser/:id",
    auth,
    authAdmin,
    blockUser
);
router.put("/unblockUser/:id", auth, authAdmin, unblockUser);

module.exports = router;