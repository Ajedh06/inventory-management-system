
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET /api/categories
// Retrieve all categories
router.get("/", async (req, res) => {
  try {
    const [categories] = await pool.query(
      "SELECT id, name, created_at FROM categories ORDER BY name ASC"
    );

    res.json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    console.error("Failed to fetch categories:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve categories."
    });
  }
});

// POST /api/categories
// Create a category
router.post("/", async (req, res) => {
  const { name } = req.body;

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: "Category name is required."
    });
  }

  try {
    const [result] = await pool.execute(
      "INSERT INTO categories (name) VALUES (?)",
      [name.trim()]
    );

    res.status(201).json({
      success: true,
      message: "Category created successfully.",
      categoryId: result.insertId
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This category already exists."
      });
    }

    console.error("Failed to create category:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to create category."
    });
  }
});

module.exports = router;
