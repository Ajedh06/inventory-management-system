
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
const [suppliers, setSuppliers] = useState([]);
const [suppliersLoading, setSuppliersLoading] = useState(false);
const [supplierSaving, setSupplierSaving] = useState(false);
const [supplierMessage, setSupplierMessage] = useState("");
const [supplierSearch, setSupplierSearch] = useState("");
const [showSupplierForm, setShowSupplierForm] = useState(false);
const [editingSupplier, setEditingSupplier] = useState(null);
const [supplierForm, setSupplierForm] = useState({
  supplier_name: "",
  contact_person: "",
  phone: "",
  email: "",
  address: "",
});
const [purchases, setPurchases] = useState([]);
const [purchasesLoading, setPurchasesLoading] = useState(false);
const [purchaseSaving, setPurchaseSaving] = useState(false);
const [purchaseMessage, setPurchaseMessage] = useState("");
const [purchaseForm, setPurchaseForm] = useState({
  supplier_id: "",
  purchase_date: new Date().toLocaleDateString("en-CA"),
  notes: "",
});
const [purchaseItems, setPurchaseItems] = useState([]);
const [purchaseItemDraft, setPurchaseItemDraft] = useState({
  product_id: "",
  quantity: "1",
  purchase_price: "",
});

const [resetAcknowledged, setResetAcknowledged] = useState(false);
const [resetConfirmationText, setResetConfirmationText] = useState("");
const [resetLoading, setResetLoading] = useState(false);
const [resetMessage, setResetMessage] = useState("");
const [resetMessageType, setResetMessageType] = useState("");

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
        const response = await fetch("https://inventrack-backend-aofg.onrender.com/api/auth/me", {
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
      const response = await fetch("https://inventrack-backend-aofg.onrender.com/api/auth/login", {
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
          "https://inventrack-backend-aofg.onrender.com/api/products"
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
    const response = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/categories");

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
      "https://inventrack-backend-aofg.onrender.com/api/products",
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
      "https://inventrack-backend-aofg.onrender.com/api/products"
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
      const response = await apiFetch(`https://inventrack-backend-aofg.onrender.com/api/products/${editingProduct.id}`, {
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

      const productsResponse = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/products");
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
    const response = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/categories");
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
      const response = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/categories", {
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
      const response = await apiFetch(`https://inventrack-backend-aofg.onrender.com/api/categories/${editingCategory.id}`, {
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
      const response = await apiFetch(`https://inventrack-backend-aofg.onrender.com/api/categories/${category.id}`, {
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
    const response = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/products");
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Could not load products.");
    setProducts(result.data || []);
  }

  async function refreshStockMovements() {
    setStockLoading(true);
    try {
      const response = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/stock/movements");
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
      const response = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/stock/movement", {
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
      const response = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/sales");
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Could not load sales history.");
      }
      const invoices = result.data || [];
      setSalesHistory(invoices);
      const detailResults = await Promise.all(
        invoices.map(async (sale) => {
          try {
            const detailResponse = await apiFetch(`https://inventrack-backend-aofg.onrender.com/api/sales/${sale.id}`);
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
      const response = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/sales", {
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
          `https://inventrack-backend-aofg.onrender.com/api/sales/${result.saleId}`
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
      const response = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/users", {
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
          ? `https://inventrack-backend-aofg.onrender.com/api/users/${editingUser.id}`
          : "https://inventrack-backend-aofg.onrender.com/api/users",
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
      const response = await apiFetch(`https://inventrack-backend-aofg.onrender.com/api/users/${user.id}/status`, {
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
      const response = await apiFetch(`https://inventrack-backend-aofg.onrender.com/api/users/${user.id}`, {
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

  async function refreshSuppliers() {
    if (!authToken) return;
    setSuppliersLoading(true);
    setSupplierMessage("");
    try {
      const response = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/suppliers");
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load suppliers.");
      }
      setSuppliers(result.data || []);
    } catch (err) {
      setSupplierMessage(err.message || "Could not load suppliers.");
    } finally {
      setSuppliersLoading(false);
    }
  }

  useEffect(() => {
    if (activePage === "Suppliers" && currentUser?.role === "admin") {
      refreshSuppliers();
    }
  }, [activePage, authToken, currentUser?.role]);

  function startEditSupplier(supplier) {
    setEditingSupplier({
      id: supplier.id,
      supplier_name: supplier.supplier_name || "",
      contact_person: supplier.contact_person || "",
      phone: supplier.phone || "",
      email: supplier.email || "",
      address: supplier.address || "",
    });
    setShowSupplierForm(false);
    setSupplierMessage("");
  }

  async function handleSaveSupplier(event) {
    event.preventDefault();
    const formData = editingSupplier || supplierForm;
    if (!formData.supplier_name.trim()) {
      setSupplierMessage("Supplier name is required.");
      return;
    }

    setSupplierSaving(true);
    setSupplierMessage("");
    const payload = {
      supplier_name: formData.supplier_name.trim(),
      contact_person: formData.contact_person.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      address: formData.address.trim(),
    };

    try {
      const response = await apiFetch(
        editingSupplier
          ? `https://inventrack-backend-aofg.onrender.com/api/suppliers/${editingSupplier.id}`
          : "https://inventrack-backend-aofg.onrender.com/api/suppliers",
        {
          method: editingSupplier ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not save supplier.");
      }

      setSupplierMessage(editingSupplier ? "Supplier updated successfully." : "Supplier added successfully.");
      setEditingSupplier(null);
      setShowSupplierForm(false);
      setSupplierForm({
        supplier_name: "",
        contact_person: "",
        phone: "",
        email: "",
        address: "",
      });
      await refreshSuppliers();
    } catch (err) {
      setSupplierMessage(err.message || "Could not save supplier.");
    } finally {
      setSupplierSaving(false);
    }
  }

  async function handleDeleteSupplier(supplier) {
    if (!window.confirm(`Delete supplier "${supplier.supplier_name}"?`)) return;
    setSupplierMessage("");
    try {
      const response = await apiFetch(`https://inventrack-backend-aofg.onrender.com/api/suppliers/${supplier.id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not delete supplier.");
      }
      setSupplierMessage("Supplier deleted successfully.");
      await refreshSuppliers();
    } catch (err) {
      setSupplierMessage(err.message || "Could not delete supplier.");
    }
  }

  const filteredSuppliers = suppliers.filter((supplier) => {
    const query = supplierSearch.trim().toLowerCase();
    return !query ||
      String(supplier.supplier_name || "").toLowerCase().includes(query) ||
      String(supplier.contact_person || "").toLowerCase().includes(query) ||
      String(supplier.phone || "").toLowerCase().includes(query) ||
      String(supplier.email || "").toLowerCase().includes(query);
  });

  async function refreshPurchases() {
    if (!authToken) return;
    setPurchasesLoading(true);
    setPurchaseMessage("");
    try {
      const response = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/purchases");
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load purchase history.");
      }
      setPurchases(result.data || []);
    } catch (err) {
      setPurchaseMessage(err.message || "Could not load purchase history.");
    } finally {
      setPurchasesLoading(false);
    }
  }

  useEffect(() => {
    if (activePage === "Purchases" && currentUser?.role === "admin") {
      refreshPurchases();
      refreshSuppliers();
      refreshProducts();
    }
  }, [activePage, authToken, currentUser?.role]);

  // Load sales and purchase data for the dashboard analytics.
  useEffect(() => {
    if (activePage === "Dashboard" && authToken) {
      refreshSalesHistory();
      if (currentUser?.role === "admin") refreshPurchases();
    }
  }, [activePage, authToken, currentUser?.role]);

  function addPurchaseItem(event) {
    event.preventDefault();
    const product = products.find(
      (item) => Number(item.id) === Number(purchaseItemDraft.product_id)
    );
    const quantity = Number(purchaseItemDraft.quantity);
    const price = Number(purchaseItemDraft.purchase_price);

    if (!product) {
      setPurchaseMessage("Please select a product.");
      return;
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      setPurchaseMessage("Enter a valid purchase quantity.");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setPurchaseMessage("Enter a valid purchase price.");
      return;
    }

    setPurchaseItems((current) => {
      const existing = current.find(
        (item) => Number(item.product_id) === Number(product.id)
      );
      if (existing) {
        return current.map((item) =>
          Number(item.product_id) === Number(product.id)
            ? { ...item, quantity: item.quantity + quantity, purchase_price: price }
            : item
        );
      }
      return [...current, {
        product_id: Number(product.id),
        product_name: product.name,
        sku: product.sku,
        quantity,
        purchase_price: price,
      }];
    });
    setPurchaseItemDraft({ product_id: "", quantity: "1", purchase_price: "" });
    setPurchaseMessage("");
  }

  async function handleCreatePurchase(event) {
    event.preventDefault();
    if (!purchaseForm.supplier_id) {
      setPurchaseMessage("Please select a supplier.");
      return;
    }
    if (purchaseItems.length === 0) {
      setPurchaseMessage("Add at least one product to this purchase.");
      return;
    }

    setPurchaseSaving(true);
    setPurchaseMessage("");
    try {
      const response = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplier_id: Number(purchaseForm.supplier_id),
          purchase_date: purchaseForm.purchase_date,
          notes: purchaseForm.notes.trim(),
          items: purchaseItems.map((item) => ({
            product_id: Number(item.product_id),
            quantity: Number(item.quantity),
            purchase_price: Number(item.purchase_price),
          })),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not record purchase.");
      }

      setPurchaseMessage(
        `Purchase ${result.purchaseNumber} recorded successfully. Total: ${formatCurrency(result.totalAmount)}. Stock has been updated.`
      );
      setPurchaseForm({
        supplier_id: "",
        purchase_date: new Date().toLocaleDateString("en-CA"),
        notes: "",
      });
      setPurchaseItems([]);
      await Promise.all([refreshPurchases(), refreshProducts()]);
    } catch (err) {
      setPurchaseMessage(err.message || "Could not record purchase.");
    } finally {
      setPurchaseSaving(false);
    }
  }

  async function handleResetTransactions() {
    if (currentUser?.role !== "admin") {
      setResetMessage("Only administrators can reset transaction data.");
      setResetMessageType("error");
      return;
    }

    if (!resetAcknowledged || resetConfirmationText.trim() !== "RESET TRANSACTION DATA") {
      setResetMessage("Please complete both confirmation steps before continuing.");
      setResetMessageType("error");
      return;
    }

    const confirmed = window.confirm(
      "This will permanently delete all sales, purchase records, and stock movement history. Products, categories, suppliers, and user accounts will be kept. Continue?"
    );
    if (!confirmed) return;

    setResetLoading(true);
    setResetMessage("");
    setResetMessageType("");

    try {
      const response = await apiFetch("https://inventrack-backend-aofg.onrender.com/api/reset/transactions", {
        method: "POST",
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not reset transaction data.");
      }

      // Clear transaction-related UI state after the server confirms the reset.
      setCart([]);
      setLastInvoice(null);
      setSalesHistory([]);
      setSalesReportItems([]);
      setPurchases([]);
      setStockMovements([]);
      setPurchaseItems([]);
      setResetAcknowledged(false);
      setResetConfirmationText("");
      setResetMessage(
        `Reset completed. ${result.deleted?.sales ?? 0} sales and ${result.deleted?.purchases ?? 0} purchases were deleted. Your products and master data were preserved.`
      );
      setResetMessageType("success");

      // Reload current stock and refresh the dashboard's transaction summaries.
      const refreshResults = await Promise.allSettled([
        refreshProducts(),
        refreshSalesHistory(),
        refreshPurchases(),
        refreshStockMovements(),
      ]);
      if (refreshResults.some((item) => item.status === "rejected")) {
        setResetMessage((message) => `${message} Some screen data could not refresh; reload the page if needed.`);
      }
    } catch (err) {
      setResetMessage(err.message || "Reset failed. Please try again.");
      setResetMessageType("error");
    } finally {
      setResetLoading(false);
    }
  }

  const purchaseItemsTotal = purchaseItems.reduce(
    (total, item) => total + Number(item.quantity) * Number(item.purchase_price),
    0
  );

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
    link.download = `inventracker-products-${new Date().toISOString().slice(0, 10)}.csv`;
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
    link.download = `inventracker-sales-${new Date().toISOString().slice(0, 10)}.csv`;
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
  const totalSalesRevenue = sumGrandTotal(validSales);
  const totalPurchaseValue = purchases.reduce(
    (total, purchase) => total + Number(purchase.total_amount || 0), 0
  );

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
    { name: "Suppliers", icon: "♧" },
    { name: "Purchases", icon: "▣" },
    { name: "Reset Test Data", icon: "⚠" },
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
          <h1>InvenTracker</h1>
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
              <h1>InvenTracker</h1>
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
            <h2>InvenTracker</h2>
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
          ["Categories", "Stock Management", "Users", "Suppliers", "Purchases", "Reset Test Data"].includes(activePage) ? (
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

                <div className="stat-card">
                  <div className="stat-icon blue">↗</div>
                  <p>Total Sales Revenue</p>
                  <h2>{salesLoading ? "..." : formatCurrency(totalSalesRevenue)}</h2>
                  <span>Revenue from recorded invoices</span>
                </div>

                {currentUser?.role === "admin" && (
                  <div className="stat-card">
                    <div className="stat-icon purple">▣</div>
                    <p>Total Purchase Value</p>
                    <h2>{purchasesLoading ? "..." : formatCurrency(totalPurchaseValue)}</h2>
                    <span>Value of recorded supplier purchases</span>
                  </div>
                )}
              </div>

              <div className="products-panel" style={{ marginBottom: "24px", padding: "22px" }}>
                <div className="products-header" style={{ marginBottom: "16px" }}>
                  <div>
                    <h2>Sales Performance — Last 7 Days</h2>
                    <p>Daily sales revenue based on saved invoices.</p>
                  </div>
                  <span className="product-count">{formatCurrency(dailySales.reduce((sum, day) => sum + day.total, 0))}</span>
                </div>
                <div className="dashboard-chart-scroll"><div className="dashboard-sales-chart" style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "12px", alignItems: "end", minHeight: "190px" }}>
                  {dailySales.map((day) => (
                    <div key={day.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", minWidth: 0 }}>
                      <strong style={{ fontSize: "11px", color: "#64748b", textAlign: "center", overflowWrap: "anywhere" }}>
                        {day.total > 0 ? formatCurrency(day.total) : "₹0"}
                      </strong>
                      <div style={{ height: "125px", width: "100%", display: "flex", alignItems: "end", background: "#f1f0ff", borderRadius: "8px", overflow: "hidden" }}>
                        <div title={formatCurrency(day.total)} style={{ width: "100%", height: `${Math.max(day.total > 0 ? 8 : 0, (day.total / maxDailySales) * 100)}%`, background: "#5c50e8", borderRadius: "8px 8px 0 0" }} />
                      </div>
                      <span style={{ fontSize: "12px", color: "#64748b" }}>{day.label}</span>
                    </div>
                  ))}
                </div></div>
              </div>

              <div className="products-panel dashboard-analytics-panel" style={{ marginBottom: "24px", padding: "22px" }}>
                <div className="products-header" style={{ marginBottom: "16px" }}>
                  <div>
                    <h2>Top-Selling Products</h2>
                    <p>Ranked by total units sold across recorded invoices.</p>
                  </div>
                  <span className="product-count">Top {topProducts.length}</span>
                </div>
                {salesLoading ? (
                  <p className="table-message">Loading sales analytics...</p>
                ) : topProducts.length === 0 ? (
                  <p className="table-message">No sales items are available yet. Create an invoice to see top-selling products.</p>
                ) : (
                  <div className="table-wrapper">
                    <table className="products-table">
                      <thead>
                        <tr><th>Rank</th><th>Product</th><th>SKU</th><th>Units Sold</th><th>Sales Revenue</th></tr>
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
              </div>

              <div className="products-panel dashboard-analytics-panel low-stock-panel" style={{ marginBottom: "24px", padding: "22px" }}>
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
                  <div className="table-wrapper dashboard-low-stock-table">
                    <table className="products-table dashboard-low-stock-grid" style={{ width: "100%" }}>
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
                  <strong>Live business overview</strong>
                  <p>
                    Analytics are calculated from your current products, saved invoices and supplier purchases.
                    Sales revenue is based on recorded invoice totals; purchase value is based on recorded purchase totals.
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
          `https://inventrack-backend-aofg.onrender.com/api/products/${product.id}`,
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
                      <p className="invoice-print-brand">InvenTracker</p>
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

          {activePage === "Suppliers" && (
            <div className="products-panel">
              {currentUser?.role !== "admin" ? (
                <p className="table-message error-message">Only administrators can manage suppliers.</p>
              ) : (
                <>
                  <div className="products-header">
                    <div>
                      <h2>All Suppliers</h2>
                      <p>Manage supplier contacts for your inventory purchases.</p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                      <span className="product-count">{suppliers.length} suppliers</span>
                      <button
                        type="button"
                        className="add-product-button"
                        onClick={() => {
                          setEditingSupplier(null);
                          setSupplierForm({ supplier_name: "", contact_person: "", phone: "", email: "", address: "" });
                          setSupplierMessage("");
                          setShowSupplierForm((shown) => !shown);
                        }}
                      >
                        {showSupplierForm ? "Cancel" : "+ Add Supplier"}
                      </button>
                    </div>
                  </div>

                  <div style={{ marginBottom: "18px" }}>
                    <input
                      type="search"
                      aria-label="Search suppliers"
                      placeholder="Search by supplier, contact person, phone or email"
                      value={supplierSearch}
                      onChange={(event) => setSupplierSearch(event.target.value)}
                      style={{ width: "100%", maxWidth: "460px", padding: "11px", border: "1px solid #cbd5e1", borderRadius: "8px", color: "#0f172a", background: "#fff" }}
                    />
                  </div>

                  {(showSupplierForm || editingSupplier) && (
                    <form className="add-product-form" onSubmit={handleSaveSupplier}>
                      <h3>{editingSupplier ? "Edit Supplier" : "Add New Supplier"}</h3>
                      <div className="form-grid">
                        <label>
                          Supplier Name *
                          <input
                            type="text"
                            required
                            maxLength="150"
                            value={editingSupplier ? editingSupplier.supplier_name : supplierForm.supplier_name}
                            onChange={(event) => editingSupplier
                              ? setEditingSupplier({ ...editingSupplier, supplier_name: event.target.value })
                              : setSupplierForm({ ...supplierForm, supplier_name: event.target.value })}
                          />
                        </label>
                        <label>
                          Contact Person
                          <input
                            type="text"
                            maxLength="100"
                            value={editingSupplier ? editingSupplier.contact_person : supplierForm.contact_person}
                            onChange={(event) => editingSupplier
                              ? setEditingSupplier({ ...editingSupplier, contact_person: event.target.value })
                              : setSupplierForm({ ...supplierForm, contact_person: event.target.value })}
                          />
                        </label>
                        <label>
                          Phone
                          <input
                            type="tel"
                            maxLength="20"
                            value={editingSupplier ? editingSupplier.phone : supplierForm.phone}
                            onChange={(event) => editingSupplier
                              ? setEditingSupplier({ ...editingSupplier, phone: event.target.value })
                              : setSupplierForm({ ...supplierForm, phone: event.target.value })}
                          />
                        </label>
                        <label>
                          Email
                          <input
                            type="email"
                            maxLength="150"
                            value={editingSupplier ? editingSupplier.email : supplierForm.email}
                            onChange={(event) => editingSupplier
                              ? setEditingSupplier({ ...editingSupplier, email: event.target.value })
                              : setSupplierForm({ ...supplierForm, email: event.target.value })}
                          />
                        </label>
                        <label style={{ gridColumn: "1 / -1" }}>
                          Address
                          <textarea
                            rows="3"
                            value={editingSupplier ? editingSupplier.address : supplierForm.address}
                            onChange={(event) => editingSupplier
                              ? setEditingSupplier({ ...editingSupplier, address: event.target.value })
                              : setSupplierForm({ ...supplierForm, address: event.target.value })}
                            style={{ width: "100%", padding: "11px", border: "1px solid #cbd5e1", borderRadius: "8px", color: "#0f172a", background: "#fff" }}
                          />
                        </label>
                      </div>
                      <button className="add-product-button" type="submit" disabled={supplierSaving}>
                        {supplierSaving ? "Saving..." : editingSupplier ? "Save Changes" : "Add Supplier"}
                      </button>
                      <button
                        type="button"
                        onClick={() => { setEditingSupplier(null); setShowSupplierForm(false); }}
                        style={{ marginLeft: "10px" }}
                      >
                        Cancel
                      </button>
                    </form>
                  )}

                  {supplierMessage && <p className="form-message">{supplierMessage}</p>}

                  {suppliersLoading ? (
                    <p className="table-message">Loading suppliers...</p>
                  ) : suppliers.length === 0 ? (
                    <p className="table-message">No suppliers added yet. Select Add Supplier to create your first supplier.</p>
                  ) : filteredSuppliers.length === 0 ? (
                    <p className="table-message">No suppliers match your search.</p>
                  ) : (
                    <div className="table-wrapper">
                      <table className="products-table">
                        <thead>
                          <tr>
                            <th>Supplier</th>
                            <th>Contact Person</th>
                            <th>Phone</th>
                            <th>Email</th>
                            <th>Address</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredSuppliers.map((supplier) => (
                            <tr key={supplier.id}>
                              <td className="product-name">{supplier.supplier_name}</td>
                              <td>{supplier.contact_person || "—"}</td>
                              <td>{supplier.phone || "—"}</td>
                              <td>{supplier.email || "—"}</td>
                              <td>{supplier.address || "—"}</td>
                              <td>
                                <button type="button" className="edit-button" onClick={() => startEditSupplier(supplier)}>
                                  Edit
                                </button>
                                <button type="button" className="delete-button" onClick={() => handleDeleteSupplier(supplier)}>
                                  Delete
                                </button>
                              </td>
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

          {activePage === "Purchases" && (
            <div className="products-panel">
              {currentUser?.role !== "admin" ? (
                <p className="table-message error-message">Only administrators can manage purchases.</p>
              ) : (
                <>
                  <div className="products-header">
                    <div>
                      <h2>Purchase Management</h2>
                      <p>Record supplier purchases and automatically update product stock.</p>
                    </div>
                    <span className="product-count">{purchases.length} purchase(s)</span>
                  </div>

                  <form className="add-product-form" onSubmit={handleCreatePurchase}>
                    <h3>Record New Purchase</h3>
                    <div className="form-grid">
                      <label>
                        Supplier *
                        <select
                          required
                          value={purchaseForm.supplier_id}
                          onChange={(event) => setPurchaseForm({ ...purchaseForm, supplier_id: event.target.value })}
                        >
                          <option value="">Select supplier</option>
                          {suppliers.map((supplier) => (
                            <option key={supplier.id} value={supplier.id}>{supplier.supplier_name}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Purchase Date *
                        <input
                          type="date"
                          required
                          value={purchaseForm.purchase_date}
                          onChange={(event) => setPurchaseForm({ ...purchaseForm, purchase_date: event.target.value })}
                        />
                      </label>
                      <label style={{ gridColumn: "1 / -1" }}>
                        Notes
                        <textarea
                          rows="2"
                          value={purchaseForm.notes}
                          onChange={(event) => setPurchaseForm({ ...purchaseForm, notes: event.target.value })}
                          placeholder="Optional purchase notes"
                        />
                      </label>
                    </div>

                    <div style={{ marginTop: "20px" }}>
                      <h3>Add Products</h3>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px", alignItems: "end" }}>
                        <label>
                          Product *
                          <select
                            value={purchaseItemDraft.product_id}
                            onChange={(event) => {
                              const selected = products.find((product) => Number(product.id) === Number(event.target.value));
                              setPurchaseItemDraft({
                                ...purchaseItemDraft,
                                product_id: event.target.value,
                                purchase_price: selected ? String(selected.purchase_price ?? "") : "",
                              });
                            }}
                          >
                            <option value="">Select product</option>
                            {products.map((product) => (
                              <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Quantity *
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={purchaseItemDraft.quantity}
                            onChange={(event) => setPurchaseItemDraft({ ...purchaseItemDraft, quantity: event.target.value })}
                          />
                        </label>
                        <label>
                          Purchase Price (₹) *
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={purchaseItemDraft.purchase_price}
                            onChange={(event) => setPurchaseItemDraft({ ...purchaseItemDraft, purchase_price: event.target.value })}
                          />
                        </label>
                        <button type="button" className="add-product-button" onClick={addPurchaseItem}>
                          + Add Item
                        </button>
                      </div>
                    </div>

                    {purchaseItems.length > 0 && (
                      <div className="table-wrapper" style={{ marginTop: "18px" }}>
                        <table className="products-table">
                          <thead>
                            <tr><th>Product</th><th>SKU</th><th>Quantity</th><th>Unit Price</th><th>Subtotal</th><th>Action</th></tr>
                          </thead>
                          <tbody>
                            {purchaseItems.map((item) => (
                              <tr key={item.product_id}>
                                <td className="product-name">{item.product_name}</td>
                                <td>{item.sku || "—"}</td>
                                <td>{item.quantity}</td>
                                <td>{formatCurrency(item.purchase_price)}</td>
                                <td>{formatCurrency(item.quantity * item.purchase_price)}</td>
                                <td>
                                  <button
                                    type="button"
                                    className="delete-button"
                                    onClick={() => setPurchaseItems((current) => current.filter((row) => row.product_id !== item.product_id))}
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

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginTop: "18px" }}>
                      <strong style={{ fontSize: "18px" }}>Purchase Total: {formatCurrency(purchaseItemsTotal)}</strong>
                      <button className="add-product-button" type="submit" disabled={purchaseSaving || purchaseItems.length === 0 || suppliers.length === 0}>
                        {purchaseSaving ? "Saving Purchase..." : "Save Purchase"}
                      </button>
                    </div>
                    {suppliers.length === 0 && (
                      <p className="table-message">Add a supplier in the Suppliers section before recording a purchase.</p>
                    )}
                    {purchaseMessage && <p className="form-message" role="status">{purchaseMessage}</p>}
                  </form>

                  <div className="section-heading" style={{ marginTop: "28px" }}>
                    <div>
                      <h2>Purchase History</h2>
                      <p>Previously recorded supplier purchases.</p>
                    </div>
                    <button type="button" onClick={refreshPurchases} disabled={purchasesLoading}>
                      {purchasesLoading ? "Refreshing..." : "Refresh"}
                    </button>
                  </div>
                  {purchasesLoading ? (
                    <p className="table-message">Loading purchase history...</p>
                  ) : purchases.length === 0 ? (
                    <p className="table-message">No purchases recorded yet.</p>
                  ) : (
                    <div className="table-wrapper">
                      <table className="products-table">
                        <thead>
                          <tr><th>Purchase No.</th><th>Supplier</th><th>Date</th><th>Items</th><th>Total Amount</th></tr>
                        </thead>
                        <tbody>
                          {purchases.map((purchase) => (
                            <tr key={purchase.id}>
                              <td className="product-name">{purchase.purchase_number}</td>
                              <td>{purchase.supplier_name || "—"}</td>
                              <td>{purchase.purchase_date ? new Date(`${String(purchase.purchase_date).slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN") : "—"}</td>
                              <td>{purchase.total_items}</td>
                              <td><strong>{formatCurrency(purchase.total_amount)}</strong></td>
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

          {activePage === "Reset Test Data" && (
            <div className="products-panel">
              {currentUser?.role !== "admin" ? (
                <p className="table-message error-message">Only administrators can reset transaction data.</p>
              ) : (
                <div style={{ maxWidth: "820px" }}>
                  <div style={{ padding: "20px", border: "1px solid #fecaca", borderRadius: "12px", background: "#fff7f7", marginBottom: "22px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px" }}>
                      <span style={{ fontSize: "26px" }}>⚠️</span>
                      <h2 style={{ margin: 0, color: "#991b1b" }}>Reset transaction data</h2>
                    </div>
                    <p style={{ margin: "0 0 14px", color: "#7f1d1d", lineHeight: 1.6 }}>
                      This action permanently removes your test transactions. It cannot be undone.
                      Take a database backup before continuing.
                    </p>
                    <strong style={{ color: "#7f1d1d" }}>The following records will be deleted:</strong>
                    <ul style={{ color: "#7f1d1d", lineHeight: 1.8, marginBottom: 0 }}>
                      <li>Sales invoices and their line items</li>
                      <li>Purchase records and their line items</li>
                      <li>Stock movement history</li>
                    </ul>
                  </div>

                  <div style={{ padding: "20px", border: "1px solid #dbe3ef", borderRadius: "12px", marginBottom: "22px" }}>
                    <h3 style={{ marginTop: 0 }}>What will be preserved?</h3>
                    <ul style={{ lineHeight: 1.9, marginBottom: 0 }}>
                      <li>Products and their current master details</li>
                      <li>Categories</li>
                      <li>Suppliers</li>
                      <li>Admin and Salesman accounts</li>
                      <li>Existing manual stock adjustments (their net effect is retained)</li>
                    </ul>
                  </div>

                  {resetMessage && (
                    <p
                      className={`table-message ${resetMessageType === "error" ? "error-message" : ""}`}
                      role="status"
                      style={{ marginBottom: "16px" }}
                    >
                      {resetMessage}
                    </p>
                  )}

                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "flex", alignItems: "flex-start", gap: "10px", lineHeight: 1.5 }}>
                      <input
                        type="checkbox"
                        checked={resetAcknowledged}
                        onChange={(event) => {
                          setResetAcknowledged(event.target.checked);
                          setResetMessage("");
                        }}
                        disabled={resetLoading}
                        style={{ marginTop: "4px" }}
                      />
                      <span>I understand that all sales, purchases, and stock movement history will be permanently deleted.</span>
                    </label>
                  </div>

                  <div style={{ marginBottom: "20px" }}>
                    <label htmlFor="reset-confirmation" style={{ display: "block", fontWeight: 600, marginBottom: "8px" }}>
                      Type RESET TRANSACTION DATA to confirm
                    </label>
                    <input
                      id="reset-confirmation"
                      type="text"
                      value={resetConfirmationText}
                      onChange={(event) => {
                        setResetConfirmationText(event.target.value);
                        setResetMessage("");
                      }}
                      placeholder="RESET TRANSACTION DATA"
                      autoComplete="off"
                      disabled={resetLoading}
                      style={{
                        width: "100%",
                        maxWidth: "420px",
                        boxSizing: "border-box",
                        padding: "12px 14px",
                        backgroundColor: "#ffffff",
                        color: "#1f2937",
                        border: "1px solid #9ca3af",
                        borderRadius: "6px",
                        fontSize: "15px",
                        lineHeight: 1.4,
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={handleResetTransactions}
                    disabled={
                      resetLoading ||
                      !resetAcknowledged ||
                      resetConfirmationText.trim() !== "RESET TRANSACTION DATA"
                    }
                    style={{ opacity: resetLoading || !resetAcknowledged || resetConfirmationText.trim() !== "RESET TRANSACTION DATA" ? 0.55 : 1, cursor: resetLoading ? "wait" : "pointer" }}
                  >
                    {resetLoading ? "Resetting transaction data..." : "Reset Transaction Data"}
                  </button>
                </div>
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

          {activePage !== "Dashboard" && activePage !== "Products" && activePage !== "Categories" && activePage !== "Stock Management" && activePage !== "Billing" && activePage !== "Sales" && activePage !== "Users" && activePage !== "Suppliers" && activePage !== "Purchases" && activePage !== "Reset Test Data" && (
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
