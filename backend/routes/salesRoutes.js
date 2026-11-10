
const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const crypto = require("crypto");
const {
  authenticateToken,
} = require("../middleware/authMiddleware");
router.use(authenticateToken);

// Helper: convert currency to integer paise
const toPaise = (amount) => Math.round(Number(amount) * 100);

// POST: Create a new sale / invoice
router.post("/", async (req, res) => {
  const {
    customer_name,
    customer_phone,
    gst_rate,
    items
  } = req.body;

  // Validate customer details
  if (
    customer_name !== undefined &&
    customer_name !== null &&
    typeof customer_name !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid customer name."
    });
  }

  if (
    customer_phone !== undefined &&
    customer_phone !== null &&
    typeof customer_phone !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid customer phone."
    });
  }

  // Validate GST rate
  if (
    !Number.isFinite(Number(gst_rate)) ||
    Number(gst_rate) < 0 ||
    Number(gst_rate) > 100
  ) {
    return res.status(400).json({
      success: false,
      message: "GST rate must be between 0 and 100."
    });
  }

  // Validate invoice items
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Add at least one product to the bill."
    });
  }

  for (const item of items) {
    if (
      !Number.isInteger(item.product_id) ||
      item.product_id <= 0 ||
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Each item must have a valid product ID and quantity."
      });
    }
  }

  let connection;
  let transactionStarted = false;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    // Combine duplicate product entries
    const quantities = new Map();

    for (const item of items) {
      const id = item.product_id;
      quantities.set(id, (quantities.get(id) || 0) + item.quantity);
    }

    // Lock products in ID order to avoid conflicting stock updates
    const productMap = new Map();

    for (const id of [...quantities.keys()].sort((a, b) => a - b)) {
      const [rows] = await connection.execute(
        `SELECT id, name, sku, selling_price, stock_quantity
         FROM products
         WHERE id = ?
         FOR UPDATE`,
        [id]
      );

      if (rows.length === 0) {
        throw new Error(`Product ID ${id} was not found.`);
      }

      const product = rows[0];
      const required = quantities.get(id);
      const available = Number(product.stock_quantity);

      if (available < required) {
        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${available}, required: ${required}.`
        );
      }

      productMap.set(id, product);
    }

    // Calculate invoice using database selling prices
    let subtotalPaise = 0;

    const saleItems = items.map((item) => {
      const product = productMap.get(item.product_id);
      const unitPricePaise = toPaise(product.selling_price);
      const lineTotalPaise = unitPricePaise * item.quantity;

      subtotalPaise += lineTotalPaise;

      return {
        product_id: product.id,
        product_name: product.name,
        sku: product.sku,
        quantity: item.quantity,
        unit_price: unitPricePaise,
        line_total: lineTotalPaise
      };
    });

    const rate = Number(gst_rate);
    const gstPaise = Math.round(subtotalPaise * rate / 100);
    const grandTotalPaise = subtotalPaise + gstPaise;

    const subtotal = (subtotalPaise / 100).toFixed(2);
    const gstAmount = (gstPaise / 100).toFixed(2);
    const grandTotal = (grandTotalPaise / 100).toFixed(2);

    const invoiceNumber =
      `INV-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    // Save invoice
    const [saleResult] = await connection.execute(
      `INSERT INTO sales
       (invoice_number, customer_name, customer_phone,
        subtotal, gst_rate, gst_amount, grand_total)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        invoiceNumber,
        customer_name?.trim() || null,
        customer_phone?.trim() || null,
        subtotal,
        rate,
        gstAmount,
        grandTotal
      ]
    );

    const saleId = saleResult.insertId;

    // Save individual invoice items
    for (const item of saleItems) {
      await connection.execute(
        `INSERT INTO sale_items
         (sale_id, product_id, product_name, sku,
          quantity, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          saleId,
          item.product_id,
          item.product_name,
          item.sku,
          item.quantity,
          (item.unit_price / 100).toFixed(2),
          (item.line_total / 100).toFixed(2)
        ]
      );
    }

    // Reduce stock and record stock movements
    for (const [id, quantity] of quantities.entries()) {
      await connection.execute(
        `UPDATE products
         SET stock_quantity = stock_quantity - ?
         WHERE id = ?`,
        [quantity, id]
      );

      await connection.execute(
        `INSERT INTO stock_movements
         (product_id, movement_type, quantity, note)
         VALUES (?, 'OUT', ?, ?)`,
        [id, quantity, `Sale invoice ${invoiceNumber}`]
      );
    }

    await connection.commit();
    transactionStarted = false;

    res.status(201).json({
      success: true,
      message: "Invoice created successfully.",
      saleId,
      invoiceNumber,
      subtotal,
      gstRate: rate,
      gstAmount,
      grandTotal
    });

  } catch (error) {
    if (connection && transactionStarted) {
      await connection.rollback();
      transactionStarted = false;
    }

    console.error("Billing error:", error.message);

    const isBusinessError =
      error.message.includes("was not found") ||
      error.message.includes("Insufficient stock");

    res.status(isBusinessError ? 400 : 500).json({
      success: false,
      message: isBusinessError
        ? error.message
        : "Failed to create invoice."
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// GET: View all invoices
router.get("/", async (req, res) => {
  try {
    const [sales] = await pool.query(`
      SELECT
        id,
        invoice_number,
        customer_name,
        customer_phone,
        subtotal,
        gst_rate,
        gst_amount,
        grand_total,
        created_at
      FROM sales
      ORDER BY id DESC
    `);

    res.json({
      success: true,
      count: sales.length,
      data: sales
    });
  } catch (error) {
    console.error("Failed to fetch sales:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve invoices."
    });
  }
});

// GET: View one invoice and its items
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid invoice ID."
    });
  }

  try {
    const [sales] = await pool.execute(
      "SELECT * FROM sales WHERE id = ?",
      [Number(id)]
    );

    if (sales.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found."
      });
    }

    const [items] = await pool.execute(
      "SELECT * FROM sale_items WHERE sale_id = ?",
      [Number(id)]
    );

    res.json({
      success: true,
      data: {
        ...sales[0],
        items
      }
    });
  } catch (error) {
    console.error("Failed to fetch invoice:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve invoice."
    });
  }
});

module.exports = router;
//