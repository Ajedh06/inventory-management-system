
const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

// All user management routes require Admin authentication.
router.use(authenticateToken, requireAdmin);

// GET ALL USERS
router.get("/", async (req, res) => {
  try {
    const [users] = await pool.query(
      `SELECT id, full_name, username, role, is_active, created_at
       FROM users
       ORDER BY id DESC`
    );

    res.json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error("Get users error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not load users.",
    });
  }
});

// ADD NEW USER
router.post("/", async (req, res) => {
  try {
    const { full_name, username, password, role } = req.body;

    if (!full_name?.trim() || !username?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, username and password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedUsername = username.trim().toLowerCase();
    const selectedRole = role || "salesman";

    if (!["admin", "salesman"].includes(selectedRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    const [existing] = await pool.query(
      "SELECT id FROM users WHERE username = ?",
      [normalizedUsername]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Username already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [result] = await pool.query(
      `INSERT INTO users
       (full_name, username, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, 1)`,
      [
        full_name.trim(),
        normalizedUsername,
        passwordHash,
        selectedRole,
      ]
    );

    res.status(201).json({
      success: true,
      message: "User created successfully.",
      userId: result.insertId,
    });
  } catch (error) {
    console.error("Create user error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not create user.",
    });
  }
});

// UPDATE USER
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, username, password, role } = req.body;

    const [existing] = await pool.query(
      "SELECT id FROM users WHERE id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const updates = [];
    const values = [];

    if (full_name !== undefined) {
      if (!full_name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty.",
        });
      }
      updates.push("full_name = ?");
      values.push(full_name.trim());
    }

    if (username !== undefined) {
      if (!username.trim()) {
        return res.status(400).json({
          success: false,
          message: "Username cannot be empty.",
        });
      }
      updates.push("username = ?");
      values.push(username.trim().toLowerCase());
    }

    if (password) {
      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must contain at least 8 characters.",
        });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      updates.push("password_hash = ?");
      values.push(passwordHash);
    }

    if (role !== undefined) {
      if (!["admin", "salesman"].includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user role.",
        });
      }
      updates.push("role = ?");
      values.push(role);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No changes provided.",
      });
    }

    values.push(id);

    await pool.query(
      `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
      values
    );

    res.json({
      success: true,
      message: "User updated successfully.",
    });
  } catch (error) {
    console.error("Update user error:", error.message);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Username already exists.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Could not update user.",
    });
  }
});

// ACTIVATE OR DEACTIVATE USER
router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    if (typeof is_active !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "is_active must be true or false.",
      });
    }

    if (Number(id) === Number(req.user.id) && !is_active) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    const [result] = await pool.query(
      "UPDATE users SET is_active = ? WHERE id = ?",
      [is_active ? 1 : 0, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    res.json({
      success: true,
      message: is_active
        ? "User activated successfully."
        : "User deactivated successfully.",
    });
  } catch (error) {
    console.error("User status error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not update user status.",
    });
  }
});

// DELETE USER (SOFT DELETE)
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (Number(id) === Number(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    const [result] = await pool.query(
      "UPDATE users SET is_active = 0 WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    res.json({
      success: true,
      message: "User deactivated successfully.",
    });
  } catch (error) {
    console.error("Delete user error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not deactivate user.",
    });
  }
});

module.exports = router;
d