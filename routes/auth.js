const express = require("express");
const router = express.Router();

const {
    showLogin,
    registerUser,
    loginUser,
    logoutUser,
    showRegister
} = require("../controllers/authController");

// Login Page
router.get("/login", showLogin);
router.get("/register", showRegister);

// Register User
router.post("/register", registerUser);

// Login User
router.post("/login", loginUser);

// Logout
router.get("/logout", logoutUser);

module.exports = router;
