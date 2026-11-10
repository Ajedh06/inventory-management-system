
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

router.use(authenticateToken, requireAdmin);

// POST: Reset transaction data while preserving products and master data
router.post("/transactions", async (req, res) => {
  let connection;
  let transactionStarted = false;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    // Lock products in ID order before calculating stock.
    const [products] = await connection.query(
      "SELECT id, stock_quantity FROM products ORDER BY id FOR UPDATE"
    );

    // Calculate total purchased quantity for each product.
    const [purchases] = await connection.query(`
      SELECT product_id, SUM(quantity) AS total_quantity
      FROM purchase_items
      GROUP BY product_id
    `);

    // Calculate total sold quantity for each product.
    const [sales] = await connection.query(`
      SELECT product_id, SUM(quantity) AS total_quantity
      FROM sale_items
      GROUP BY product_id
    `);

    const purchasedMap = new Map(
      purchases.map((item) => [
        Number(item.product_id),
        Number(item.total_quantity),
      ])
    );

    const soldMap = new Map(
      sales.map((item) => [
        Number(item.product_id),
        Number(item.total_quantity),
      ])
    );

    // Restore stock to its pre-purchase/pre-sale level,
    // preserving the net effect of manual stock adjustments.
    for (const product of products) {
      const id = Number(product.id);
      const currentStock = Number(product.stock_quantity);
      const purchased = purchasedMap.get(id) || 0;
      const sold = soldMap.get(id) || 0;

      const restoredStock = currentStock - purchased + sold;

      if (!Number.isFinite(restoredStock) || restoredStock < 0) {
        throw new Error(
          `Invalid restored stock for product ID ${id}. Reset cancelled.`
        );
      }

      await connection.execute(
        "UPDATE products SET stock_quantity = ? WHERE id = ?",
        [restoredStock, id]
      );
    }

    // Delete child records before parent records.
    const [stockMovements] = await connection.query(
      "DELETE FROM stock_movements"
    );

    const [purchaseItems] = await connection.query(
      "DELETE FROM purchase_items"
    );

    const [purchaseRecords] = await connection.query(
      "DELETE FROM purchases"
    );

    const [saleItems] = await connection.query(
      "DELETE FROM sale_items"
    );

    const [saleRecords] = await connection.query(
      "DELETE FROM sales"
    );

    await connection.commit();
    transactionStarted = false;

    res.json({
      success: true,
      message: "Transaction data reset successfully.",
      preservedProducts: products.length,
      deleted: {
        stockMovements: stockMovements.affectedRows,
        purchaseItems: purchaseItems.affectedRows,
        purchases: purchaseRecords.affectedRows,
        saleItems: saleItems.affectedRows,
        sales: saleRecords.affectedRows,
      },
    });
  } catch (error) {
    if (connection && transactionStarted) {
      await connection.rollback();
      transactionStarted = false;
    }

    console.error("Reset transaction data error:", error.message);

    res.status(500).json({
      success: false,
      message: "Reset failed. No partial changes were saved.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

module.exports = router;
