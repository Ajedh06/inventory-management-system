
const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

// All stock routes require login and Admin access
router.use(authenticateToken, requireAdmin);

// GET: View all stock movements (Admin only)
router.get("/movements", async (req, res) => {
  try {
    const [movements] = await pool.query(`
      SELECT
        sm.id,
        sm.product_id,
        p.name AS product_name,
        p.sku,
        sm.movement_type,
        sm.quantity,
        sm.note,
        sm.created_at
      FROM stock_movements sm
      JOIN products p ON sm.product_id = p.id
      ORDER BY sm.created_at DESC, sm.id DESC
    `);

    res.json({
      success: true,
      count: movements.length,
      data: movements,
    });
  } catch (error) {
    console.error("Failed to fetch stock movements:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve stock history.",
    });
  }
});

// POST: Add stock IN or stock OUT (Admin only)
router.post("/movement", async (req, res) => {
  const { product_id, movement_type, quantity, note } = req.body;

  if (
    !Number.isInteger(Number(product_id)) ||
    Number(product_id) <= 0 ||
    !["IN", "OUT"].includes(movement_type) ||
    !Number.isInteger(Number(quantity)) ||
    Number(quantity) <= 0 ||
    typeof quantity === "boolean"
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid product, movement type and quantity.",
    });
  }

  if (note !== undefined && note !== null && typeof note !== "string") {
    return res.status(400).json({
      success: false,
      message: "Note must be text.",
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Lock product row while updating stock
    const [products] = await connection.execute(
      "SELECT id, stock_quantity FROM products WHERE id = ? FOR UPDATE",
      [Number(product_id)]
    );

    if (products.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const currentStock = Number(products[0].stock_quantity);
    const change = Number(quantity);

    let newStock;

    if (movement_type === "IN") {
      newStock = currentStock + change;
    } else {
      if (change > currentStock) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock. Available stock: ${currentStock}.`,
        });
      }

      newStock = currentStock - change;
    }

    // Update product stock
    await connection.execute(
      "UPDATE products SET stock_quantity = ? WHERE id = ?",
      [newStock, Number(product_id)]
    );

    // Record stock movement
    const [result] = await connection.execute(
      `INSERT INTO stock_movements
       (product_id, movement_type, quantity, note)
       VALUES (?, ?, ?, ?)`,
      [
        Number(product_id),
        movement_type,
        change,
        note ? note.trim() : null,
      ]
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      message:
        movement_type === "IN"
          ? "Stock added successfully."
          : "Stock removed successfully.",
      movementId: result.insertId,
      previousStock: currentStock,
      newStock,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Stock rollback failed:", rollbackError.message);
      }
    }

    console.error("Stock movement error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update stock.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

module.exports = router;
