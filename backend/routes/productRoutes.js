
const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

// All product routes require login
router.use(authenticateToken);

// GET: Retrieve all products
router.get("/", async (req, res) => {
  try {
    const [products] = await pool.query(`
      SELECT
        p.id, p.name, p.sku, p.category_id,
        c.name AS category_name,
        p.purchase_price, p.selling_price,
        p.stock_quantity, p.reorder_level
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.id DESC
    `);

    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Failed to fetch products:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve products.",
    });
  }
});

// POST: Add a new product (Admin and Salesman)
router.post("/", async (req, res) => {
  const {
    name, sku, category_id, purchase_price,
    selling_price, stock_quantity, reorder_level,
  } = req.body;

  const validNumber = (value) =>
    value !== undefined &&
    value !== null &&
    value !== "" &&
    Number.isFinite(Number(value)) &&
    Number(value) >= 0;

  const validInteger = (value) =>
    validNumber(value) && Number.isInteger(Number(value));

  if (
    typeof name !== "string" || !name.trim() ||
    typeof sku !== "string" || !sku.trim() ||
    !validNumber(selling_price) ||
    (purchase_price !== undefined && !validNumber(purchase_price)) ||
    (req.user.role === "admin" &&
      stock_quantity !== undefined &&
      !validInteger(stock_quantity)) ||
    (reorder_level !== undefined && !validInteger(reorder_level)) ||
    (category_id !== undefined &&
      category_id !== null &&
      category_id !== "" &&
      (!Number.isInteger(Number(category_id)) ||
        Number(category_id) <= 0))
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid product details.",
    });
  }

  const initialStock =
    req.user.role === "admin"
      ? stock_quantity === undefined ? 0 : Number(stock_quantity)
      : 0;

  try {
    const [result] = await pool.execute(
      `INSERT INTO products
        (name, sku, category_id, purchase_price,
         selling_price, stock_quantity, reorder_level)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        sku.trim(),
        category_id ? Number(category_id) : null,
        purchase_price === undefined ? 0 : Number(purchase_price),
        Number(selling_price),
        initialStock,
        reorder_level === undefined ? 5 : Number(reorder_level),
      ]
    );

    res.status(201).json({
      success: true,
      message: "Product added successfully.",
      productId: result.insertId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This SKU already exists.",
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        success: false,
        message: "The selected category does not exist.",
      });
    }

    console.error("Failed to add product:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to add product.",
    });
  }
});

// Only Admin can edit or delete products
router.use(requireAdmin);

// PATCH: Update all product details (Admin only)
router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const {
    name, sku, category_id, purchase_price,
    selling_price, stock_quantity, reorder_level,
  } = req.body;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID.",
    });
  }

  const updates = [];
  const values = [];

  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid product name.",
      });
    }
    updates.push("name = ?");
    values.push(name.trim());
  }

  if (sku !== undefined) {
    if (typeof sku !== "string" || !sku.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid SKU.",
      });
    }
    updates.push("sku = ?");
    values.push(sku.trim());
  }

  if (category_id !== undefined) {
    if (
      category_id !== null &&
      category_id !== "" &&
      (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid category.",
      });
    }
    updates.push("category_id = ?");
    values.push(
      category_id === null || category_id === ""
        ? null
        : Number(category_id)
    );
  }

  const validNonNegativeNumber = (value) =>
    value !== "" &&
    Number.isFinite(Number(value)) &&
    Number(value) >= 0;

  if (purchase_price !== undefined) {
    if (!validNonNegativeNumber(purchase_price)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid purchase price.",
      });
    }
    updates.push("purchase_price = ?");
    values.push(Number(purchase_price));
  }

  if (selling_price !== undefined) {
    if (!validNonNegativeNumber(selling_price)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid selling price.",
      });
    }
    updates.push("selling_price = ?");
    values.push(Number(selling_price));
  }

  if (stock_quantity !== undefined) {
    if (
      stock_quantity === "" ||
      !Number.isInteger(Number(stock_quantity)) ||
      Number(stock_quantity) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid stock quantity.",
      });
    }
    updates.push("stock_quantity = ?");
    values.push(Number(stock_quantity));
  }

  if (reorder_level !== undefined) {
    if (
      reorder_level === "" ||
      !Number.isInteger(Number(reorder_level)) ||
      Number(reorder_level) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid reorder level.",
      });
    }
    updates.push("reorder_level = ?");
    values.push(Number(reorder_level));
  }

  if (updates.length === 0) {
    return res.status(400).json({
      success: false,
      message: "No valid fields provided for update.",
    });
  }

  try {
    values.push(Number(id));

    const [result] = await pool.execute(
      `UPDATE products SET ${updates.join(", ")} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      const [rows] = await pool.execute(
        "SELECT id FROM products WHERE id = ?",
        [Number(id)]
      );

      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Product not found.",
        });
      }
    }

    res.json({
      success: true,
      message: "Product updated successfully.",
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This SKU already exists.",
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        success: false,
        message: "The selected category does not exist.",
      });
    }

    console.error("Failed to update product:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update product.",
    });
  }
});

// DELETE: Delete a product (Admin only)
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID.",
    });
  }

  try {
    const [result] = await pool.execute(
      "DELETE FROM products WHERE id = ?",
      [Number(id)]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.error("Failed to delete product:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to delete product.",
    });
  }
});

module.exports = router;
