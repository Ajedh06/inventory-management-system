
const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const {
  authenticateToken,
  requireAdmin
} = require("../middleware/authMiddleware");

router.use(authenticateToken);

// GET: View all suppliers
router.get("/", async (req, res) => {
  try {
    const [suppliers] = await pool.query(
      "SELECT * FROM suppliers ORDER BY id DESC"
    );

    res.json({
      success: true,
      data: suppliers
    });
  } catch (error) {
    console.error("Fetch suppliers error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve suppliers."
    });
  }
});

// POST: Add supplier (Admin only)
router.post("/", requireAdmin, async (req, res) => {
  const {
    supplier_name,
    contact_person,
    phone,
    email,
    address
  } = req.body;

  if (!supplier_name || typeof supplier_name !== "string" || !supplier_name.trim()) {
    return res.status(400).json({
      success: false,
      message: "Supplier name is required."
    });
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Invalid email address."
    });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO suppliers
       (supplier_name, contact_person, phone, email, address)
       VALUES (?, ?, ?, ?, ?)`,
      [
        supplier_name.trim(),
        contact_person?.trim() || null,
        phone?.trim() || null,
        email?.trim() || null,
        address?.trim() || null
      ]
    );

    res.status(201).json({
      success: true,
      message: "Supplier added successfully.",
      supplierId: result.insertId
    });
  } catch (error) {
    console.error("Add supplier error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to add supplier."
    });
  }
});

// PUT: Update supplier (Admin only)
router.put("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const {
    supplier_name,
    contact_person,
    phone,
    email,
    address
  } = req.body;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid supplier ID."
    });
  }

  if (!supplier_name || typeof supplier_name !== "string" || !supplier_name.trim()) {
    return res.status(400).json({
      success: false,
      message: "Supplier name is required."
    });
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Invalid email address."
    });
  }

  try {
    const [result] = await pool.execute(
      `UPDATE suppliers
       SET supplier_name = ?, contact_person = ?,
           phone = ?, email = ?, address = ?
       WHERE id = ?`,
      [
        supplier_name.trim(),
        contact_person?.trim() || null,
        phone?.trim() || null,
        email?.trim() || null,
        address?.trim() || null,
        Number(id)
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found."
      });
    }

    res.json({
      success: true,
      message: "Supplier updated successfully."
    });
  } catch (error) {
    console.error("Update supplier error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update supplier."
    });
  }
});

// DELETE: Remove supplier (Admin only)
router.delete("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid supplier ID."
    });
  }

  try {
    const [result] = await pool.execute(
      "DELETE FROM suppliers WHERE id = ?",
      [Number(id)]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found."
      });
    }

    res.json({
      success: true,
      message: "Supplier deleted successfully."
    });
  } catch (error) {
    console.error("Delete supplier error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to delete supplier."
    });
  }
});

module.exports = router;
