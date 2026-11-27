# InvenTrack – Inventory Management System

**Smart Inventory Management Made Simple**

A full-stack inventory management application built to simplify business operations through product management, stock tracking, billing, sales, purchases, and supplier management.

InvenTrack provides a centralized platform with dashboard analytics, automated inventory updates, GST-enabled billing, low-stock alerts, and role-based access control.

---

## 🌐 Live Application

| Resource | Link |
|---|---|
| Live Frontend | [InvenTrack Application](https://inventrack-frontend-l3i6.onrender.com) |
| Backend Deployment | [InvenTrack Backend](https://inventrack-backend-aofg.onrender.com) |
| GitHub Repository | [View Source Code](https://github.com/Ajedh06/inventory-management-system) |

---

## ✨ Features

### 1. Dashboard & Analytics
- View total products and categories.
- Monitor overall inventory value.
- Track sales revenue and purchase value.
- Visualize seven-day sales trends.
- Identify top-selling products.
- Monitor low-stock products.
- View important inventory statistics.

### 2. Product Management
- Add, update, and delete products.
- Maintain product names, SKU, prices, and quantities.
- Organize products using categories.
- Search products by name or SKU.
- Filter products by category and stock status.
- Export product information to CSV.

### 3. Category Management
- Create and manage product categories.
- Organize inventory into meaningful groups.
- Associate products with their respective categories.

### 4. Inventory & Stock Management
- Track available stock quantities.
- Add and update product stock.
- Automatically update stock after sales and purchases.
- Maintain inventory movement history.
- Monitor stock availability.
- Identify products requiring replenishment.

### 5. Billing & Sales Management
- Generate customer invoices.
- Add multiple products to a single invoice.
- Automatically calculate subtotal and GST.
- Calculate final invoice totals.
- Generate unique invoice numbers.
- Print customer invoices.
- Maintain sales transaction history.
- Search and filter sales records.
- Export sales reports to CSV.

### 6. Purchase Management
- Record product purchases.
- Manage purchase transactions.
- Automatically update inventory after purchases.
- Maintain purchase history.
- Track purchase values.

### 7. Supplier Management
- Add and manage supplier information.
- Associate suppliers with purchase records.
- Maintain supplier-related information.

### 8. Authentication & User Management
- JWT-based authentication.
- Password hashing using bcryptjs.
- Admin and Salesman roles.
- Role-based access control.
- Protected backend API routes.
- Admin-only user management.
- Restricted administrative operations.

### 9. Low-Stock Alerts
- Identify products below their configured stock threshold.
- Display low-stock products on the dashboard.
- Help prevent inventory shortages.

### 10. Data Management
- Export product data to CSV.
- Export sales reports to CSV.
- Maintain sales, purchase, and stock movement records.
- Admin-only test-data reset functionality.
- Preserve master records such as products, categories, suppliers, and users during test transaction resets.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Frontend Language | JavaScript |
| Backend Runtime | Node.js |
| Backend Framework | Express.js |
| Backend Language | JavaScript |
| Database | TiDB Cloud (MySQL-compatible) |
| Database Driver | mysql2/promise |
| Authentication | JSON Web Token (JWT) |
| Password Hashing | bcryptjs |
| API Architecture | REST APIs |
| API Testing | Postman |
| Version Control | Git, GitHub |
| Frontend Hosting | Render |
| Backend Hosting | Render |
| Database Hosting | TiDB Cloud |

---

## 🏗️ System Architecture

InvenTrack follows a client-server architecture.

The React frontend communicates with the Node.js and Express backend through REST APIs. The backend handles authentication, business logic, inventory operations, and database interactions.

```text
              USER
                |
                v
          REACT + VITE
            FRONTEND
                |
                v
            REST APIs
                |
                v
        NODE.JS + EXPRESS
          JAVASCRIPT
                |
                v
       AUTHENTICATION
          JWT + bcryptjs
                |
                v
          MYSQL2 DRIVER
                |
                v
           TIDB CLOUD
        MYSQL-COMPATIBLE DB
```

## 🗄️ Database & Integration

InvenTrack uses **TiDB Cloud**, a cloud-hosted, MySQL-compatible database.

The backend connects to the database using the `mysql2/promise` driver.

**Database configuration:**
- Database: `inventory_management`
- Database platform: TiDB Cloud
- Compatibility: MySQL
- Connection driver: mysql2
- Database port: 4000
- Connection security: TLS encryption

The application stores and manages information related to:
- Users and authentication.
- Products and categories.
- Inventory and stock movements.
- Sales and invoices.
- Purchases.
- Suppliers.

The database connection uses environment variables for credentials and secure TLS configuration.

---

## 📂 Project Structure

The following shows the main application organization:

```text
inventory-management-system/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   ├── package.json
│   └── certs/
│       └── ca.pem
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── index.html
│   └── package.json
│
├── .gitignore
└── README.md
```

*Note: This is a simplified representation of the project structure.*

---

## ⚙️ Installation & Setup

### Prerequisites

Install the following:

- Node.js
- npm
- Git
- Visual Studio Code
- TiDB Cloud account or a compatible MySQL database

### 1. Clone the Repository

```bash
git clone https://github.com/Ajedh06/inventory-management-system.git

cd inventory-management-system
```

### 2. Backend Installation

```bash
cd backend

npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend directory.

```env
PORT=5000

JWT_SECRET=your_secure_jwt_secret

DB_HOST=your_database_host
DB_PORT=4000
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_NAME=inventory_management
DB_SSL=true
```

Replace the example values with your actual database credentials.

**Important security practices:**
- Never upload `.env` files to GitHub.
- Never expose database passwords or JWT secrets.
- Keep private credentials in environment variables.
- Use secure TLS connections when connecting to the cloud database.

### 4. Start the Backend

The backend uses `server.js` as its entry point.

```bash
npm start
```

For development:

```bash
npm run dev
```

### 5. Frontend Installation

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Open the local development URL displayed by Vite.

---

## 🔐 Security Implementation

InvenTrack includes several security mechanisms:

- **JWT Authentication:** Validates authenticated users.
- **Password Hashing:** Uses bcryptjs to securely hash passwords.
- **Role-Based Access Control:** Separates Admin and Salesman permissions.
- **Protected API Routes:** Restricts unauthorized access to backend operations.
- **Environment Variables:** Keeps sensitive configuration outside source code.
- **TLS Database Connection:** Secures communication with TiDB Cloud.
- **Admin Authorization:** Restricts administrative operations to authorized users.

---

## ☁️ Deployment & Cloud Infrastructure

InvenTrack is deployed using Render and TiDB Cloud.

| Component | Deployment Platform |
|---|---|
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Database | TiDB Cloud |

### Frontend Deployment
- Connected to the GitHub repository.
- Root directory: `frontend`.
- Build command: `npm install && npm run build`.
- Publish directory: `dist`.

### Backend Deployment
- Connected to the GitHub repository.
- Root directory: `backend`.
- Build command: `npm install`.
- Start command: `npm start`.

### Database Deployment
- Database hosted on TiDB Cloud.
- MySQL-compatible connection using mysql2.
- Secure TLS database connectivity.

**Deployment note:** Render's free backend service may sleep after inactivity, so its first request after a period of inactivity can take longer.

---

## 🧪 Testing

The application has been tested through its main workflows, including:

- User login and authentication.
- Admin and Salesman access permissions.
- Product and category operations.
- Inventory and stock updates.
- Sales and invoice generation.
- GST calculations.
- Purchase management.
- Supplier management.
- Dashboard analytics.
- CSV exports.
- Cloud database connectivity.
- Deployed frontend and backend integration.

---

## 🚀 Future Enhancements

Potential improvements include:

- Barcode and QR code scanning.
- Multi-warehouse inventory management.
- Advanced inventory forecasting.
- Automated email notifications.
- PDF invoice downloads.
- Advanced financial reporting.
- More detailed business analytics.

---

## 👨‍💻 Developer

**Ajedh Prakasan N V**

Computer Science and Engineering Student

- GitHub: [Ajedh06](https://github.com/Ajedh06)
- Project: [InvenTrack – Inventory Management System](https://github.com/Ajedh06/inventory-management-system)

---

**InvenTrack – Smart Inventory Management Made Simple.**
