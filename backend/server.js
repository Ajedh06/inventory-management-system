
require("dotenv").config();

const categoryRoutes = require("./routes/categoryRoutes");
const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const stockRoutes = require("./routes/stockRoutes");
const salesRoutes = require("./routes/salesRoutes");
const authRoutes = require("./routes/authRoutes");
const supplierRoutes = require("./routes/supplierRoutes");
const userRoutes = require("./routes/userRoutes");
const resetRoutes = require("./routes/resetRoutes");
const purchaseRoutes = require("./routes/purchaseRoutes");
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/stock", stockRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/reset", resetRoutes);
app.get("/", (req, res) => {
  res.json({
    message: "Inventory Management API is running",
  });
});

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({
      status: "OK",
      database: "Connected",
    });
  } catch (error) {
    console.error("Health check failed:", error.message);
    res.status(500).json({
      status: "ERROR",
      database: "Disconnected",
    });
  }
});

async function startServer() {
  try {
    await pool.query("SELECT 1");
    console.log("MySQL connected successfully!");

    const port = process.env.PORT || 5000;

    app.listen(port, () => {
      console.log(`Server running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("MySQL connection failed:", error.message);
    process.exitCode = 1;
  }
}

startServer();
