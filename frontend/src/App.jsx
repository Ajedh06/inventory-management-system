
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
const [saving, setSaving] = useState(false);
const [formMessage, setFormMessage] = useState("");
const [editingProduct, setEditingProduct] = useState(null);
const [newCategoryName, setNewCategoryName] = useState("");
const [editingCategory, setEditingCategory] = useState(null);
const [categoryMessage, setCategoryMessage] = useState("");
const [categorySaving, setCategorySaving] = useState(false);
const [stockMovements, setStockMovements] = useState([]);
const [stockLoading, setStockLoading] = useState(false);
const [stockSaving, setStockSaving] = useState(false);
const [stockMessage, setStockMessage] = useState("");
const [stockForm, setStockForm] = useState({
  product_id: "",
  movement_type: "IN",
  quantity: "",
  note: ""
});

const [customerName, setCustomerName] = useState("");
const [customerPhone, setCustomerPhone] = useState("");
const [billingProductId, setBillingProductId] = useState("");
const [billingQuantity, setBillingQuantity] = useState("1");
const [cart, setCart] = useState([]);
const [gstRate, setGstRate] = useState("0");
const [billingSaving, setBillingSaving] = useState(false);
const [billingMessage, setBillingMessage] = useState("");
const [lastInvoice, setLastInvoice] = useState(null);
const [salesHistory, setSalesHistory] = useState([]);
const [salesLoading, setSalesLoading] = useState(false);

const [form, setForm] = useState({
  name: "",
  sku: "",
  category_id: "",
  purchase_price: "",
  selling_price: "",
  stock_quantity: "",
  reorder_level: "5",
});

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/products"
        );

        if (!response.ok) {
          throw new Error("Could not load products");
        }

        const result = await response.json();
        setProducts(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
async function fetchCategories() {
  try {
    const response = await fetch("http://localhost:5000/api/categories");

    if (!response.ok) {
      throw new Error("Could not load categories");
    }

    const result = await response.json();
    setCategories(result.data);
  } catch (err) {
    console.error("Category loading error:", err);
  } finally {
    setCategoriesLoading(false);
  }
}
    fetchProducts();
    fetchCategories();
  }, []);
async function handleAddProduct(event) {
  event.preventDefault();
  setSaving(true);
  setFormMessage("");

  try {
    const response = await fetch(
      "http://localhost:5000/api/products",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          category_id: form.category_id
            ? Number(form.category_id)
            : null,
          purchase_price: Number(form.purchase_price),
          selling_price: Number(form.selling_price),
          stock_quantity: Number(form.stock_quantity),
          reorder_level: Number(form.reorder_level),
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to add product");
    }

    setFormMessage("Product added successfully!");
    setForm({
      name: "",
      sku: "",
      category_id: "",
      purchase_price: "",
      selling_price: "",
      stock_quantity: "",
      reorder_level: "5",
    });
    setShowAddForm(false);

    const productsResponse = await fetch(
      "http://localhost:5000/api/products"
    );
    const productsResult = await productsResponse.json();
    setProducts(productsResult.data);
  } catch (err) {
    setFormMessage(err.message);
  } finally {
    setSaving(false);
  }
}
  async function handleEditProduct(event) {
    event.preventDefault();
    if (!editingProduct) return;
    setSaving(true);
    setFormMessage("");
    try {
      const response = await fetch(`http://localhost:5000/api/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selling_price: Number(editingProduct.selling_price),
          stock_quantity: Number(editingProduct.stock_quantity),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to update product");

      const productsResponse = await fetch("http://localhost:5000/api/products");
      const productsResult = await productsResponse.json();
      if (!productsResponse.ok) throw new Error("Product updated, but the table could not refresh.");

      setProducts(productsResult.data);
      setEditingProduct(null);
      setFormMessage("Product updated successfully!");
    } catch (err) {
      setFormMessage(err.message || "Failed to update product");
    } finally {
      setSaving(false);
    }
  }

  async function refreshCategories() {
    const response = await fetch("http://localhost:5000/api/categories");
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Could not load categories.");
    setCategories(result.data || []);
  }

  async function handleAddCategory(event) {
    event.preventDefault();
    if (!newCategoryName.trim()) return;
    setCategorySaving(true);
    setCategoryMessage("");
    try {
      const response = await fetch("http://localhost:5000/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName.trim() })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to add category.");
      await refreshCategories();
      setNewCategoryName("");
      setCategoryMessage("Category added successfully!");
    } catch (err) {
      setCategoryMessage(err.message);
    } finally {
      setCategorySaving(false);
    }
  }

  async function handleEditCategory(event) {
    event.preventDefault();
    if (!editingCategory || !editingCategory.name.trim()) return;
    setCategorySaving(true);
    setCategoryMessage("");
    try {
      const response = await fetch(`http://localhost:5000/api/categories/${editingCategory.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingCategory.name.trim() })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to update category.");
      await refreshCategories();
      setEditingCategory(null);
      setCategoryMessage("Category updated successfully!");
    } catch (err) {
      setCategoryMessage(err.message);
    } finally {
      setCategorySaving(false);
    }
  }

  async function handleDeleteCategory(category) {
    const confirmed = window.confirm(`Are you sure you want to delete the category ${category.name}?`);
    if (!confirmed) return;
    setCategoryMessage("");
    try {
      const response = await fetch(`http://localhost:5000/api/categories/${category.id}`, {
        method: "DELETE"
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to delete category.");
      setCategories((current) => current.filter((item) => item.id !== category.id));
      setCategoryMessage("Category deleted successfully!");
    } catch (err) {
      setCategoryMessage(err.message);
    }
  }

  async function refreshProducts() {
    const response = await fetch("http://localhost:5000/api/products");
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Could not load products.");
    setProducts(result.data || []);
  }

  async function refreshStockMovements() {
    setStockLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/stock/movements");
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not load stock history.");
      setStockMovements(result.data || []);
    } catch (err) {
      setStockMessage(err.message || "Could not load stock history.");
    } finally {
      setStockLoading(false);
    }
  }

  async function handleStockMovement(event) {
    event.preventDefault();
    setStockSaving(true);
    setStockMessage("");
    try {
      const response = await fetch("http://localhost:5000/api/stock/movement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: Number(stockForm.product_id),
          movement_type: stockForm.movement_type,
          quantity: Number(stockForm.quantity),
          note: stockForm.note.trim()
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Stock movement failed.");

      setStockMessage(`${result.message} New stock: ${result.newStock}`);
      setStockForm((current) => ({ ...current, quantity: "", note: "" }));
      await Promise.all([refreshProducts(), refreshStockMovements()]);
    } catch (err) {
      setStockMessage(err.message || "Stock movement failed.");
    } finally {
      setStockSaving(false);
    }
  }

  useEffect(() => {
    if (activePage === "Stock Management") {
      refreshStockMovements();
    }
  }, [activePage]);

  function addBillingItem(event) {
    event.preventDefault();
    const product = products.find(
      (item) => Number(item.id) === Number(billingProductId)
    );
    const quantity = Number(billingQuantity);

    if (!product) {
      setBillingMessage("Please select a product.");
      return;
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      setBillingMessage("Enter a valid quantity.");
      return;
    }

    const alreadyInCart = cart
      .filter((item) => Number(item.product_id) === Number(product.id))
      .reduce((total, item) => total + item.quantity, 0);

    if (alreadyInCart + quantity > Number(product.stock_quantity)) {
      setBillingMessage(
        `Only ${product.stock_quantity - alreadyInCart} more unit(s) of ${product.name} available.`
      );
      return;
    }

    setCart((current) => {
      const existing = current.find(
        (item) => Number(item.product_id) === Number(product.id)
      );
      if (existing) {
        return current.map((item) =>
          Number(item.product_id) === Number(product.id)
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...current,
        {
          product_id: Number(product.id),
          name: product.name,
          sku: product.sku,
          unit_price: Number(product.selling_price),
          quantity
        }
      ];
    });

    setBillingProductId("");
    setBillingQuantity("1");
    setBillingMessage("");
  }

  function updateCartQuantity(productId, nextQuantity) {
    const quantity = Number(nextQuantity);
    const product = products.find(
      (item) => Number(item.id) === Number(productId)
    );

    if (!product || !Number.isInteger(quantity) || quantity < 1) return;

    setCart((current) =>
      current.map((item) =>
        Number(item.product_id) === Number(productId)
          ? { ...item, quantity: Math.min(quantity, Number(product.stock_quantity)) }
          : item
      )
    );
  }

  async function refreshSalesHistory() {
    setSalesLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/sales");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Could not load sales history.");
      }
      setSalesHistory(result.data || []);
    } catch (err) {
      setBillingMessage(err.message || "Could not load sales history.");
    } finally {
      setSalesLoading(false);
    }
  }

  async function handleCreateInvoice(event) {
    event.preventDefault();
    if (cart.length === 0) {
      setBillingMessage("Add at least one product to the bill.");
      return;
    }

    setBillingSaving(true);
    setBillingMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim(),
          gst_rate: Number(gstRate),
          items: cart.map((item) => ({
            product_id: Number(item.product_id),
            quantity: Number(item.quantity)
          }))
        })
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Could not create invoice.");
      }

      setLastInvoice(result);
      setBillingMessage(`Invoice ${result.invoiceNumber} created successfully.`);
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setBillingProductId("");
      setBillingQuantity("1");
      await Promise.all([refreshProducts(), refreshSalesHistory()]);
    } catch (err) {
      setBillingMessage(err.message || "Could not create invoice.");
    } finally {
      setBillingSaving(false);
    }
  }

  useEffect(() => {
    if (activePage === "Billing" || activePage === "Sales") {
      refreshSalesHistory();
    }
  }, [activePage]);

  // Dashboard statistics calculated from the products and categories loaded from MySQL.
  const lowStockCount = products.filter((product) =>
    Number(product.stock_quantity) <= Number(product.reorder_level)
  ).length;

  const inventoryValue = products.reduce((total, product) =>
    total + Number(product.purchase_price || 0) * Number(product.stock_quantity || 0), 0
  );

  const formatCurrency = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;

  const menuItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "Products", icon: "□" },
    { name: "Categories", icon: "▤" },
    { name: "Stock Management", icon: "▥" },
    { name: "Billing", icon: "▧" },
    { name: "Sales", icon: "↗" },
    { name: "Users", icon: "♙" },
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">I</div>
          <div>
            <h2>InvenTrack</h2>
            <p>Inventory Management</p>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <p>System Admin</p>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="breadcrumb">
              Workspace / {activePage}
            </p>
            <h1>{activePage}</h1>
          </div>

          <div className="profile">
            <span className="status-dot"></span>
            Admin workspace
          </div>
        </header>

        <section className="content">
          {activePage === "Dashboard" && (
            <>
              <div className="welcome">
                <div>
                  <p className="eyebrow">INVENTORY OVERVIEW</p>
                  <h2>Welcome back, Administrator 👋</h2>
                  <p>
                    Manage your products, stock and business operations.
                  </p>
                </div>
                <div className="welcome-icon">▦</div>
              </div>

              <div className="stats">
                <div className="stat-card">
                  <div className="stat-icon purple">▣</div>
                  <p>Total Products</p>
                  <h2>
                    {loading ? "..." : error ? "!" : products.length}
                  </h2>
                  <span>
                    {error
                      ? error
                      : loading
                      ? "Loading products..."
                      : "Products in your database"}
                  </span>
                </div>

                <div className="stat-card">
                  <div className="stat-icon blue">▤</div>
                  <p>Total Categories</p>
                  <h2>{categoriesLoading ? "..." : categories.length}</h2>
                  <span>{categoriesLoading ? "Loading categories..." : "Categories in your database"}</span>
                </div>

                <div className="stat-card">
                  <div className="stat-icon orange">⚠</div>
                  <p>Low Stock Items</p>
                  <h2>{loading ? "..." : lowStockCount}</h2>
                  <span>{loading ? "Calculating stock levels..." : "Products at or below reorder level"}</span>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green">₹</div>
                  <p>Inventory Value</p>
                  <h2>{loading ? "..." : formatCurrency(inventoryValue)}</h2>
                  <span>Based on purchase price × available stock</span>
                </div>
              </div>

              <div className="section-heading">
                <div>
                  <h2>Quick Actions</h2>
                  <p>Choose where you want to get started.</p>
                </div>
              </div>

              <div className="quick-actions">
                <button onClick={() => { setActivePage("Products"); setShowAddForm(true); }}>
                  <span className="action-icon purple">＋</span>
                  <strong>Manage Products</strong>
                  <span>Add and update inventory items</span>
                </button>

                <button onClick={() => setActivePage("Categories")}>
                  <span className="action-icon blue">▤</span>
                  <strong>Manage Categories</strong>
                  <span>Organize your product catalog</span>
                </button>

                <button onClick={() => setActivePage("Billing")}>
                  <span className="action-icon green">▧</span>
                  <strong>Create a Bill</strong>
                  <span>Prepare customer sales bills</span>
                </button>
              </div>

              <div className="notice">
                <span>ⓘ</span>
                <div>
                  <strong>Dashboard preview</strong>
                  <p>
                    Dashboard statistics are calculated from your current product and category data.
                    Billing, sales reports and authentication will be added step by step.
                  </p>
                </div>
              </div>
            </>
          )}

          {activePage === "Products" && (
            <div className="products-panel">
 
              <div className="products-header">
                <div>
                  <h2>All Products</h2>
                  <p>Products stored in your inventory database.</p>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                  <span className="product-count">
                    {loading ? "Loading..." : `${products.length} products`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setFormMessage("");
                      setShowAddForm((previous) => !previous);
                    }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      visibility: "visible",
                      opacity: 1,
                      background: "#5c50e8",
                      color: "#ffffff",
                      padding: "12px 16px",
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                      minHeight: "42px",
                    }}
                  >
                    {showAddForm ? "Cancel" : "+ Add Product"}
                  </button>
                </div>
              </div>

              {editingProduct && (
                <form className="add-product-form" onSubmit={handleEditProduct}>
                  <h3>Edit Product: {editingProduct.name}</h3>
                  <div className="form-grid">
                    <label>
                      Selling Price
                      <input type="number" min="0" step="0.01" required
                        value={editingProduct.selling_price}
                        onChange={(e) => setEditingProduct({ ...editingProduct, selling_price: e.target.value })}
                      />
                    </label>
                    <label>
                      Stock Quantity
                      <input type="number" min="0" step="1" required
                        value={editingProduct.stock_quantity}
                        onChange={(e) => setEditingProduct({ ...editingProduct, stock_quantity: e.target.value })}
                      />
                    </label>
                  </div>
                  {formMessage && <p className="form-message">{formMessage}</p>}
                  <button className="add-product-button" type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                  <button type="button" onClick={() => { setEditingProduct(null); setFormMessage(""); }}
                    style={{ marginLeft: "10px" }}>
                    Cancel
                  </button>
                </form>
              )}

              {showAddForm && (
  <form className="add-product-form" onSubmit={handleAddProduct}>
    <h3>Add New Product</h3>

    <div className="form-grid">
      <label>
        Product Name *
        <input
          required
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />
      </label>

      <label>
        SKU *
        <input
          required
          value={form.sku}
          onChange={(e) =>
            setForm({ ...form, sku: e.target.value })
          }
        />
      </label>

      <label>
  Category
  <select
    value={form.category_id}
    onChange={(e) =>
      setForm({ ...form, category_id: e.target.value })
    }
  >
    <option value="">
      {categoriesLoading
        ? "Loading categories..."
        : "Select a category"}
    </option>

    {categories.map((category) => (
      <option key={category.id} value={category.id}>
        {category.name}
      </option>
    ))}
  </select>
</label>

      <label>
        Purchase Price *
        <input
          required
          type="number"
          min="0"
          step="0.01"
          value={form.purchase_price}
          onChange={(e) =>
            setForm({ ...form, purchase_price: e.target.value })
          }
        />
      </label>

      <label>
        Selling Price *
        <input
          required
          type="number"
          min="0"
          step="0.01"
          value={form.selling_price}
          onChange={(e) =>
            setForm({ ...form, selling_price: e.target.value })
          }
        />
      </label>

      <label>
        Stock Quantity *
        <input
          required
          type="number"
          min="0"
          step="1"
          value={form.stock_quantity}
          onChange={(e) =>
            setForm({ ...form, stock_quantity: e.target.value })
          }
        />
      </label>

      <label>
        Reorder Level
        <input
          type="number"
          min="0"
          step="1"
          value={form.reorder_level}
          onChange={(e) =>
            setForm({ ...form, reorder_level: e.target.value })
          }
        />
      </label>
    </div>

    {formMessage && (
      <p className="form-message">{formMessage}</p>
    )}

    <button
      className="add-product-button"
      type="submit"
      disabled={saving}
    >
      {saving ? "Saving..." : "Save Product"}
    </button>
  </form>
)}




              {formMessage && !showAddForm && (
                <p className="form-message">{formMessage}</p>
              )}

              {loading ? (
                <p className="table-message">Loading products...</p>
              ) : error ? (
                <p className="table-message error-message">
                  {error}
                </p>
              ) : products.length === 0 ? (
                <p className="table-message">No products found.</p>
              ) : (
                <div className="table-wrapper">
                  <table className="products-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>SKU</th>
                        <th>Category</th>
                        <th>Selling Price</th>
                        <th>Stock</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {products.map((product) => (
                        <tr key={product.id}>
                          <td className="product-name">
                            {product.name}
                          </td>
                          <td>{product.sku}</td>
                          <td>
                            {product.category_name || "Uncategorized"}
                          </td>
                          <td>
                            ₹
                            {Number(product.selling_price).toLocaleString(
                              "en-IN"
                            )}
                          </td>
                          <td>
                            <span className="stock-badge">
                              {product.stock_quantity}
                            </span>
                          </td>
                          <td>
  <button
    type="button"
    className="edit-button"
    onClick={() => {
      setFormMessage("");
      setShowAddForm(false);
      setEditingProduct({
        ...product,
        selling_price: String(product.selling_price),
        stock_quantity: String(product.stock_quantity),
      });
    }}
  >
    Edit
  </button>

  <button
    type="button"
    className="delete-button"
    onClick={async () => {
      const confirmed = window.confirm(
        `Are you sure you want to delete ${product.name}?`
      );

      if (!confirmed) return;

      try {
        const response = await fetch(
          `http://localhost:5000/api/products/${product.id}`,
          { method: "DELETE" }
        );

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            result.message ||
              (response.status === 404
                ? "Delete API route not found. Add DELETE /api/products/:id in the backend."
                : "Failed to delete product")
          );
        }

        setProducts((current) =>
          current.filter((item) => item.id !== product.id)
        );
        setFormMessage(`${product.name} deleted successfully.`);
      } catch (err) {
        setFormMessage(err.message);
      }
    }}
  >
    Delete
  </button>
</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activePage === "Categories" && (
            <div className="products-panel">
              <div className="products-header">
                <div>
                  <h2>All Categories</h2>
                  <p>Organize your products into categories.</p>
                </div>
                <span className="product-count">{categoriesLoading ? "Loading..." : `${categories.length} categories`}</span>
              </div>

              <form className="add-product-form" onSubmit={handleAddCategory}>
                <h3>Add New Category</h3>
                <div className="form-grid">
                  <label>
                    Category Name *
                    <input
                      type="text"
                      required
                      placeholder="Example: Electronics"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                    />
                  </label>
                </div>
                <button className="add-product-button" type="submit" disabled={categorySaving}>
                  {categorySaving ? "Saving..." : "Add Category"}
                </button>
              </form>

              {editingCategory && (
                <form className="add-product-form" onSubmit={handleEditCategory}>
                  <h3>Edit Category</h3>
                  <div className="form-grid">
                    <label>
                      Category Name *
                      <input
                        type="text"
                        required
                        value={editingCategory.name}
                        onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                      />
                    </label>
                  </div>
                  <button className="add-product-button" type="submit" disabled={categorySaving}>
                    {categorySaving ? "Saving..." : "Save Changes"}
                  </button>
                  <button type="button" onClick={() => setEditingCategory(null)} style={{ marginLeft: "10px" }}>
                    Cancel
                  </button>
                </form>
              )}

              {categoryMessage && <p className="form-message">{categoryMessage}</p>}

              {categoriesLoading ? (
                <p className="table-message">Loading categories...</p>
              ) : categories.length === 0 ? (
                <p className="table-message">No categories found. Add your first category above.</p>
              ) : (
                <div className="table-wrapper">
                  <table className="products-table">
                    <thead>
                      <tr><th>ID</th><th>Category Name</th><th>Created At</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {categories.map((category) => (
                        <tr key={category.id}>
                          <td>{category.id}</td>
                          <td className="product-name">{category.name}</td>
                          <td>{category.created_at ? new Date(category.created_at).toLocaleDateString("en-IN") : "—"}</td>
                          <td>
                            <button type="button" className="edit-button" onClick={() => { setCategoryMessage(""); setEditingCategory({ id: category.id, name: category.name }); }}>
                              Edit
                            </button>
                            <button type="button" className="delete-button" onClick={() => handleDeleteCategory(category)}>
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activePage === "Stock Management" && (
            <div className="products-panel">
              <div className="products-header">
                <div>
                  <h2>Stock Management</h2>
                  <p>Add incoming stock, record outgoing stock and review movement history.</p>
                </div>
                <span className="product-count">{products.length} products</span>
              </div>

              <form className="add-product-form" onSubmit={handleStockMovement}>
                <h3>Record Stock Movement</h3>
                <div className="form-grid">
                  <label>
                    Select Product *
                    <select
                      required
                      value={stockForm.product_id}
                      onChange={(e) => setStockForm({ ...stockForm, product_id: e.target.value })}
                    >
                      <option value="">Choose a product</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} — Current stock: {product.stock_quantity}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Movement Type *
                    <select
                      value={stockForm.movement_type}
                      onChange={(e) => setStockForm({ ...stockForm, movement_type: e.target.value })}
                    >
                      <option value="IN">Stock In (Add)</option>
                      <option value="OUT">Stock Out (Remove)</option>
                    </select>
                  </label>
                  <label>
                    Quantity *
                    <input
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={stockForm.quantity}
                      onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })}
                      placeholder="Enter quantity"
                    />
                  </label>
                  <label>
                    Reason / Note
                    <input
                      type="text"
                      maxLength="255"
                      value={stockForm.note}
                      onChange={(e) => setStockForm({ ...stockForm, note: e.target.value })}
                      placeholder="Example: New stock purchase"
                    />
                  </label>
                </div>
                {stockForm.product_id && (
                  <p className="table-message">
                    Current stock: <strong>{products.find((item) => Number(item.id) === Number(stockForm.product_id))?.stock_quantity ?? "—"}</strong> units
                  </p>
                )}
                {stockMessage && <p className="form-message">{stockMessage}</p>}
                <button className="add-product-button" type="submit" disabled={stockSaving || products.length === 0}>
                  {stockSaving ? "Saving..." : stockForm.movement_type === "IN" ? "Add Stock" : "Remove Stock"}
                </button>
              </form>

              <div className="section-heading" style={{ marginTop: "28px" }}>
                <div>
                  <h2>Current Stock Levels</h2>
                  <p>Live quantities from your products database.</p>
                </div>
              </div>
              {products.length === 0 ? (
                <p className="table-message">No products available.</p>
              ) : (
                <div className="table-wrapper">
                  <table className="products-table">
                    <thead><tr><th>Product</th><th>SKU</th><th>Current Stock</th><th>Reorder Level</th><th>Status</th></tr></thead>
                    <tbody>
                      {products.map((product) => {
                        const isLow = Number(product.stock_quantity) <= Number(product.reorder_level);
                        return (
                          <tr key={product.id}>
                            <td className="product-name">{product.name}</td>
                            <td>{product.sku}</td>
                            <td>{product.stock_quantity}</td>
                            <td>{product.reorder_level}</td>
                            <td><span className="stock-badge">{isLow ? "Low stock" : "In stock"}</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="section-heading" style={{ marginTop: "28px" }}>
                <div>
                  <h2>Stock Movement History</h2>
                  <p>Record of stock added and removed.</p>
                </div>
                <button type="button" onClick={refreshStockMovements}>Refresh History</button>
              </div>
              {stockLoading ? (
                <p className="table-message">Loading stock history...</p>
              ) : stockMovements.length === 0 ? (
                <p className="table-message">No stock movements recorded yet.</p>
              ) : (
                <div className="table-wrapper">
                  <table className="products-table">
                    <thead><tr><th>Date</th><th>Product</th><th>SKU</th><th>Movement</th><th>Quantity</th><th>Note</th></tr></thead>
                    <tbody>
                      {stockMovements.map((movement) => (
                        <tr key={movement.id}>
                          <td>{movement.created_at ? new Date(movement.created_at).toLocaleString("en-IN") : "—"}</td>
                          <td className="product-name">{movement.product_name}</td>
                          <td>{movement.sku}</td>
                          <td>{movement.movement_type === "IN" ? "Stock In" : "Stock Out"}</td>
                          <td>{movement.movement_type === "IN" ? "+" : "−"}{movement.quantity}</td>
                          <td>{movement.note || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activePage === "Billing" && (
            <div className="products-panel">
              <div className="products-header">
                <div>
                  <h2>Create Invoice</h2>
                  <p>Add products, enter customer details and calculate GST.</p>
                </div>
                <span className="product-count">{cart.length} cart item(s)</span>
              </div>

              <form className="add-product-form" onSubmit={addBillingItem}>
                <h3>Add Product to Bill</h3>
                <div className="form-grid">
                  <label>
                    Select Product *
                    <select
                      required
                      value={billingProductId}
                      onChange={(e) => setBillingProductId(e.target.value)}
                    >
                      <option value="">Choose a product</option>
                      {products.map((product) => (
                        <option
                          key={product.id}
                          value={product.id}
                          disabled={Number(product.stock_quantity) <= 0}
                        >
                          {product.name} — ₹{Number(product.selling_price).toFixed(2)} — Stock: {product.stock_quantity}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Quantity *
                    <input
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={billingQuantity}
                      onChange={(e) => setBillingQuantity(e.target.value)}
                    />
                  </label>
                </div>
                <button className="add-product-button" type="submit">
                  Add to Cart
                </button>
              </form>

              <form className="add-product-form" onSubmit={handleCreateInvoice}>
                <h3>Customer Details</h3>
                <div className="form-grid">
                  <label>
                    Customer Name
                    <input
                      type="text"
                      maxLength="150"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Customer name"
                    />
                  </label>
                  <label>
                    Customer Phone
                    <input
                      type="tel"
                      maxLength="20"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Phone number"
                    />
                  </label>
                  <label>
                    GST Rate (%)
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      required
                      value={gstRate}
                      onChange={(e) => setGstRate(e.target.value)}
                    />
                  </label>
                </div>

                <div className="section-heading" style={{ marginTop: "24px" }}>
                  <div>
                    <h2>Bill Items</h2>
                    <p>Review products and quantities before creating the invoice.</p>
                  </div>
                </div>

                {cart.length === 0 ? (
                  <p className="table-message">Your cart is empty. Add a product above.</p>
                ) : (
                  <div className="table-wrapper">
                    <table className="products-table">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>SKU</th>
                          <th>Unit Price</th>
                          <th>Quantity</th>
                          <th>Line Total</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cart.map((item) => (
                          <tr key={item.product_id}>
                            <td className="product-name">{item.name}</td>
                            <td>{item.sku}</td>
                            <td>{formatCurrency(item.unit_price)}</td>
                            <td>
                              <input
                                aria-label={`Quantity for ${item.name}`}
                                type="number"
                                min="1"
                                max={products.find((p) => Number(p.id) === Number(item.product_id))?.stock_quantity ?? 1}
                                value={item.quantity}
                                onChange={(e) => updateCartQuantity(item.product_id, e.target.value)}
                                style={{ width: "80px" }}
                              />
                            </td>
                            <td>{formatCurrency(item.unit_price * item.quantity)}</td>
                            <td>
                              <button
                                type="button"
                                className="delete-button"
                                onClick={() => setCart((current) =>
                                  current.filter((entry) => entry.product_id !== item.product_id)
                                )}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div style={{ maxWidth: "360px", marginLeft: "auto", marginTop: "20px" }}>
                  {(() => {
                    const subtotal = cart.reduce(
                      (sum, item) => sum + item.unit_price * item.quantity, 0
                    );
                    const gst = subtotal * (Number(gstRate) || 0) / 100;
                    return (
                      <div className="add-product-form">
                        <p>Subtotal: <strong>{formatCurrency(subtotal)}</strong></p>
                        <p>GST ({Number(gstRate) || 0}%): <strong>{formatCurrency(gst)}</strong></p>
                        <h3>Grand Total: {formatCurrency(subtotal + gst)}</h3>
                      </div>
                    );
                  })()}
                </div>

                {billingMessage && <p className="form-message">{billingMessage}</p>}

                <button
                  className="add-product-button"
                  type="submit"
                  disabled={billingSaving || cart.length === 0}
                >
                  {billingSaving ? "Creating Invoice..." : "Generate Invoice"}
                </button>
              </form>

              {lastInvoice && (
                <div className="add-product-form">
                  <h3>Latest Invoice Created</h3>
                  <p><strong>Invoice:</strong> {lastInvoice.invoiceNumber}</p>
                  <p><strong>Subtotal:</strong> {formatCurrency(lastInvoice.subtotal)}</p>
                  <p><strong>GST ({lastInvoice.gstRate}%):</strong> {formatCurrency(lastInvoice.gstAmount)}</p>
                  <h3>Grand Total: {formatCurrency(lastInvoice.grandTotal)}</h3>
                  <button type="button" onClick={() => window.print()}>
                    Print Invoice
                  </button>
                </div>
              )}

              <div className="section-heading" style={{ marginTop: "30px" }}>
                <div>
                  <h2>Recent Invoices</h2>
                  <p>Invoices saved in your database.</p>
                </div>
                <button type="button" onClick={refreshSalesHistory}>Refresh</button>
              </div>
              {salesLoading ? (
                <p className="table-message">Loading invoices...</p>
              ) : salesHistory.length === 0 ? (
                <p className="table-message">No invoices created yet.</p>
              ) : (
                <div className="table-wrapper">
                  <table className="products-table">
                    <thead>
                      <tr>
                        <th>Invoice</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Subtotal</th>
                        <th>GST</th>
                        <th>Grand Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {salesHistory.map((sale) => (
                        <tr key={sale.id}>
                          <td className="product-name">{sale.invoice_number}</td>
                          <td>{sale.customer_name || "Walk-in customer"}</td>
                          <td>{sale.created_at ? new Date(sale.created_at).toLocaleDateString("en-IN") : "—"}</td>
                          <td>{formatCurrency(sale.subtotal)}</td>
                          <td>{formatCurrency(sale.gst_amount)}</td>
                          <td><strong>{formatCurrency(sale.grand_total)}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activePage === "Sales" && (
            <div className="products-panel">
              <div className="products-header">
                <div>
                  <h2>Sales History</h2>
                  <p>Invoices and completed sales.</p>
                </div>
                <button type="button" onClick={refreshSalesHistory}>Refresh</button>
              </div>
              {salesLoading ? (
                <p className="table-message">Loading sales...</p>
              ) : salesHistory.length === 0 ? (
                <p className="table-message">No sales recorded yet.</p>
              ) : (
                <div className="table-wrapper">
                  <table className="products-table">
                    <thead>
                      <tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Grand Total</th></tr>
                    </thead>
                    <tbody>
                      {salesHistory.map((sale) => (
                        <tr key={sale.id}>
                          <td className="product-name">{sale.invoice_number}</td>
                          <td>{sale.customer_name || "Walk-in customer"}</td>
                          <td>{sale.created_at ? new Date(sale.created_at).toLocaleString("en-IN") : "—"}</td>
                          <td>{formatCurrency(sale.grand_total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activePage !== "Dashboard" && activePage !== "Products" && activePage !== "Categories" && activePage !== "Stock Management" && activePage !== "Billing" && activePage !== "Sales" && (
            <div className="products-panel">
              <h2>{activePage}</h2>
              <p>This section is not implemented yet. We'll build it in the upcoming steps.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
