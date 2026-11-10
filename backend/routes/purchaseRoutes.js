
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

const {
  authenticateToken,
  requireAdmin
} = require("../middleware/authMiddleware");

router.use(authenticateToken);
router.use(requireAdmin);

// GET: View all purchases
router.get("/", async (req, res) => {
  try {
    const [purchases] = await pool.query(`
      SELECT
        p.*,
        s.supplier_name,
        COUNT(pi.id) AS total_items
      FROM purchases p
      JOIN suppliers s ON p.supplier_id = s.id
      LEFT JOIN purchase_items pi ON p.id = pi.purchase_id
      GROUP BY p.id
      ORDER BY p.id DESC
    `);

    res.json({
      success: true,
      data: purchases
    });
  } catch (error) {
    console.error("Fetch purchases error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve purchases."
    });
  }
});

// GET: View one purchase with its items
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid purchase ID."
    });
  }

  try {
    const [purchases] = await pool.execute(
      `SELECT p.*, s.supplier_name
       FROM purchases p
       JOIN suppliers s ON p.supplier_id = s.id
       WHERE p.id = ?`,
      [Number(id)]
    );

    if (purchases.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Purchase not found."
      });
    }

    const [items] = await pool.execute(
      `SELECT pi.*, pr.name AS product_name, pr.sku
       FROM purchase_items pi
       JOIN products pr ON pi.product_id = pr.id
       WHERE pi.purchase_id = ?`,
      [Number(id)]
    );

    res.json({
      success: true,
      data: {
        ...purchases[0],
        items
      }
    });
  } catch (error) {
    console.error("Fetch purchase details error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve purchase details."
    });
  }
});

// POST: Create purchase and increase stock
router.post("/", async (req, res) => {
  const {
    supplier_id,
    purchase_date,
    notes,
    items
  } = req.body;

  if (!Number.isInteger(Number(supplier_id)) || Number(supplier_id) <= 0) {
    return res.status(400).json({
      success: false,
      message: "A valid supplier is required."
    });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "At least one purchase item is required."
    });
  }

  if (
    !purchase_date ||
    !/^\d{4}-\d{2}-\d{2}$/.test(purchase_date) ||
    Number.isNaN(Date.parse(purchase_date))
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid purchase date is required."
    });
  }

  for (const item of items) {
    if (
      !Number.isInteger(Number(item.product_id)) ||
      Number(item.product_id) <= 0 ||
      !Number.isInteger(Number(item.quantity)) ||
      Number(item.quantity) <= 0 ||
      item.purchase_price === undefined ||
      item.purchase_price === null ||
      item.purchase_price === "" ||
      !Number.isFinite(Number(item.purchase_price)) ||
      Number(item.purchase_price) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Each item needs a valid product, positive quantity and non-negative purchase price."
      });
    }
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Check supplier
    const [suppliers] = await connection.execute(
      "SELECT id FROM suppliers WHERE id = ?",
      [Number(supplier_id)]
    );

    if (suppliers.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Supplier not found."
      });
    }

    const purchaseNumber =
      `PUR-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    let totalAmount = 0;

    for (const item of items) {
      const quantity = Number(item.quantity);
      const price = Number(item.purchase_price);
      totalAmount += quantity * price;
    }

    totalAmount = Number(totalAmount.toFixed(2));

    // Create purchase record
    const [purchaseResult] = await connection.execute(
      `INSERT INTO purchases
       (purchase_number, supplier_id, purchase_date, total_amount, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [
        purchaseNumber,
        Number(supplier_id),
        purchase_date,
        totalAmount,
        notes?.trim() || null
      ]
    );

    const purchaseId = purchaseResult.insertId;

    // Process each product
    for (const item of items) {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);
      const price = Number(item.purchase_price);
      const subtotal = Number((quantity * price).toFixed(2));

      // Lock product row to prevent concurrent stock updates
      const [products] = await connection.execute(
        `SELECT id, stock_quantity
         FROM products
         WHERE id = ?
         FOR UPDATE`,
        [productId]
      );

      if (products.length === 0) {
        throw new Error(`Product ID ${productId} not found.`);
      }

      // Save purchase item
      await connection.execute(
        `INSERT INTO purchase_items
         (purchase_id, product_id, quantity, purchase_price, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [purchaseId, productId, quantity, price, subtotal]
      );

      // Increase product stock
      await connection.execute(
        `UPDATE products
         SET stock_quantity = stock_quantity + ?
         WHERE id = ?`,
        [quantity, productId]
      );

      // Record stock movement
      await connection.execute(
        `INSERT INTO stock_movements
         (product_id, movement_type, quantity, note)
         VALUES (?, 'IN', ?, ?)`,
        [
          productId,
          quantity,
          `Purchase ${purchaseNumber}`
        ]
      );
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: "Purchase recorded and stock updated successfully.",
      purchaseId,
      purchaseNumber,
      totalAmount
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Create purchase error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to record purchase. No stock changes were saved."
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

module.exports = router;
