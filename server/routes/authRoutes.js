const express = require("express");
const { register, login, getMe, forgotPassword, resetPassword } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/auth/register", register);
router.post("/auth/login", login);
router.post("/auth/forgot-password", forgotPassword);
router.post("/auth/reset-password/:token", resetPassword);

// ראוטים מוגנים - דורשים טוקן תקין (מזהים את המשתמש דרך req.user.id)
router.get("/auth/me", authMiddleware, getMe);

module.exports = router;
