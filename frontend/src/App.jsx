
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
const [saving, setSaving] = useState(false);
const [formMessage, setFormMessage] = useState("");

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

    fetchProducts();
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
  const menuItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "Products", icon: "□" },
    { name: "Categories", icon: "▤" },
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
                  <h2>—</h2>
                  <span>Awaiting database connection</span>
                </div>

                <div className="stat-card">
                  <div className="stat-icon orange">⚠</div>
                  <p>Low Stock Items</p>
                  <h2>—</h2>
                  <span>Will calculate from inventory</span>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green">₹</div>
                  <p>Inventory Value</p>
                  <h2>—</h2>
                  <span>Will calculate from product data</span>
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
                    Product counts are connected to your backend.
                    More inventory, billing and authentication features
                    will be added step by step.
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
        Category ID (optional)
        <input
          type="number"
          min="1"
          value={form.category_id}
          onChange={(e) =>
            setForm({ ...form, category_id: e.target.value })
          }
        />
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
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activePage !== "Dashboard" &&
            activePage !== "Products" && (
              <div className="products-panel">
                <h2>{activePage}</h2>
                <p>
                  This section is not implemented yet. We'll build it
                  in the upcoming steps.
                </p>
              </div>
            )}
        </section>
      </main>
    </div>
  );
}

export default App;
