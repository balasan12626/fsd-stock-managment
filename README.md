# StockPilot AI
### Intelligent Inventory & Commerce Automation Platform

A production-style full-stack web application for multi-vendor stock management, order lifecycle automation, AI-powered demand forecasting, transactional email automation, real-time analytics, and business intelligence.

---

## Features

### Order Management
- Full order lifecycle: `Placed → Confirmed → Processing → Packed → Shipped → Delivered | Cancelled`
- Status history / timeline with timestamps and actor details
- Seller order management with search, filters, and pagination
- Inventory deduction on checkout with race-condition protection
- Stock restoration on cancellation
- PDF invoice generation (downloadable, email attachment)

### Email Automation (Nodemailer)
- Order Placed email
- Order Confirmed email + PDF invoice attachment
- Order Shipped email with tracking details
- Order Delivered email with review CTA
- Order Cancelled email with refund info
- Low Stock Alert emails to seller
- Expiry Alert emails
- Daily Sales Report emails
- Duplicate email prevention
- Email event logging in DynamoDB

### Analytics Dashboard (Real Data Only)
- Today / month / total revenue
- Order counts, pending orders, delivered orders
- Units sold, average order value
- Customer count
- Low stock count + alert list
- Top performing product
- Sales by category (pie chart)
- Revenue trend (last 7 days line chart)
- No mocked, fabricated, or buffed metrics

### AI Business Copilot
- Natural language chat interface inside the seller dashboard
- Answers questions using real DynamoDB data
- Sample: "Which products are selling fastest?", "Show slow-moving products", "Give me today's summary"
- Seller data isolation enforced

### AI Demand Forecast (Python microservice)
- Per-product demand prediction
- Average daily sales, predicted 7/30 day demand
- Days until stockout estimate
- Recommended reorder quantity
- Business-language explanation

### Notification Center
- Real-time notification bell in the seller dashboard header
- Unread count badge
- Mark individual / all as read
- Notification types: New Order, Low Stock, Expiry Alert, Order Cancelled
- Auto-polls every 30 seconds

### Supplier & Purchase Order Management
- Add, edit, delete suppliers
- Create purchase orders from AI recommendations
- Approve → Ordered → Received lifecycle
- Stock auto-updated on PO Received

### Automation Center
- Per-seller toggles for every automated action
- Order Confirmation Email, Shipping Email, Delivery Email
- Low Stock Alert, Expiry Alert, AI Reorder Recommendation
- Daily Report, Weekly Report, Customer Follow-up

### Returns & Refunds
- Customer return request creation
- Seller approval/rejection workflow
- Stock restored automatically on Received
- Refund status tracking

### Audit Logs
- All major actions tracked (order status changes, login, product edits)
- Actor ID, role, action, before/after, timestamp

### Security
- JWT authentication with role-based authorization (seller / customer / admin / superadmin)
- CORS origin allowlist (configurable)
- Helmet security headers
- XSS sanitization on all request bodies
- Rate limiting (global + login endpoints)
- Seller data isolation (no cross-seller data access)
- Secure S3 file upload validation
- Structured error responses (no stack traces in production)

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Chart.js, Lucide Icons |
| Backend | Node.js, Express.js, JWT, bcryptjs, Nodemailer, Multer, PDFKit, Winston |
| Database | AWS DynamoDB (NoSQL) |
| Storage | AWS S3 (product images, logos) |
| AI Service | Python, FastAPI, scikit-learn, pandas, NumPy |
| Security | Helmet, express-rate-limit, xss-clean, CORS |

---

## DynamoDB Tables Required

| Table | Partition Key | Sort Key | Notes |
|---|---|---|---|
| Sellers | sellerId (S) | — | |
| Customers | email (S) | — | |
| Products | productId (S) | — | Add GSI on sellerId |
| Orders | orderId (S) | — | Add GSI on customerEmail, sellerId |
| Transactions | transactionId (S) | — | GSI: SellerTransactionsIndex (sellerId + transactionId) |
| Carts | email (S) | — | |
| Reviews | productId (S) | reviewId (S) | |
| Notifications | notificationId (S) | — | GSI on sellerId |
| Suppliers | supplierId (S) | — | GSI on sellerId |
| PurchaseOrders | purchaseOrderId (S) | — | GSI on sellerId |
| EmailLogs | emailLogId (S) | — | |
| AuditLogs | auditLogId (S) | — | |
| AutomationSettings | sellerId (S) | — | |
| Returns | returnId (S) | — | |
| Admins | adminId (S) | — | |

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your values:

```bash
cp backend/.env.example backend/.env
```

Key variables:

```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
S3_BUCKET_NAME=ecommerce-seller-assets
JWT_SECRET=your_long_random_secret
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM="StockPilot AI <your_email@gmail.com>"
AI_SERVICE_URL=http://localhost:8000
```

---

## SMTP / Nodemailer Setup

### Gmail
1. Enable 2-Factor Authentication on your Google account
2. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Create an App Password for "Mail"
4. Use your Gmail address as `SMTP_USER` and the app password as `SMTP_PASS`

### Other providers
- **Mailgun:** `smtp.mailgun.org:587`
- **Brevo/Sendinblue:** `smtp-relay.brevo.com:587`
- **Mailtrap (test):** Use credentials from [mailtrap.io](https://mailtrap.io)

The server starts even if SMTP is unconfigured — emails are logged as MOCK.

---

## AWS Setup

### DynamoDB
```bash
# Option 1 — run the included setup script (requires valid AWS credentials)
cd backend && node setup-aws.js

# Option 2 — create tables manually in AWS Console
# See table list above
```

### S3 Bucket
- Create bucket: `ecommerce-seller-assets` (or your chosen name)
- Region: `ap-south-1`
- Folders: `logos/` and `products/`
- CORS policy for your frontend domain

### IAM Permissions
Your AWS user needs: `dynamodb:*`, `s3:PutObject`, `s3:GetObject`

---

## Running Locally

### Backend
```bash
cd backend
npm install
cp .env.example .env  # fill in your values
npm start             # production
# or
npm run dev           # nodemon watch mode
```

Backend runs on **http://localhost:5000**

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on **http://localhost:3000** (Vite proxies `/api` to port 5000)

### AI Microservice (optional)
```bash
cd ai-service
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

AI service runs on **http://localhost:8000**

---

## API Overview

### Auth
- `POST /api/seller/register` — seller registration + logo upload
- `POST /api/seller/login` — seller login
- `POST /api/customer/register` — customer registration
- `POST /api/customer/login` — customer login
- `POST /api/admin/register` / `POST /api/admin/login` — admin auth

### Orders
- `POST /api/orders` — create order (customer)
- `GET /api/orders/my` — customer order list
- `GET /api/orders/:orderId` — order details
- `GET /api/orders/:orderId/invoice` — PDF invoice download
- `GET /api/orders/seller/list` — seller order list
- `PUT /api/orders/:orderId/status` — update order status
- `GET /api/orders/admin/all` — admin all orders

### Analytics
- `GET /api/analytics/stats` — seller KPI dashboard
- `GET /api/analytics/forecast` — AI demand forecast
- `GET /api/analytics/report` — detailed seller report
- `POST /api/analytics/copilot` — AI Copilot question

### Notifications
- `GET /api/notifications` — seller notifications
- `PUT /api/notifications/read-all` — mark all read
- `PUT /api/notifications/:id/read` — mark one read

### Suppliers
- `GET/POST /api/suppliers` — list / create suppliers
- `GET/POST /api/suppliers/purchase-orders` — purchase orders
- `PUT /api/suppliers/purchase-orders/:id/status` — update PO status

### Automation
- `GET /api/automation` — get seller automation settings
- `PUT /api/automation` — update settings

### Returns
- `POST /api/returns` — create return request (customer)
- `GET /api/returns/my` — customer return list
- `GET /api/returns/seller` — seller return list
- `PUT /api/returns/:id/status` — update return status

---

## End-to-End Demo Workflow

1. **Register as Customer** → `/shop/signup`
2. **Browse products** → `/shop`
3. **Add to cart** → `/shop/cart`
4. **Checkout** → `/shop/checkout` → Order created, inventory deducted, placed email sent
5. **Register as Seller** → `/sell/register`
6. **Open Orders** → `/sell/orders` → See the new order
7. **Click Confirm Order** → Status → Confirmed, invoice generated, **confirmation email sent to customer**
8. **Mark Shipped** (with tracking #) → shipping email sent
9. **Mark Delivered** → delivery email sent
10. **Customer opens tracking page** → `/orders/:orderId`
11. **Seller checks Analytics** → `/sell/analytics` → real revenue, order count, charts
12. **Seller asks AI Copilot** → sparkle icon in header → "Which product should I reorder first?"
13. **Seller opens Automation Center** → `/sell/automation` → configure email triggers
14. **Add a supplier** → `/sell/suppliers` → create purchase order

---

## Security Notes

- Never commit `.env` to version control (it is in `.gitignore`)
- Use strong, randomly generated `JWT_SECRET` in production
- Configure `CORS_ORIGINS` to your actual frontend domain in production
- Enable DynamoDB encryption at rest
- Set up S3 bucket policies for least-privilege access
- Use IAM roles instead of IAM user keys in production (EC2/ECS/Lambda)

---

## Project Branding

**StockPilot AI** — previously known as a6b Stock Management System

---

*Built with Node.js · React · AWS DynamoDB · AWS S3 · Nodemailer · FastAPI · scikit-learn*
