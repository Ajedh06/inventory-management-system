
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [authToken, setAuthToken] = useState(() => sessionStorage.getItem("invenTrackToken") || "");
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [products, setProducts] = useState([]);
  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");
  const [productStockFilter, setProductStockFilter] = useState("all");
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
const [salesReportItems, setSalesReportItems] = useState([]);
const [salesLoading, setSalesLoading] = useState(false);
const [salesFromDate, setSalesFromDate] = useState("");
const [salesToDate, setSalesToDate] = useState("");

const [users, setUsers] = useState([]);
const [usersLoading, setUsersLoading] = useState(false);
const [usersMessage, setUsersMessage] = useState("");
const [userSaving, setUserSaving] = useState(false);
const [showUserForm, setShowUserForm] = useState(false);
const [editingUser, setEditingUser] = useState(null);
const [userForm, setUserForm] = useState({
  full_name: "",
  username: "",
  password: "",
  role: "salesman",
});


const [form, setForm] = useState({
  name: "",
  sku: "",
  category_id: "",
  purchase_price: "",
  selling_price: "",
  stock_quantity: "",
  reorder_level: "5",
});

  // Attach the current login token to every protected API request.
  async function apiFetch(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return fetch(url, { ...options, headers });
  }

  // Restore and validate the login session when the app opens.
  useEffect(() => {
    async function verifySession() {
      const savedToken = sessionStorage.getItem("invenTrackToken");

      if (!savedToken) {
        setAuthToken("");
        setCurrentUser(null);
        setAuthChecking(false);
        return;
      }

      try {
        const response = await fetch("http://localhost:5000/api/auth/me", {
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        });
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Your session has expired.");
        }

        setAuthToken(savedToken);
        setCurrentUser(result.user);
      } catch (error) {
        sessionStorage.removeItem("invenTrackToken");
        setAuthToken("");
        setCurrentUser(null);
      } finally {
        setAuthChecking(false);
      }
    }

    verifySession();
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    setLoginLoading(true);
    setLoginError("");

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: loginUsername.trim().toLowerCase(),
          password: loginPassword,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Login failed. Please try again.");
      }

      sessionStorage.setItem("invenTrackToken", result.token);
      setAuthToken(result.token);
      setCurrentUser(result.user);
      setLoginPassword("");
      setLoginUsername("");
      setActivePage("Dashboard");
    } catch (error) {
      setLoginError(error.message || "Could not connect to the server.");
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("invenTrackToken");
    setAuthToken("");
    setCurrentUser(null);
    setLoginPassword("");
    setLoginError("");
    setActivePage("Dashboard");
  }

  useEffect(() => {
    if (!authToken) return;

    async function fetchProducts() {
      try {
        const response = await apiFetch(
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
    const response = await apiFetch("http://localhost:5000/api/categories");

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
  }, [authToken]);
async function handleAddProduct(event) {
  event.preventDefault();
  setSaving(true);
  setFormMessage("");

  try {
    const response = await apiFetch(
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

    const productsResponse = await apiFetch(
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
      const response = await apiFetch(`http://localhost:5000/api/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingProduct.name.trim(),
          sku: editingProduct.sku.trim(),
          category_id: editingProduct.category_id
            ? Number(editingProduct.category_id)
            : null,
          purchase_price: Number(editingProduct.purchase_price),
          selling_price: Number(editingProduct.selling_price),
          stock_quantity: Number(editingProduct.stock_quantity),
          reorder_level: Number(editingProduct.reorder_level),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to update product");

      const productsResponse = await apiFetch("http://localhost:5000/api/products");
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
    const response = await apiFetch("http://localhost:5000/api/categories");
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
      const response = await apiFetch("http://localhost:5000/api/categories", {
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
      const response = await apiFetch(`http://localhost:5000/api/categories/${editingCategory.id}`, {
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
      const response = await apiFetch(`http://localhost:5000/api/categories/${category.id}`, {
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
    const response = await apiFetch("http://localhost:5000/api/products");
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Could not load products.");
    setProducts(result.data || []);
  }

  async function refreshStockMovements() {
    setStockLoading(true);
    try {
      const response = await apiFetch("http://localhost:5000/api/stock/movements");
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
      const response = await apiFetch("http://localhost:5000/api/stock/movement", {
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
      const response = await apiFetch("http://localhost:5000/api/sales");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Could not load sales history.");
      }
      const invoices = result.data || [];
      setSalesHistory(invoices);
      const detailResults = await Promise.all(
        invoices.map(async (sale) => {
          try {
            const detailResponse = await apiFetch(`http://localhost:5000/api/sales/${sale.id}`);
            const detailResult = await detailResponse.json();
            return detailResponse.ok && detailResult.success
              ? (detailResult.data.items || [])
              : [];
          } catch {
            return [];
          }
        })
      );
      setSalesReportItems(detailResults.flat());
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
      const response = await apiFetch("http://localhost:5000/api/sales", {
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

      // Keep a snapshot of the cart before clearing it.
      const invoiceItemsFallback = cart.map((item) => ({
        product_name: item.name,
        sku: item.sku,
        quantity: item.quantity,
        unit_price: Number(item.unit_price),
        line_total: Number(item.unit_price) * Number(item.quantity),
      }));

      // Fetch the saved invoice with its database-stored line items.
      let savedInvoice = null;
      try {
        const invoiceResponse = await apiFetch(
          `http://localhost:5000/api/sales/${result.saleId}`
        );
        const invoiceResult = await invoiceResponse.json();
        if (invoiceResponse.ok && invoiceResult.success) {
          savedInvoice = invoiceResult.data;
        }
      } catch (invoiceFetchError) {
        console.error("Could not load invoice details:", invoiceFetchError);
      }

      setLastInvoice(savedInvoice || {
        invoice_number: result.invoiceNumber,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        gst_rate: result.gstRate,
        subtotal: result.subtotal,
        gst_amount: result.gstAmount,
        grand_total: result.grandTotal,
        created_at: new Date().toISOString(),
        items: invoiceItemsFallback,
      });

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


  async function refreshUsers() {
    if (!authToken) return;
    setUsersLoading(true);
    setUsersMessage("");
    try {
      const response = await apiFetch("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load users.");
      }
      setUsers(result.data || []);
    } catch (err) {
      setUsersMessage(err.message || "Could not load users.");
    } finally {
      setUsersLoading(false);
    }
  }

  useEffect(() => {
    if (activePage === "Users" && currentUser?.role === "admin") {
      refreshUsers();
    }
  }, [activePage, authToken, currentUser?.role]);

  function startEditUser(user) {
    setEditingUser({
      id: user.id,
      full_name: user.full_name || "",
      username: user.username || "",
      role: user.role || "salesman",
      password: "",
    });
    setShowUserForm(false);
    setUsersMessage("");
  }

  async function handleSaveUser(event) {
    event.preventDefault();
    setUserSaving(true);
    setUsersMessage("");

    const editing = Boolean(editingUser);
    const formData = editing ? editingUser : userForm;
    const payload = {
      full_name: formData.full_name.trim(),
      username: formData.username.trim().toLowerCase(),
      role: formData.role,
    };
    if (formData.password) payload.password = formData.password;

    try {
      const response = await apiFetch(
        editing
          ? `http://localhost:5000/api/users/${editingUser.id}`
          : "http://localhost:5000/api/users",
        {
          method: editing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(payload),
        }
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not save user.");
      }

      setUsersMessage(editing ? "User updated successfully." : "User created successfully.");
      setEditingUser(null);
      setShowUserForm(false);
      setUserForm({ full_name: "", username: "", password: "", role: "salesman" });
      await refreshUsers();
    } catch (err) {
      setUsersMessage(err.message || "Could not save user.");
    } finally {
      setUserSaving(false);
    }
  }

  async function handleUserStatus(user) {
    const nextActive = Number(user.is_active) !== 1;
    const action = nextActive ? "activate" : "deactivate";
    if (!window.confirm(`Are you sure you want to ${action} ${user.full_name}?`)) return;

    setUsersMessage("");
    try {
      const response = await apiFetch(`http://localhost:5000/api/users/${user.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ is_active: nextActive }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || `Could not ${action} user.`);
      }
      setUsersMessage(`User ${action}d successfully.`);
      await refreshUsers();
    } catch (err) {
      setUsersMessage(err.message || `Could not ${action} user.`);
    }
  }

  async function handleDeleteUser(user) {
    if (Number(user.id) === Number(currentUser?.id)) {
      setUsersMessage("You cannot deactivate your own account.");
      return;
    }
    if (!window.confirm(`Deactivate ${user.full_name}? They will no longer be able to log in.`)) return;

    setUsersMessage("");
    try {
      const response = await apiFetch(`http://localhost:5000/api/users/${user.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not deactivate user.");
      }
      setUsersMessage("User deactivated successfully.");
      await refreshUsers();
    } catch (err) {
      setUsersMessage(err.message || "Could not deactivate user.");
    }
  }

  // Dashboard statistics calculated from the products and categories loaded from MySQL.
  const lowStockProducts = products
    .filter((product) => Number(product.stock_quantity) <= Number(product.reorder_level))
    .sort((a, b) => Number(a.stock_quantity) - Number(b.stock_quantity));
  const lowStockCount = lowStockProducts.length;

  const filteredProducts = products.filter((product) => {
    const query = productSearch.trim().toLocaleLowerCase();
    const matchesSearch =
      !query ||
      String(product.name ?? "").toLocaleLowerCase().includes(query) ||
      String(product.sku ?? "").toLocaleLowerCase().includes(query);
    const matchesCategory =
      productCategoryFilter === "all" ||
      (productCategoryFilter === "uncategorized"
        ? product.category_id == null || product.category_id === ""
        : String(product.category_id) === productCategoryFilter);
    const isLowStock =
      Number(product.stock_quantity) <= Number(product.reorder_level ?? 0);
    const matchesStock =
      productStockFilter === "all" ||
      (productStockFilter === "low" ? isLowStock : !isLowStock);
    return matchesSearch && matchesCategory && matchesStock;
  });

  const inventoryValue = products.reduce((total, product) =>
    total + Number(product.purchase_price || 0) * Number(product.stock_quantity || 0), 0
  );

  const formatCurrency = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;

  // Export the currently visible (filtered) products as an Excel-friendly CSV file.
  function exportProductsCSV() {
    const columns = [
      "Product ID",
      "Product Name",
      "SKU",
      "Category",
      "Purchase Price",
      "Selling Price",
      "Available Stock",
      "Reorder Level",
      "Stock Status",
    ];

    const escapeCSV = (value) => {
      let text = String(value ?? "");
      // Prevent spreadsheet formula execution for text fields.
      if (/^[\s]*[=+@]/.test(text) || /^[\s]*-[^0-9]/.test(text)) {
        text = `'${text}`;
      }
      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = filteredProducts.map((product) => [
      product.id,
      product.name,
      product.sku,
      product.category_name || "Uncategorized",
      Number(product.purchase_price || 0).toFixed(2),
      Number(product.selling_price || 0).toFixed(2),
      product.stock_quantity,
      product.reorder_level ?? 0,
      Number(product.stock_quantity) <= Number(product.reorder_level ?? 0)
        ? "Low stock"
        : "In stock",
    ]);

    const csvContent = [columns, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");
    const blob = new Blob(["\uFEFF", csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `inventrack-products-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const validSales = salesHistory.filter((sale) => !Number.isNaN(new Date(sale.created_at).getTime()));
  const invalidSalesDateRange =
    Boolean(salesFromDate && salesToDate && salesFromDate > salesToDate);
  const filteredSales = validSales.filter((sale) => {
    if (invalidSalesDateRange) return false;
    const saleDate = new Date(sale.created_at);
    if (salesFromDate) {
      const from = new Date(`${salesFromDate}T00:00:00`);
      if (saleDate < from) return false;
    }
    if (salesToDate) {
      const dayAfterTo = new Date(`${salesToDate}T00:00:00`);
      dayAfterTo.setDate(dayAfterTo.getDate() + 1);
      if (saleDate >= dayAfterTo) return false;
    }
    return true;
  });

  function exportSalesCSV() {
    const columns = [
      "Invoice Number",
      "Customer",
      "Customer Phone",
      "Date",
      "Subtotal",
      "GST",
      "Grand Total",
    ];
    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;
    const rows = filteredSales.map((sale) => [
      sale.invoice_number,
      sale.customer_name || "Walk-in customer",
      sale.customer_phone || "",
      sale.created_at ? new Date(sale.created_at).toLocaleString("en-IN") : "",
      Number(sale.subtotal || 0).toFixed(2),
      Number(sale.gst_amount || 0).toFixed(2),
      Number(sale.grand_total || 0).toFixed(2),
    ]);
    const csvContent = [columns, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");
    const blob = new Blob(["\uFEFF", csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `inventrack-sales-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 6);
  weekStart.setHours(0, 0, 0, 0);
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const salesToday = validSales.filter((sale) => new Date(sale.created_at) >= todayStart);
  const salesThisWeek = validSales.filter((sale) => new Date(sale.created_at) >= weekStart);
  const salesThisMonth = validSales.filter((sale) => new Date(sale.created_at) >= monthStart);
  const sumGrandTotal = (rows) => rows.reduce((total, sale) => total + Number(sale.grand_total || 0), 0);
  const filteredSalesTotal = sumGrandTotal(filteredSales);

  const dailySales = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - index));
    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);
    const total = validSales
      .filter((sale) => {
        const date = new Date(sale.created_at);
        return date >= day && date < nextDay;
      })
      .reduce((sum, sale) => sum + Number(sale.grand_total || 0), 0);
    return { label: day.toLocaleDateString("en-IN", { weekday: "short" }), total };
  });
  const maxDailySales = Math.max(...dailySales.map((day) => day.total), 1);

  const topProductsMap = salesReportItems.reduce((map, item) => {
    const key = item.product_id || item.sku || item.product_name;
    const current = map.get(key) || {
      name: item.product_name || "Unknown product",
      sku: item.sku || "—",
      quantity: 0,
      revenue: 0
    };
    current.quantity += Number(item.quantity || 0);
    current.revenue += Number(item.line_total || 0);
    map.set(key, current);
    return map;
  }, new Map());
  const topProducts = [...topProductsMap.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5);

  const allMenuItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "Products", icon: "□" },
    { name: "Categories", icon: "▤" },
    { name: "Stock Management", icon: "▥" },
    { name: "Billing", icon: "▧" },
    { name: "Sales", icon: "↗" },
    { name: "Users", icon: "♙" },
  ];

  const menuItems =
    currentUser?.role === "admin"
      ? allMenuItems
      : allMenuItems.filter((item) =>
          ["Dashboard", "Products", "Billing", "Sales"].includes(item.name)
        );

  if (authChecking) {
    return (
      <div className="login-screen">
        <div className="login-card login-loading">
          <div className="brand-icon">I</div>
          <h1>InvenTrack</h1>
          <p>Checking your session...</p>
        </div>
      </div>
    );
  }

  if (!authToken || !currentUser) {
    return (
      <div className="login-screen">
        <form className="login-card" onSubmit={handleLogin}>
          <div className="login-brand">
            <div className="brand-icon">I</div>
            <div>
              <h1>InvenTrack</h1>
              <p>Inventory Management</p>
            </div>
          </div>

          <div className="login-heading">
            <h2>Welcome back</h2>
            <p>Sign in to continue to your workspace.</p>
          </div>

          <label className="login-label" htmlFor="login-username">Username</label>
          <input
            id="login-username"
            className="login-input"
            type="text"
            autoComplete="username"
            placeholder="Enter your username"
            value={loginUsername}
            onChange={(event) => setLoginUsername(event.target.value)}
            required
          />

          <label className="login-label" htmlFor="login-password">Password</label>
          <div className="login-password-wrap">
            <input
              id="login-password"
              className="login-input"
              type={showLoginPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={loginPassword}
              onChange={(event) => setLoginPassword(event.target.value)}
              required
            />
            <button
              type="button"
              className="show-password-button"
              onClick={() => setShowLoginPassword((visible) => !visible)}
            >
              {showLoginPassword ? "Hide" : "Show"}
            </button>
          </div>

          {loginError && <p className="login-error" role="alert">{loginError}</p>}

          <button className="login-submit" type="submit" disabled={loginLoading}>
            {loginLoading ? "Signing in..." : "Sign in"}
          </button>

          <p className="login-footer">Secure access to your inventory workspace</p>
        </form>
      </div>
    );
  }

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
            <strong>{currentUser?.full_name || currentUser?.name || currentUser?.username || "User"}</strong>
            <p>{currentUser?.role || "Staff"}</p>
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

          <div className="profile profile-session">
            <span className="status-dot"></span>
            <span>{currentUser?.full_name || currentUser?.name || currentUser?.username || "User"} · {currentUser?.role || "staff"}</span>
            <button type="button" className="logout-button" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </header>

        <section className="content">
          {currentUser?.role !== "admin" &&
          ["Categories", "Stock Management", "Users"].includes(activePage) ? (
            <div className="products-panel">
              <p className="table-message error-message">
                You do not have permission to access this section.
              </p>
            </div>
          ) : (
            <>
          {activePage === "Dashboard" && (
            <>
              <div className="welcome">
                <div>
                  <p className="eyebrow">INVENTORY OVERVIEW</p>
                  <h2>Welcome back, {currentUser?.full_name || currentUser?.name || currentUser?.username || "User"} 👋</h2>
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

              <div className="products-panel" style={{ marginBottom: "24px", padding: "22px" }}>
                <div className="products-header" style={{ marginBottom: "16px" }}>
                  <div>
                    <h2>Low Stock Alerts</h2>
                    <p>Products that have reached or fallen below their reorder level.</p>
                  </div>
                  <span className="product-count">{lowStockCount} {lowStockCount === 1 ? "item" : "items"}</span>
                </div>
                {loading ? (
                  <p className="table-message">Checking stock levels...</p>
                ) : lowStockProducts.length === 0 ? (
                  <p className="table-message">All products have sufficient stock.</p>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table className="products-table" style={{ width: "100%" }}>
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Available Stock</th>
                          <th>Reorder Level</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lowStockProducts.map((product) => (
                          <tr key={product.id}>
                            <td>{product.name}</td>
                            <td>{product.stock_quantity}</td>
                            <td>{product.reorder_level}</td>
                            <td>
                              <span style={{
                                display: "inline-block",
                                padding: "5px 10px",
                                borderRadius: "20px",
                                background: "#fff1e6",
                                color: "#b45309",
                                fontSize: "12px",
                                fontWeight: 600
                              }}>
                                Low stock
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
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

                {currentUser?.role === "admin" && (
                  <button onClick={() => setActivePage("Categories")}>
                    <span className="action-icon blue">▤</span>
                    <strong>Manage Categories</strong>
                    <span>Organize your product catalog</span>
                  </button>
                )}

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

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "end",
                  gap: "12px",
                  marginBottom: "20px",
                }}
              >
                <label style={{ display: "grid", gap: "6px", flex: "2 1 220px", color: "#334155", fontWeight: 600 }}>
                  Search products
                  <input
                    type="search"
                    placeholder="Search by name or SKU"
                    value={productSearch}
                    onChange={(event) => setProductSearch(event.target.value)}
                    style={{ width: "100%", padding: "11px", border: "1px solid #cbd5e1", borderRadius: "8px", color: "#0f172a", background: "#fff" }}
                  />
                </label>
                <label style={{ display: "grid", gap: "6px", flex: "1 1 160px", color: "#334155", fontWeight: 600 }}>
                  Category
                  <select
                    value={productCategoryFilter}
                    onChange={(event) => setProductCategoryFilter(event.target.value)}
                    style={{ width: "100%", padding: "11px", border: "1px solid #cbd5e1", borderRadius: "8px", color: "#0f172a", background: "#fff" }}
                  >
                    <option value="all">All categories</option>
                    <option value="uncategorized">Uncategorized</option>
                    {categories.map((category) => (
                      <option key={category.id} value={String(category.id)}>{category.name}</option>
                    ))}
                  </select>
                </label>
                <label style={{ display: "grid", gap: "6px", flex: "1 1 160px", color: "#334155", fontWeight: 600 }}>
                  Stock status
                  <select
                    value={productStockFilter}
                    onChange={(event) => setProductStockFilter(event.target.value)}
                    style={{ width: "100%", padding: "11px", border: "1px solid #cbd5e1", borderRadius: "8px", color: "#0f172a", background: "#fff" }}
                  >
                    <option value="all">All stock statuses</option>
                    <option value="in">In stock</option>
                    <option value="low">Low stock</option>
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => { setProductSearch(""); setProductCategoryFilter("all"); setProductStockFilter("all"); }}
                  style={{ padding: "11px 15px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", color: "#334155", cursor: "pointer" }}
                >
                  Clear filters
                </button>
                <button
                  type="button"
                  onClick={exportProductsCSV}
                  disabled={filteredProducts.length === 0}
                  style={{
                    padding: "11px 15px",
                    borderRadius: "8px",
                    border: "none",
                    background: filteredProducts.length === 0 ? "#cbd5e1" : "#16834a",
                    color: "#ffffff",
                    cursor: filteredProducts.length === 0 ? "not-allowed" : "pointer",
                    fontWeight: 600,
                  }}
                >
                  ↓ Export Products
                </button>
              </div>
              {!loading && !error && (
                <p style={{ marginBottom: "14px", color: "#475569" }}>
                  Showing {filteredProducts.length} of {products.length} products
                </p>
              )}

              {editingProduct && (
                <form className="add-product-form" onSubmit={handleEditProduct}>
                  <h3>Edit Product: {editingProduct.name}</h3>
                  <div className="form-grid">
                    <label>
                      Product Name *
                      <input
                        type="text"
                        required
                        value={editingProduct.name ?? ""}
                        onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                      />
                    </label>

                    <label>
                      SKU *
                      <input
                        type="text"
                        required
                        value={editingProduct.sku ?? ""}
                        onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                      />
                    </label>

                    <label>
                      Category
                      <select
                        value={editingProduct.category_id ?? ""}
                        onChange={(e) => setEditingProduct({ ...editingProduct, category_id: e.target.value })}
                      >
                        <option value="">Uncategorized</option>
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
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={editingProduct.purchase_price ?? ""}
                        onChange={(e) => setEditingProduct({ ...editingProduct, purchase_price: e.target.value })}
                      />
                    </label>

                    <label>
                      Selling Price *
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={editingProduct.selling_price ?? ""}
                        onChange={(e) => setEditingProduct({ ...editingProduct, selling_price: e.target.value })}
                      />
                    </label>

                    <label>
                      Stock Quantity *
                      <input
                        type="number"
                        min="0"
                        step="1"
                        required
                        value={editingProduct.stock_quantity ?? ""}
                        onChange={(e) => setEditingProduct({ ...editingProduct, stock_quantity: e.target.value })}
                      />
                    </label>

                    <label>
                      Reorder Level *
                      <input
                        type="number"
                        min="0"
                        step="1"
                        required
                        value={editingProduct.reorder_level ?? "5"}
                        onChange={(e) => setEditingProduct({ ...editingProduct, reorder_level: e.target.value })}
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

      {currentUser?.role === "admin" && (
        <label>
          Initial Stock Quantity
          <input
            type="number"
            min="0"
            step="1"
            value={form.stock_quantity}
            onChange={(e) =>
              setForm({ ...form, stock_quantity: e.target.value })
            }
          />
        </label>
      )}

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
              ) : filteredProducts.length === 0 ? (
                <p className="table-message">No products match your filters. Try clearing the search or filters.</p>
              ) : (
                <div className="table-wrapper">
                  <table className="products-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>SKU</th>
                        <th>Category</th>
                        <th>Selling Price</th>
                        <th>Available Stock</th>
                        <th>Reorder Level</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredProducts.map((product) => (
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
                          <td>{product.reorder_level ?? 0}</td>
                          <td>
                            {Number(product.stock_quantity) <= Number(product.reorder_level ?? 0) ? (
                              <span style={{ display: "inline-block", padding: "6px 10px", borderRadius: "20px", background: "#fff1e6", color: "#c45b00", fontSize: "12px", fontWeight: 600 }}>
                                Low stock
                              </span>
                            ) : (
                              <span style={{ display: "inline-block", padding: "6px 10px", borderRadius: "20px", background: "#e8f7ee", color: "#16834a", fontSize: "12px", fontWeight: 600 }}>
                                In stock
                              </span>
                            )}
                          </td>
                          <td>
  {currentUser?.role === "admin" && (
    <>
  <button
    type="button"
    className="edit-button"
    onClick={() => {
      setFormMessage("");
      setShowAddForm(false);
      setEditingProduct({
        ...product,
        name: product.name ?? "",
        sku: product.sku ?? "",
        category_id: product.category_id ?? "",
        purchase_price: String(product.purchase_price ?? 0),
        selling_price: String(product.selling_price ?? 0),
        stock_quantity: String(product.stock_quantity ?? 0),
        reorder_level: String(product.reorder_level ?? 5),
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
        const response = await apiFetch(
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
    </>
  )}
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
                                style={{
                                  width: "80px",
                                  backgroundColor: "#ffffff",
                                  color: "#222222",
                                  border: "1px solid #cbd5e1",
                                  colorScheme: "light",
                                }}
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
                <div className="invoice-print-area">
                  <div className="invoice-print-header">
                    <div>
                      <p className="invoice-print-brand">InvenTrack</p>
                      <p>Inventory Management</p>
                      <p>Customer Invoice</p>
                    </div>
                    <div className="invoice-print-meta">
                      <strong>INVOICE</strong><br />
                      No: {lastInvoice.invoice_number || lastInvoice.invoiceNumber}<br />
                      Date: {lastInvoice.created_at
                        ? new Date(lastInvoice.created_at).toLocaleString("en-IN")
                        : new Date().toLocaleString("en-IN")}
                    </div>
                  </div>

                  <div className="invoice-print-customer">
                    <strong>Bill To</strong><br />
                    Customer: {lastInvoice.customer_name || "Walk-in customer"}<br />
                    Phone: {lastInvoice.customer_phone || "—"}
                  </div>

                  <h3>Purchased Items</h3>
                  <div className="table-wrapper">
                    <table className="invoice-print-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Product</th>
                          <th>SKU</th>
                          <th>Unit Price</th>
                          <th>Quantity</th>
                          <th>Line Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(lastInvoice.items || []).map((item, index) => (
                          <tr key={`${item.product_id || item.sku || index}-${index}`}>
                            <td>{index + 1}</td>
                            <td>{item.product_name || item.name}</td>
                            <td>{item.sku || "—"}</td>
                            <td>{formatCurrency(item.unit_price)}</td>
                            <td>{item.quantity}</td>
                            <td>{formatCurrency(item.line_total ?? Number(item.unit_price) * Number(item.quantity))}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="invoice-print-totals">
                    <div>Subtotal: <strong>{formatCurrency(lastInvoice.subtotal)}</strong></div>
                    <div>GST ({Number(lastInvoice.gst_rate ?? lastInvoice.gstRate ?? 0)}%): <strong>{formatCurrency(lastInvoice.gst_amount ?? lastInvoice.gstAmount)}</strong></div>
                    <div className="invoice-print-grand-total">
                      Grand Total: {formatCurrency(lastInvoice.grand_total ?? lastInvoice.grandTotal)}
                    </div>
                  </div>

                  <div className="invoice-print-thanks">
                    Thank you for your purchase!
                  </div>

                  <button
                    type="button"
                    className="add-product-button no-print"
                    onClick={() => window.print()}
                    style={{ marginTop: "18px" }}
                  >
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
                      {filteredSales.map((sale) => (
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
                  <h2>Sales Reports</h2>
                  <p>Revenue, invoice activity and your best-selling products.</p>
                </div>
                <button type="button" onClick={refreshSalesHistory} disabled={salesLoading}>
                  {salesLoading ? "Refreshing..." : "Refresh Reports"}
                </button>
              </div>

              {salesLoading ? (
                <p className="table-message">Loading sales reports...</p>
              ) : (
                <>
                  <div className="add-product-form" style={{ marginTop: "18px", marginBottom: "22px" }}>
                    <h3>Filter Sales by Date</h3>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "end", gap: "14px" }}>
                      <label style={{ display: "grid", gap: "6px", color: "#334155", fontWeight: 600 }}>
                        From Date
                        <input
                          type="date"
                          value={salesFromDate}
                          onChange={(event) => setSalesFromDate(event.target.value)}
                          style={{ padding: "10px", border: "1px solid #cbd5e1", borderRadius: "8px", color: "#0f172a", backgroundColor: "#ffffff", colorScheme: "light" }}
                        />
                      </label>
                      <label style={{ display: "grid", gap: "6px", color: "#334155", fontWeight: 600 }}>
                        To Date
                        <input
                          type="date"
                          value={salesToDate}
                          min={salesFromDate || undefined}
                          onChange={(event) => setSalesToDate(event.target.value)}
                          style={{ padding: "10px", border: "1px solid #cbd5e1", borderRadius: "8px", color: "#0f172a", backgroundColor: "#ffffff", colorScheme: "light" }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => { setSalesFromDate(""); setSalesToDate(""); }}
                        style={{ padding: "11px 15px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", color: "#334155", cursor: "pointer" }}
                      >
                        Clear dates
                      </button>
                      <button
                        type="button"
                        onClick={exportSalesCSV}
                        disabled={filteredSales.length === 0 || invalidSalesDateRange}
                        style={{ padding: "11px 15px", borderRadius: "8px", border: "none", background: filteredSales.length === 0 || invalidSalesDateRange ? "#cbd5e1" : "#16834a", color: "#fff", cursor: filteredSales.length === 0 || invalidSalesDateRange ? "not-allowed" : "pointer", fontWeight: 600 }}
                      >
                        ↓ Export Sales to Excel
                      </button>
                    </div>
                    {invalidSalesDateRange ? (
                      <p className="form-message">From Date cannot be later than To Date.</p>
                    ) : (
                      <p style={{ marginTop: "12px", color: "#475569" }}>
                        {filteredSales.length} invoice(s) · Total revenue: <strong>{formatCurrency(filteredSalesTotal)}</strong>
                      </p>
                    )}
                  </div>

                  <div className="stats">
                    <div className="stat-card">
                      <div className="stat-icon purple">₹</div>
                      <p>Today's Sales</p>
                      <h2>{formatCurrency(sumGrandTotal(salesToday))}</h2>
                      <span>{salesToday.length} invoice(s) today</span>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon blue">↗</div>
                      <p>Last 7 Days</p>
                      <h2>{formatCurrency(sumGrandTotal(salesThisWeek))}</h2>
                      <span>{salesThisWeek.length} invoice(s)</span>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon green">▦</div>
                      <p>This Month</p>
                      <h2>{formatCurrency(sumGrandTotal(salesThisMonth))}</h2>
                      <span>{salesThisMonth.length} invoice(s)</span>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon orange">▤</div>
                      <p>Total Invoices</p>
                      <h2>{salesHistory.length}</h2>
                      <span>All saved invoices</span>
                    </div>
                  </div>

                  <div className="add-product-form" style={{ marginTop: "24px" }}>
                    <h3>Daily Sales — Last 7 Days</h3>
                    {validSales.length === 0 ? (
                      <p className="table-message">No sales data available yet.</p>
                    ) : (
                      <div style={{ display: "flex", alignItems: "end", gap: "14px", minHeight: "220px", padding: "18px 8px 4px" }}>
                        {dailySales.map((day, index) => (
                          <div key={`${day.label}-${index}`} style={{ flex: 1, minWidth: 0, textAlign: "center" }}>
                            <strong style={{ display: "block", fontSize: "12px", marginBottom: "8px", overflowWrap: "anywhere" }}>
                              {day.total > 0 ? formatCurrency(day.total) : "₹0"}
                            </strong>
                            <div style={{ height: "140px", display: "flex", alignItems: "end", background: "#f1f0ff", borderRadius: "8px 8px 0 0", overflow: "hidden" }}>
                              <div
                                title={`${day.label}: ${formatCurrency(day.total)}`}
                                style={{ width: "100%", height: `${Math.max((day.total / maxDailySales) * 100, day.total > 0 ? 4 : 0)}%`, minHeight: day.total > 0 ? "5px" : 0, background: "#5c50e8", borderRadius: "8px 8px 0 0" }}
                              />
                            </div>
                            <span style={{ display: "block", marginTop: "8px", fontSize: "13px" }}>{day.label}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="section-heading" style={{ marginTop: "28px" }}>
                    <div>
                      <h2>Top-Selling Products</h2>
                      <p>Ranked by total quantity sold across saved invoices.</p>
                    </div>
                  </div>
                  {topProducts.length === 0 ? (
                    <p className="table-message">No product sales details available yet.</p>
                  ) : (
                    <div className="table-wrapper">
                      <table className="products-table">
                        <thead>
                          <tr><th>Rank</th><th>Product</th><th>SKU</th><th>Quantity Sold</th><th>Revenue</th></tr>
                        </thead>
                        <tbody>
                          {topProducts.map((product, index) => (
                            <tr key={`${product.sku}-${product.name}`}>
                              <td>#{index + 1}</td>
                              <td className="product-name">{product.name}</td>
                              <td>{product.sku}</td>
                              <td>{product.quantity}</td>
                              <td><strong>{formatCurrency(product.revenue)}</strong></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div className="section-heading" style={{ marginTop: "28px" }}>
                    <div>
                      <h2>Recent Transactions</h2>
                      <p>Invoices matching the selected date range.</p>
                    </div>
                  </div>
                  {filteredSales.length === 0 ? (
                    <p className="table-message">{salesHistory.length === 0 ? "No sales recorded yet. Create an invoice in Billing first." : "No invoices match the selected date range."}</p>
                  ) : (
                    <div className="table-wrapper">
                      <table className="products-table">
                        <thead>
                          <tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Subtotal</th><th>GST</th><th>Grand Total</th></tr>
                        </thead>
                        <tbody>
                          {salesHistory.map((sale) => (
                            <tr key={sale.id}>
                              <td className="product-name">{sale.invoice_number}</td>
                              <td>{sale.customer_name || "Walk-in customer"}</td>
                              <td>{sale.created_at ? new Date(sale.created_at).toLocaleString("en-IN") : "—"}</td>
                              <td>{formatCurrency(sale.subtotal)}</td>
                              <td>{formatCurrency(sale.gst_amount)}</td>
                              <td><strong>{formatCurrency(sale.grand_total)}</strong></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activePage === "Users" && (
            <div className="products-panel">
              {currentUser?.role !== "admin" ? (
                <p className="table-message error-message">Only administrators can manage users.</p>
              ) : (
                <>
                  <div className="products-header">
                    <div>
                      <h2>All Users</h2>
                      <p>Create and manage administrator and salesman accounts.</p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                      <span className="product-count">{users.length} users</span>
                      <button
                        type="button"
                        className="add-product-button"
                        onClick={() => {
                          setEditingUser(null);
                          setUserForm({ full_name: "", username: "", password: "", role: "salesman" });
                          setUsersMessage("");
                          setShowUserForm((shown) => !shown);
                        }}
                      >
                        {showUserForm ? "Cancel" : "+ Add User"}
                      </button>
                    </div>
                  </div>

                  {(showUserForm || editingUser) && (
                    <form className="add-product-form" onSubmit={handleSaveUser}>
                      <h3>{editingUser ? "Edit User" : "Create New User"}</h3>
                      <div className="form-grid">
                        <label>
                          Full Name *
                          <input
                            type="text"
                            required
                            maxLength="100"
                            value={editingUser ? editingUser.full_name : userForm.full_name}
                            onChange={(event) => editingUser
                              ? setEditingUser({ ...editingUser, full_name: event.target.value })
                              : setUserForm({ ...userForm, full_name: event.target.value })}
                          />
                        </label>
                        <label>
                          Username *
                          <input
                            type="text"
                            required
                            maxLength="50"
                            value={editingUser ? editingUser.username : userForm.username}
                            onChange={(event) => editingUser
                              ? setEditingUser({ ...editingUser, username: event.target.value })
                              : setUserForm({ ...userForm, username: event.target.value })}
                          />
                        </label>
                        <label>
                          {editingUser ? "New Password (leave blank to keep current)" : "Password *"}
                          <input
                            type="password"
                            required={!editingUser}
                            minLength="8"
                            autoComplete="new-password"
                            value={editingUser ? editingUser.password : userForm.password}
                            onChange={(event) => editingUser
                              ? setEditingUser({ ...editingUser, password: event.target.value })
                              : setUserForm({ ...userForm, password: event.target.value })}
                          />
                        </label>
                        <label>
                          Role *
                          <select
                            value={editingUser ? editingUser.role : userForm.role}
                            onChange={(event) => editingUser
                              ? setEditingUser({ ...editingUser, role: event.target.value })
                              : setUserForm({ ...userForm, role: event.target.value })}
                          >
                            <option value="salesman">Salesman</option>
                            <option value="admin">Admin</option>
                          </select>
                        </label>
                      </div>
                      <button className="add-product-button" type="submit" disabled={userSaving}>
                        {userSaving ? "Saving..." : editingUser ? "Save Changes" : "Create User"}
                      </button>
                      <button
                        type="button"
                        onClick={() => { setEditingUser(null); setShowUserForm(false); }}
                        style={{ marginLeft: "10px" }}
                      >
                        Cancel
                      </button>
                    </form>
                  )}

                  {usersMessage && <p className="form-message">{usersMessage}</p>}

                  {usersLoading ? (
                    <p className="table-message">Loading users...</p>
                  ) : users.length === 0 ? (
                    <p className="table-message">No users found.</p>
                  ) : (
                    <div className="table-wrapper">
                      <table className="products-table">
                        <thead>
                          <tr>
                            <th>ID</th><th>Full Name</th><th>Username</th><th>Role</th><th>Status</th><th>Created</th><th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((user) => (
                            <tr key={user.id}>
                              <td>{user.id}</td>
                              <td className="product-name">{user.full_name}</td>
                              <td>{user.username}</td>
                              <td>{user.role === "admin" ? "Admin" : "Salesman"}</td>
                              <td>
                                <span className="stock-badge">
                                  {Number(user.is_active) === 1 ? "Active" : "Inactive"}
                                </span>
                              </td>
                              <td>{user.created_at ? new Date(user.created_at).toLocaleDateString("en-IN") : "—"}</td>
                              <td>
                                <button type="button" className="edit-button" onClick={() => startEditUser(user)}>
                                  Edit
                                </button>
                                {Number(user.id) !== Number(currentUser?.id) && (
                                  <>
                                    <button
                                      type="button"
                                      className="edit-button"
                                      onClick={() => handleUserStatus(user)}
                                    >
                                      {Number(user.is_active) === 1 ? "Deactivate" : "Activate"}
                                    </button>
                                    <button type="button" className="delete-button" onClick={() => handleDeleteUser(user)}>
                                      Delete
                                    </button>
                                  </>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <p className="table-message">Delete deactivates the account; it does not permanently erase the user record.</p>
                </>
              )}
            </div>
          )}

          {activePage !== "Dashboard" && activePage !== "Products" && activePage !== "Categories" && activePage !== "Stock Management" && activePage !== "Billing" && activePage !== "Sales" && activePage !== "Users" && (
            <div className="products-panel">
              <h2>{activePage}</h2>
              <p>This section is not implemented yet. We'll build it in the upcoming steps.</p>
            </div>
          )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
