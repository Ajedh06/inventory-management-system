
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();

// USER LOGIN
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required.",
      });
    }

    const [users] = await pool.query(
      `SELECT id, full_name, username, password_hash, role, is_active
       FROM users
       WHERE username = ?`,
      [username.trim().toLowerCase()]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const user = users[0];

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "JWT_SECRET is missing.",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        name: user.full_name,
        username: user.username,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error during login.",
    });
  }
});

// GET LOGGED-IN USER
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.query(
      `SELECT id, full_name, username, role, is_active
       FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (users.length === 0 || !users[0].is_active) {
      return res.status(404).json({
        success: false,
        message: "User not found or inactive.",
      });
    }

    const user = users[0];

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.full_name,
        username: user.username,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("User details error:", error.message);

    res.status(500).json({
      success: false,
      message: "Could not retrieve user details.",
    });
  }
});

module.exports = router;
