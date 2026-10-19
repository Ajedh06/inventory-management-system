
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET /api/products - Retrieve all products
router.get("/", async (req, res) => {
  try {
    const [products] = await pool.query(`
      SELECT
        p.id,
        p.name,
        p.sku,
        p.category_id,
        c.name AS category_name,
        p.purchase_price,
        p.selling_price,
        p.stock_quantity,
        p.reorder_level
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
      message: "Failed to retrieve products",
    });
  }
});

router.post("/", async (req, res) => {
  const {
    name,
    sku,
    category_id,
    purchase_price,
    selling_price,
    stock_quantity,
    reorder_level,
  } = req.body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof sku !== "string" ||
    !sku.trim() ||
    selling_price === undefined ||
    !Number.isFinite(Number(selling_price)) ||
    Number(selling_price) < 0 ||
    (purchase_price !== undefined &&
      (!Number.isFinite(Number(purchase_price)) ||
        Number(purchase_price) < 0)) ||
    (stock_quantity !== undefined &&
      (!Number.isInteger(Number(stock_quantity)) ||
        Number(stock_quantity) < 0)) ||
    (reorder_level !== undefined &&
      (!Number.isInteger(Number(reorder_level)) ||
        Number(reorder_level) < 0)) ||
    (category_id !== undefined &&
      category_id !== null &&
      (!Number.isInteger(Number(category_id)) ||
        Number(category_id) <= 0))
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid product details.",
    });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO products
        (name, sku, category_id, purchase_price,
         selling_price, stock_quantity, reorder_level)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        sku.trim(),
        category_id || null,
        purchase_price ?? 0,
        selling_price,
        stock_quantity ?? 0,
        reorder_level ?? 5,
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
// PATCH /api/products/:id
// Update selected fields of a product
router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const { selling_price } = req.body;

  // Validate product ID
  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID."
    });
  }

  // For now, allow updating only the selling price
  if (
    selling_price === undefined ||
    !Number.isFinite(Number(selling_price)) ||
    Number(selling_price) < 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid selling_price."
    });
  }

  try {
    const [result] = await pool.execute(
      "UPDATE products SET selling_price = ? WHERE id = ?",
      [Number(selling_price), Number(id)]
    );

    if (result.affectedRows === 0) {
      const [rows] = await pool.execute(
        "SELECT id FROM products WHERE id = ?",
        [Number(id)]
      );

      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Product not found."
        });
      }
    }

    res.json({
      success: true,
      message: "Product price updated successfully."
    });
  } catch (error) {
    console.error("Failed to update product:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update product."
    });
  }
});


/* DELETE /api/products/:id */
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  // Validate product ID
  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID."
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
        message: "Product not found."
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully."
    });
  } catch (error) {
    console.error("Failed to delete product:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to delete product."
    });
  }
});


module.exports = router;
