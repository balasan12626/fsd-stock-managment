# StockPilot AI

**AI-Powered Inventory, Commerce & Business Automation Platform**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![AWS DynamoDB](https://img.shields.io/badge/AWS-DynamoDB-4053D6?logo=amazondynamodb&logoColor=white)](https://aws.amazon.com/dynamodb/)
[![AWS S3](https://img.shields.io/badge/AWS-S3-569A31?logo=amazons3&logoColor=white)](https://aws.amazon.com/s3/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)](https://python.org/)
[![License](https://img.shields.io/badge/License-Not%20Specified-lightgrey)](LICENSE)

---

## Overview

StockPilot AI is a full-stack, multi-role e-commerce and inventory management platform combining a customer-facing online store, a seller management portal, and an admin control panel — backed by AWS DynamoDB, AWS S3, JWT authentication, and a Python AI microservice for demand forecasting.

The platform is designed to demonstrate production-quality engineering across:

- **Inventory management** — stock tracking, low-stock alerts, expiry detection, transaction history
- **E-commerce** — product catalog, shopping cart, order placement, and customer order tracking
- **Seller operations** — product management, order lifecycle management, analytics, supplier management
- **AI forecasting** — Python/scikit-learn demand forecasting served via FastAPI
- **Email automation** — Nodemailer integration with professional HTML templates for all order lifecycle events
- **Business analytics** — real-time revenue metrics, category breakdowns, and forecast-driven reorder recommendations

> **Demo Mode:** The application includes a fully pre-populated in-memory demo store that runs without AWS credentials — suitable for client demonstrations and local development.

---

## Key Features

| Category | Implemented Features |
|---|---|
| **Authentication** | JWT-based login/register for sellers, customers, and admins; bcrypt password hashing; role-based route protection |
| **Seller Portal** | Dashboard with KPI cards and charts, product CRUD, bulk add, order management, transaction history, reports |
| **Customer Portal** | Product browsing, search, category filters, shopping cart, multi-step checkout, order history, order tracking |
| **Admin Panel** | Seller/customer/product/order management, platform statistics, seller performance report |
| **Product Management** | Images via AWS S3, category, price, stock quantity, expiry date, low-stock threshold, SKU |
| **Order Management** | Full lifecycle: Placed → Confirmed → Processing → Packed → Shipped → Delivered / Cancelled; status timeline |
| **Inventory** | Stock deduction on checkout, stock restoration on cancellation, SALE/STOCK\_IN/RETURN transaction records |
| **Email Automation** | Order Placed, Confirmed (+ PDF invoice), Shipped, Delivered, Cancelled emails via Nodemailer; email event log |
| **PDF Invoices** | Server-side PDF generation (pdfkit) with company header, product table, pricing summary |
| **AI Forecasting** | Python/FastAPI microservice; scikit-learn linear regression for 7–90 day demand predictions |
| **AI Copilot** | Natural-language seller assistant answering questions from real inventory and order data |
| **Notifications** | In-app notification bell with unread count, new order / low-stock / expiry alerts |
| **Supplier Management** | Supplier CRUD, purchase order lifecycle (Recommended → Approved → Ordered → Received), auto stock-in on receipt |
| **Returns & Refunds** | Customer return requests, seller approval workflow, stock restoration on receipt |
| **Automation Settings** | Per-seller toggle panel for order emails, low-stock alerts, expiry alerts, AI recommendations, daily reports |
| **Audit Logs** | Action trail for order status changes, product edits, and admin actions |
| **Security** | Helmet, CORS allowlist, XSS sanitization, rate limiting (global + login), input validation, secure S3 uploads |
| **Analytics** | Revenue trend, category revenue breakdown, top product, low-stock summary — all from real data |

---

## Architecture

```mermaid
flowchart TD
    A[React 18 Frontend\nVite + Tailwind CSS] -->|HTTP / Vite proxy| B[Node.js / Express API\nPort 5000]

    B --> C[JWT Auth Middleware\nRole: seller / customer / admin]
    B --> D[Business Controllers\nOrder · Product · Seller · Customer · Admin]
    B --> E[Service Layer\nEmail · Invoice · Inventory · Notification · Audit]
    B --> F[Python AI Service\nFastAPI · scikit-learn · Port 8000]

    D --> G[(AWS DynamoDB\nap-south-1)]
    E --> H[(AWS S3\nProduct images · Logos)]

    subgraph Demo Mode
        I[In-Memory Store\ndemoStore.js]
    end

    B -->|DEMO_MODE=true| I
```

---

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 18, Vite 5, Tailwind CSS, React Router v6 | UI, routing, styling |
| UI Components | Lucide Icons, Chart.js, react-chartjs-2 | Icons and analytics charts |
| Backend | Node.js 18+, Express 4 | REST API server |
| Authentication | JWT (jsonwebtoken), bcryptjs | Token auth, password hashing |
| Database | AWS DynamoDB | Primary NoSQL data store |
| File Storage | AWS S3, multer-s3 | Product images and logos |
| Email | Nodemailer | Transactional email automation |
| PDF Generation | pdfkit | Server-side PDF invoices |
| AI Service | Python 3.12, FastAPI, uvicorn | Forecast microservice host |
| ML | scikit-learn (LinearRegression, IsolationForest), pandas, NumPy | Demand forecasting, anomaly detection |
| Security | Helmet, express-rate-limit, xss-clean, cors | Security hardening |
| Logging | Winston | Structured server logging |
| Validation | express-validator | Input validation middleware |

---

## Project Structure

```text
fsd-stock-managment/
├── backend/
│   ├── config/
│   │   └── awsConfig.js          # DynamoDB + S3 client configuration
│   ├── controllers/              # Route handler functions
│   │   ├── orderController.js
│   │   ├── analyticsController.js
│   │   ├── customerController.js
│   │   ├── productController.js
│   │   ├── sellerController.js
│   │   ├── adminController.js
│   │   ├── adminDashboardController.js
│   │   ├── supplierController.js
│   │   ├── notificationController.js
│   │   ├── automationController.js
│   │   └── returnsController.js
│   ├── data/
│   │   └── demoStore.js          # In-memory demo data (no AWS required)
│   ├── middleware/               # Auth, validation, rate limiting
│   ├── routes/                   # Express route definitions
│   │   ├── demoRoutes.js         # All routes backed by in-memory store
│   │   ├── orderRoutes.js
│   │   ├── analyticsRoutes.js
│   │   ├── supplierRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── automationRoutes.js
│   │   ├── returnsRoutes.js
│   │   ├── customerRoutes.js
│   │   └── publicRoutes.js
│   ├── services/                 # Reusable business logic
│   │   ├── emailService.js       # Nodemailer with SMTP verification
│   │   ├── invoiceService.js     # PDF invoice generation
│   │   ├── inventoryService.js   # Stock deduction / restoration
│   │   ├── notificationService.js
│   │   └── auditService.js
│   ├── templates/                # HTML email templates
│   │   ├── emailComponents.js    # Shared header, footer, tables
│   │   ├── orderConfirmedEmail.js
│   │   ├── orderShippedEmail.js
│   │   ├── orderDeliveredEmail.js
│   │   ├── orderCancelledEmail.js
│   │   ├── orderPlacedEmail.js
│   │   ├── lowStockEmail.js
│   │   ├── expiryAlertEmail.js
│   │   └── dailyReportEmail.js
│   ├── utils/
│   │   ├── logger.js             # Winston structured logger
│   │   ├── response.js           # Standardized success/error helpers
│   │   └── tokenUtils.js         # JWT sign/verify
│   ├── server.js                 # Express app entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PortalLayout.jsx      # Seller dashboard shell (sidebar + topbar)
│   │   │   ├── AICopilot.jsx         # Floating AI chat widget
│   │   │   ├── NotificationPanel.jsx # Bell + notification dropdown
│   │   │   └── ProtectedRoute.jsx    # Role-based route guard
│   │   ├── context/
│   │   │   ├── AuthContext.jsx       # Auth state + login/logout
│   │   │   └── ThemeContext.jsx      # Dark/light mode
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── SellerDashboard.jsx
│   │   │   ├── SellerLogin.jsx / SellerRegister.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── OrderManagement.jsx
│   │   │   ├── SellerAnalytics.jsx
│   │   │   ├── TransactionHistory.jsx
│   │   │   ├── seller/
│   │   │   │   ├── SellerOrders.jsx
│   │   │   │   ├── SellerAnalyticsDashboard.jsx
│   │   │   │   ├── AutomationCenter.jsx
│   │   │   │   └── SupplierManagement.jsx
│   │   │   └── customer/
│   │   │       ├── StoreHome.jsx
│   │   │       ├── ProductDetails.jsx
│   │   │       ├── CartPage.jsx
│   │   │       ├── CheckoutPage.jsx
│   │   │       ├── CustomerLogin.jsx / CustomerSignup.jsx
│   │   │       ├── OrderTracking.jsx
│   │   │       └── StoreHome.jsx
│   │   ├── services/
│   │   │   └── api.js              # Axios instance + all API modules
│   │   └── App.jsx                 # Route definitions
│   ├── vite.config.js
│   └── package.json
├── ai-service/
│   ├── main.py                   # FastAPI app with /predict-demand, /detect-anomaly, /recommend
│   ├── requirements.txt
│   └── test_imports.py
└── README.md
```

---

## Demo Accounts

The application ships with a fully pre-loaded in-memory demo store (activated automatically when AWS credentials are absent).

| Role | Email | Password | Notes |
|---|---|---|---|
| Seller 1 | seller@demo.com | demo1234 | TechVault Electronics — 4 tech products |
| Seller 2 | seller2@demo.com | demo1234 | FreshMart Groceries — 2 food products |
| Customer 1 | customer@demo.com | demo1234 | Arjun Menon |
| Customer 2 | customer2@demo.com | demo1234 | Kavya Reddy |
| Admin | admin@demo.com | demo1234 | Platform admin |

**Pre-loaded products:**

| Product | Category | Price | Stock |
|---|---|---|---|
| Samsung 27" 4K Monitor | Monitors | ₹32,999 | 18 |
| Logitech MX Keys Keyboard | Peripherals | ₹8,499 | 6 (low) |
| Sony WH-1000XM5 Headphones | Audio | ₹24,999 | 24 |
| Apple Magic Mouse | Peripherals | ₹6,999 | 42 |
| Organic Darjeeling Green Tea | Beverages | ₹899 | 120 |
| Cold-Pressed Coconut Oil | Oils & Condiments | ₹549 | 7 (low, expiring) |

---

## Core Workflows

### Order Lifecycle

```mermaid
flowchart LR
    A[Customer\nCheckout] --> B[Stock\nValidated]
    B --> C[Order\nPlaced]
    C --> D[Seller\nNotified]
    D --> E[Seller Confirms]
    E --> F[PDF Invoice\nGenerated]
    F --> G[Confirmation\nEmail Sent]
    G --> H[Processing →\nPacked → Shipped]
    H --> I[Shipping\nEmail Sent]
    I --> J[Delivered]
    J --> K[Delivery\nEmail + Review]

    C -->|Cancel| L[Stock\nRestored]
```

### Inventory Deduction Flow

```mermaid
flowchart TD
    A[Customer Places Order] --> B{Stock Available?}
    B -->|No| C[Return 400 Error]
    B -->|Yes| D[Atomic UpdateCommand\nquantity -= requested]
    D --> E[SALE Transaction\nRecorded]
    E --> F{Below Threshold?}
    F -->|Yes| G[Create Low-Stock\nNotification]
    F -->|No| H[Continue]
    G --> H
```

### AI Demand Forecast Flow

```mermaid
flowchart LR
    A[Seller Requests Forecast] --> B[Fetch SALE Transactions\nfrom DynamoDB]
    B --> C[Aggregate by Date]
    C --> D[POST /predict-demand\nPython AI Service]
    D --> E[scikit-learn\nLinearRegression]
    E --> F[30-Day Forecast Array]
    F --> G[Calculate:\nAvg Daily Sales\nStockout Days\nRecommended Reorder]
    G --> H[Return to Frontend\nwith Explanation]
```

---

## Authentication

The platform implements three independent authentication contexts — seller, customer, and admin — each using separate JWT tokens.

```
POST /api/seller/register   → bcrypt hash → store in DynamoDB → return JWT
POST /api/seller/login      → fetch → bcrypt.compare → return JWT
GET  /api/seller/profile    → verify JWT → authorize('seller') → return profile
```

Tokens are stored in `localStorage` on the frontend and sent as `Authorization: Bearer <token>` headers.

**Security layers:**
- Passwords hashed with bcrypt (10 rounds)
- JWT secret loaded from environment variable only
- Role checked on every protected route via `authorize()` middleware
- Seller data isolation enforced — sellers can only access their own products and orders
- Admin middleware separately validates admin-role tokens

---

## Email Automation

When an order status changes, the backend triggers the appropriate email template:

| Event | Email Sent | Includes |
|---|---|---|
| Order Placed | Customer | Order summary, items, total |
| Order Confirmed | Customer | Full order + PDF invoice attachment |
| Order Shipped | Customer | Tracking number, courier, shipment date |
| Order Delivered | Customer | Delivery confirmation, review CTA |
| Order Cancelled | Customer | Cancellation reason, refund info |
| Low Stock | Seller | Product name, current stock, threshold |
| Expiry Alert | Seller | Products expiring within 30 days |
| Daily Report | Seller | Revenue, orders, units, low stock items |

Email sending is **non-blocking** — a failed SMTP connection does not cause the order update to fail. All email events are logged to the `EmailLogs` table.

---

## AI Service

The Python AI microservice (`ai-service/`) runs independently and exposes three endpoints:

| Endpoint | Method | Purpose |
|---|---|---|
| `/predict-demand` | POST | Linear regression demand forecast for given history + days |
| `/detect-anomaly` | POST | IsolationForest anomaly detection on transaction quantities |
| `/recommend/:productId` | GET | Related product recommendations by category graph |
| `/health` | GET | Service health check |

The backend proxies to the AI service for forecasts and degrades gracefully if the service is unavailable.

---

## API Reference

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/seller/register` | — | Register new seller with logo upload |
| POST | `/api/seller/login` | — | Seller login, returns JWT |
| GET | `/api/seller/profile` | Seller | Get authenticated seller profile |
| POST | `/api/customer/register` | — | Customer registration |
| POST | `/api/customer/login` | — | Customer login |
| POST | `/api/admin/login` | — | Admin login |

### Products

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/seller/products` | Seller | Add product with image upload |
| GET | `/api/product/seller-products` | Seller | Get seller's own products |
| PUT | `/api/seller/products/update` | Seller | Update product |
| DELETE | `/api/product/delete/:id` | Seller | Delete product |
| GET | `/api/customer/products` | — | Public product listing |
| GET | `/api/customer/products/:id` | — | Product detail with seller info |

### Orders

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/orders` | Customer | Place order (validates + deducts stock) |
| GET | `/api/orders/my` | Customer | Customer's order list |
| GET | `/api/orders/:orderId` | Any | Order details |
| GET | `/api/orders/:orderId/invoice` | Any | Download PDF invoice |
| GET | `/api/orders/seller/list` | Seller | Seller's order list with filters |
| PUT | `/api/orders/:orderId/status` | Seller/Admin | Update order status + trigger email |
| GET | `/api/orders/admin/all` | Admin | All platform orders |

### Analytics

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/analytics/stats` | Seller | Dashboard KPIs (revenue, orders, products) |
| GET | `/api/analytics/forecast` | Seller | AI demand forecast |
| GET | `/api/analytics/report` | Seller | Detailed product/transaction report |
| POST | `/api/analytics/copilot` | Seller | AI Copilot natural-language answer |
| GET | `/api/analytics/admin/seller-performance` | Admin | Seller performance ranking |

### Suppliers & Purchase Orders

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET/POST | `/api/suppliers` | Seller | List / create suppliers |
| PUT/DELETE | `/api/suppliers/:id` | Seller | Update / delete supplier |
| GET/POST | `/api/suppliers/purchase-orders` | Seller | Purchase order management |
| PUT | `/api/suppliers/purchase-orders/:id/status` | Seller | Update PO status; auto stock-in on Received |

### Notifications

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/notifications` | Seller | Seller notifications with unread count |
| PUT | `/api/notifications/read-all` | Seller | Mark all notifications as read |
| PUT | `/api/notifications/:id/read` | Seller | Mark single notification as read |

### Automation

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/automation` | Seller | Get seller automation settings |
| PUT | `/api/automation` | Seller | Save automation settings |

### Returns

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/returns` | Customer | Create return request |
| GET | `/api/returns/my` | Customer | Customer's return list |
| GET | `/api/returns/seller` | Seller | Seller's return list |
| PUT | `/api/returns/:id/status` | Seller/Admin | Approve/reject/receive return |

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your values:

```env
# Server
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
DEMO_MODE=false

# CORS (comma-separated origins for production)
CORS_ORIGINS=http://localhost:3000

# AWS
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
S3_BUCKET_NAME=ecommerce-seller-assets

# JWT
JWT_SECRET=change_this_to_a_strong_random_secret
JWT_EXPIRES_IN=24h

# Nodemailer SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM="StockPilot AI <your_email@gmail.com>"

# AI Microservice
AI_SERVICE_URL=http://localhost:8000
```

> **Note:** Setting `DEMO_MODE=true` or omitting `AWS_ACCESS_KEY_ID` activates the in-memory demo store — no AWS account required.

---

## Local Development

### Prerequisites

- Node.js 18+
- npm or yarn
- Python 3.10+ (for AI service)
- AWS account with DynamoDB + S3 (or use demo mode)

### 1. Clone the repository

```bash
git clone https://github.com/balasan12626/fsd-stock-managment.git
cd fsd-stock-managment
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your values (or leave AWS keys blank for demo mode)
npm start
```

Backend runs on **http://localhost:5000**

Health check: `GET /api/health`

### 3. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on **http://localhost:3000**

Vite proxies `/api/*` requests to the backend automatically.

### 4. AI microservice (optional)

```bash
cd ai-service
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

AI service runs on **http://localhost:8000**

If unavailable, the backend degrades gracefully — forecasts return basic projections.

### 5. Verify the application

| URL | Description |
|---|---|
| http://localhost:3000 | Landing page |
| http://localhost:3000/sell/login | Seller login (use demo credentials) |
| http://localhost:3000/shop | Customer store |
| http://localhost:3000/admin/login | Admin panel |
| http://localhost:5000/api/health | Backend health check |
| http://localhost:8000/health | AI service health check |

---

## AWS Setup

### DynamoDB Tables

Create the following tables in your AWS region (`ap-south-1` by default):

| Table | Partition Key | Sort Key |
|---|---|---|
| Sellers | sellerId (S) | — |
| Customers | email (S) | — |
| Products | productId (S) | — |
| Orders | orderId (S) | — |
| Transactions | transactionId (S) | — |
| Carts | email (S) | — |
| Notifications | notificationId (S) | — |
| Suppliers | supplierId (S) | — |
| PurchaseOrders | purchaseOrderId (S) | — |
| EmailLogs | emailLogId (S) | — |
| AuditLogs | auditLogId (S) | — |
| AutomationSettings | sellerId (S) | — |
| Returns | returnId (S) | — |
| Reviews | productId (S) | reviewId (S) |

You can also run the included setup script (requires valid credentials):

```bash
cd backend
node setup-aws.js
```

### S3 Bucket

Create a bucket named `ecommerce-seller-assets` (or your chosen name) with:
- Region: `ap-south-1`
- Folders: `logos/` and `products/`
- CORS policy allowing your frontend domain

### IAM Permissions

Your IAM user/role needs: `dynamodb:*`, `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`

---

## SMTP / Nodemailer Setup

### Gmail

1. Enable 2-Factor Authentication on your Google account
2. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Create an App Password for "Mail"
4. Use your Gmail address as `SMTP_USER` and the 16-character app password as `SMTP_PASS`

### Other providers

| Provider | SMTP Host | Port |
|---|---|---|
| Gmail | smtp.gmail.com | 587 |
| Mailgun | smtp.mailgun.org | 587 |
| Brevo | smtp-relay.brevo.com | 587 |
| Mailtrap (test) | sandbox.smtp.mailtrap.io | 2525 |

> The server starts and operates normally even when SMTP is unconfigured — emails are logged as `MOCK` and no real mail is sent.

---

## Security

| Layer | Measure |
|---|---|
| Passwords | bcrypt with 10 salt rounds |
| Tokens | JWT signed with environment-variable secret only |
| Transport | Helmet (secure HTTP headers), CORS allowlist |
| Input | express-validator on all mutation endpoints; xss-clean on all request bodies |
| Rate Limiting | Global API limiter + stricter login endpoint limiter |
| File Uploads | MIME type validation (images only), 5 MB size cap |
| Errors | Stack traces never exposed in production responses |
| Secrets | All sensitive values loaded from `.env` only; `.env` excluded from version control |
| Audit | Critical actions logged to `AuditLogs` table |

---

## Deployment (Recommended Architecture)

```
Internet
   │
   ▼
Nginx / CloudFront
   │
   ├──▶ Static frontend build (React/Vite dist)
   │
   └──▶ Node.js API (PM2 / ECS / Lambda)
              │
              ├──▶ AWS DynamoDB
              ├──▶ AWS S3
              └──▶ Python AI Service (Gunicorn / ECS)
```

Build the frontend:

```bash
cd frontend && npm run build
```

The `dist/` folder can be served by Nginx, S3 + CloudFront, or any static host.

---

## Roadmap

### Completed ✅

- [x] Seller, customer, and admin authentication (JWT + bcrypt)
- [x] Product management with S3 image upload
- [x] Shopping cart and checkout
- [x] Full order lifecycle (Placed → Delivered / Cancelled)
- [x] Stock deduction and restoration
- [x] Inventory transaction records (SALE, STOCK\_IN, RETURN, ADJUSTMENT)
- [x] Low-stock threshold alerts
- [x] Expiry date tracking
- [x] Email automation (Nodemailer) — all order lifecycle events
- [x] PDF invoice generation (pdfkit)
- [x] AI demand forecasting (Python / scikit-learn / FastAPI)
- [x] AI Business Copilot (natural-language answers from real data)
- [x] Seller analytics dashboard (revenue, orders, category charts)
- [x] Supplier management + purchase order lifecycle
- [x] Returns and refund workflow
- [x] In-app notification center
- [x] Per-seller automation settings
- [x] Audit logging
- [x] Admin dashboard and seller performance reports
- [x] Demo mode (in-memory store, no AWS required)
- [x] Dark/light theme
- [x] Rate limiting, Helmet, XSS protection, CORS allowlist

### Planned 🔮

- [ ] Real-time dashboard updates (WebSockets / SSE)
- [ ] Razorpay / Stripe payment integration with webhook verification
- [ ] Multi-tenant SaaS (company isolation, per-tenant settings)
- [ ] Advanced RBAC with custom role builder
- [ ] Visual workflow automation builder (Zapier-style)
- [ ] WhatsApp notification channel
- [ ] Barcode/QR code scanning (warehouse operations)
- [ ] Multi-warehouse stock management and transfers
- [ ] GST-compliant invoices (CGST/SGST/IGST, HSN codes)
- [ ] Subscription billing plans (Free / Pro / Business)
- [ ] Developer API portal with API keys and webhook delivery
- [ ] Background job queue (Bull / AWS SQS)
- [ ] AI anomaly detection for fraud/risk scoring
- [ ] AI customer segmentation (VIP / At-Risk / Inactive)
- [ ] Product recommendations based on order history

---

## Future Architecture

```mermaid
flowchart TD
    UI[Web + Mobile UI]
    GW[API Gateway]
    CORE[Core Application]
    AUTH[Auth Service]
    AI[AI Services]
    EVENTS[Event Bus]
    WORKER[Worker/Job Queue]
    DB[(DynamoDB)]
    STORE[(S3)]
    NOTIFY[Notification Service\nEmail · WhatsApp · In-App]
    PAY[Payment Provider\nRazorpay / Stripe]

    UI --> GW
    GW --> AUTH
    GW --> CORE
    CORE --> DB
    CORE --> STORE
    CORE --> AI
    CORE --> EVENTS
    EVENTS --> WORKER
    EVENTS --> NOTIFY
    CORE --> PAY
```

*The components shown above represent the planned future architecture. The current implementation uses a direct service-layer pattern without a message broker.*

---

## Why This Project

StockPilot AI is built to demonstrate production-quality full-stack engineering across a realistic business domain. It covers:

| Skill | Demonstrated By |
|---|---|
| Frontend Architecture | React 18 with context, protected routes, Chart.js integration, responsive dark/light UI |
| Backend Architecture | Express with service/controller/middleware separation, standardised response format |
| Database Design | DynamoDB access patterns, condition expressions for atomic stock updates |
| Cloud Integration | AWS DynamoDB, AWS S3 with presigned uploads and MIME validation |
| Authentication | JWT, bcrypt, role-based middleware, multi-role system |
| Email Engineering | Nodemailer with HTML templates, PDF attachments, duplicate prevention, event logging |
| AI Integration | Python FastAPI microservice, scikit-learn ML pipeline, graceful degradation |
| Business Automation | Inventory auto-deduction, low-stock notifications, purchase order auto-stock-in |
| Security | Helmet, rate limiting, XSS sanitisation, CORS, audit logs |
| Analytics | Real revenue/order metrics from database; no fabricated dashboard numbers |

---

## Use Cases

- **Small electronics retailers** managing a product catalog and processing online orders
- **Food and beverage sellers** tracking expiry dates and low-stock thresholds
- **Multi-product sellers** wanting a unified dashboard for inventory, orders, and analytics
- **Freelance developers** demonstrating a complete full-stack + AI + cloud portfolio project

---

## Contributing

```bash
# 1. Fork the repository
# 2. Clone your fork
git clone https://github.com/<your-username>/fsd-stock-managment.git

# 3. Create a feature branch
git checkout -b feature/your-feature-name

# 4. Make your changes and test them

# 5. Commit with a descriptive message
git commit -m "feat: add your feature description"

# 6. Push and open a Pull Request
git push origin feature/your-feature-name
```

Please ensure no `.env` files, credentials, or `node_modules` are included in pull requests.

---

## License

License: Not currently specified.

---

## Author

**Bala Karthekeyan**

GitHub: [https://github.com/balasan12626](https://github.com/balasan12626)

Repository: [https://github.com/balasan12626/fsd-stock-managment](https://github.com/balasan12626/fsd-stock-managment)
