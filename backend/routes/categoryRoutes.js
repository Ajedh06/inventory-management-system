
const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

// All category routes require login
router.use(authenticateToken);

// GET: Retrieve all categories (Admin and Salesman)
router.get("/", async (req, res) => {
  try {
    const [categories] = await pool.query(
      "SELECT id, name, created_at FROM categories ORDER BY name ASC"
    );

    res.json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    console.error("Failed to fetch categories:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve categories.",
    });
  }
});

// Only Admin can create, update or delete categories
router.use(requireAdmin);

// POST: Create a category
router.post("/", async (req, res) => {
  const { name } = req.body;

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: "Category name is required.",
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
      categoryId: result.insertId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This category already exists.",
      });
    }

    console.error("Failed to create category:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to create category.",
    });
  }
});

// PATCH: Update a category
router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid category ID.",
    });
  }

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid category name.",
    });
  }

  try {
    const [result] = await pool.execute(
      "UPDATE categories SET name = ? WHERE id = ?",
      [name.trim(), Number(id)]
    );

    if (result.affectedRows === 0) {
      const [rows] = await pool.execute(
        "SELECT id FROM categories WHERE id = ?",
        [Number(id)]
      );

      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Category not found.",
        });
      }
    }

    res.json({
      success: true,
      message: "Category updated successfully.",
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This category name already exists.",
      });
    }

    console.error("Failed to update category:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update category.",
    });
  }
});

// DELETE: Delete a category
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid category ID.",
    });
  }

  try {
    const [products] = await pool.execute(
      "SELECT id FROM products WHERE category_id = ? LIMIT 1",
      [Number(id)]
    );

    if (products.length > 0) {
      return res.status(409).json({
        success: false,
        message:
          "Cannot delete this category because products are assigned to it.",
      });
    }

    const [result] = await pool.execute(
      "DELETE FROM categories WHERE id = ?",
      [Number(id)]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    res.json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    console.error("Failed to delete category:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to delete category.",
    });
  }
});

module.exports = router;
