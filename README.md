# 🛍️ ShopHub — Production-Ready eCommerce Platform

A full-stack, scalable eCommerce application built with the **MERN stack** — similar to Amazon, Flipkart, and Meesho.

![ShopHub Banner](https://via.placeholder.com/1200x400/2563eb/ffffff?text=ShopHub+eCommerce+Platform)

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│   React.js + Redux Toolkit + Tailwind CSS + Socket.IO Client   │
└─────────────────────────────┬───────────────────────────────────┘
                              │ HTTPS / WSS
┌─────────────────────────────▼───────────────────────────────────┐
│                      NGINX REVERSE PROXY                        │
│              Rate Limiting · SSL Termination · GZIP             │
└──────────────┬──────────────────────────────────┬───────────────┘
               │                                  │
┌──────────────▼──────────────┐  ┌────────────────▼──────────────┐
│     EXPRESS.JS API          │  │    SOCKET.IO SERVER           │
│  JWT Auth · RBAC · Helmet   │  │  Real-time Notifications      │
│  Rate Limiting · Validation │  │  Order Tracking               │
└──────────────┬──────────────┘  └───────────────────────────────┘
               │
    ┌──────────┴──────────┐
    │                     │
┌───▼────┐          ┌─────▼──────┐
│ MongoDB│          │   Redis    │
│Mongoose│          │  Caching   │
└────────┘          └────────────┘
    │
┌───▼────────────────────────────┐
│    EXTERNAL SERVICES           │
│  Razorpay · Stripe · Cloudinary│
│  Nodemailer · Google OAuth     │
└────────────────────────────────┘
```

---

## ✨ Features

### 👤 User Features
- ✅ Registration & Login (Email/Password + Google OAuth)
- ✅ Forgot/Reset Password with email link
- ✅ Email verification
- ✅ Profile management & avatar upload
- ✅ Multiple saved addresses (up to 5)
- ✅ Wishlist with toggle
- ✅ Order history & real-time tracking
- ✅ In-app & email notifications
- ✅ Recently viewed products

### 🛒 Shopping Features
- ✅ Product listings with categories & subcategories
- ✅ Full-text search with autocomplete suggestions
- ✅ Advanced filters (price, rating, brand, availability)
- ✅ Multiple sort options (price, popularity, discount, newest)
- ✅ Flash Sales with countdown timer
- ✅ AI-based product recommendations
- ✅ Product details with image gallery, reviews, ratings
- ✅ Related product suggestions

### 🛍️ Cart & Checkout
- ✅ Add/remove/update cart items
- ✅ Coupon/discount code system
- ✅ Multi-step checkout (Address → Payment → Review)
- ✅ Multiple payment options (Razorpay, Stripe, COD)
- ✅ Order summary with GST breakdown
- ✅ Automatic free shipping above ₹499

### 🏪 Seller Panel
- ✅ Seller registration & approval workflow
- ✅ Add/edit/delete product listings
- ✅ Image upload via Cloudinary
- ✅ Inventory & stock management
- ✅ Order management with status updates
- ✅ Sales analytics dashboard

### ⚙️ Admin Panel
- ✅ Full analytics dashboard (revenue, orders, users)
- ✅ User management (activate/deactivate/change roles)
- ✅ Seller approval/rejection
- ✅ Product approval workflow
- ✅ Order management & status updates
- ✅ Coupon management (create/delete/track usage)
- ✅ Low stock alerts

### ⭐ Reviews & Ratings
- ✅ Star rating system (1-5)
- ✅ Written reviews with title
- ✅ Verified purchase badge
- ✅ Mark reviews as helpful
- ✅ Seller responses
- ✅ Auto-update product rating stats

### ⚡ Real-Time Features
- ✅ Live order status updates via Socket.IO
- ✅ Real-time push notifications
- ✅ New order alerts for admins/sellers

### 🎨 UX & Performance
- ✅ Mobile-first responsive design
- ✅ Dark/Light mode toggle (persisted)
- ✅ Lazy loading for images
- ✅ Code splitting (React.lazy)
- ✅ Loading skeletons
- ✅ Smooth animations (Framer Motion)
- ✅ Search autocomplete with debouncing

### 🔒 Security
- ✅ Password hashing (bcryptjs, 12 rounds)
- ✅ JWT with httpOnly cookies
- ✅ Role-based access control (user/seller/admin)
- ✅ Input validation & sanitization (express-validator)
- ✅ MongoDB injection prevention (mongo-sanitize)
- ✅ Rate limiting (express-rate-limit)
- ✅ Security headers (helmet)
- ✅ Account lockout after failed login attempts
- ✅ CORS configuration

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 7.0+
- npm or yarn

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/shophub.git
cd shophub

# Install backend
cd backend && npm install

# Install frontend
cd ../frontend && npm install
```

### 2. Environment Setup

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your credentials

# Frontend
cd ../frontend
cp .env.example .env
# Edit .env with your API URL
```

### 3. Seed Database

```bash
cd backend
npm run seed
```

This creates:
- 👤 **Admin**: `admin@shophub.com` / `Admin@1234`
- 🏪 **Seller**: `seller@shophub.com` / `Seller@1234`
- 🛍️ **User**: `user@shophub.com` / `User@1234`
- 📦 **10 sample products** across 8 categories
- 🎫 **Test coupons**: `WELCOME10`, `FLAT200`, `FREESHIP`

### 4. Run Development Servers

```bash
# Terminal 1 — Backend
cd backend && npm run dev
# API: http://localhost:5000
# Docs: http://localhost:5000/api-docs

# Terminal 2 — Frontend
cd frontend && npm start
# App: http://localhost:3000
```

---

## 🐳 Docker Setup

```bash
# Copy environment files
cp backend/.env.example backend/.env
# Edit backend/.env with your values

# Build and start all services
docker compose up --build

# Seed the database
docker exec shophub_backend npm run seed
```

**Services:**
| Service  | Port  | URL                          |
|----------|-------|------------------------------|
| Frontend | 3000  | http://localhost:3000        |
| Backend  | 5000  | http://localhost:5000        |
| MongoDB  | 27017 | mongodb://localhost:27017    |
| Redis    | 6379  | redis://localhost:6379       |

---

## 📁 Project Structure

```
shophub/
├── backend/
│   ├── src/
│   │   ├── config/          # DB, Socket.IO, Cloudinary, Swagger
│   │   ├── controllers/     # Route handler logic
│   │   ├── middleware/       # Auth, error handler, rate limit
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express routers
│   │   ├── seed/            # Database seeder
│   │   ├── services/        # Email, notifications
│   │   ├── utils/           # APIFeatures, AppError, logger
│   │   ├── validators/      # Request validation rules
│   │   ├── app.js           # Express app setup
│   │   └── server.js        # Server entry point
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/      # Navbar, Footer, AdminLayout, SellerLayout
│   │   │   ├── common/      # LoadingSpinner, shared UI
│   │   │   └── product/     # ProductCard, StarRating
│   │   ├── pages/
│   │   │   ├── auth/        # Login, Register, ForgotPassword, etc.
│   │   │   ├── admin/       # Dashboard, Users, Products, Orders, etc.
│   │   │   └── seller/      # Dashboard, Products, Orders, AddProduct
│   │   ├── providers/       # SocketProvider
│   │   ├── services/        # Axios API client
│   │   ├── store/
│   │   │   └── slices/      # Redux slices (auth, cart, products, etc.)
│   │   ├── styles/          # Global CSS + Tailwind
│   │   ├── App.js           # Routing + lazy loading
│   │   └── index.js         # Entry point
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
│
├── docker/                  # Nginx configs
├── .github/
│   └── workflows/
│       └── ci-cd.yml        # GitHub Actions pipeline
├── docker-compose.yml
└── README.md
```

---

## 🔌 API Endpoints

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint                            | Description                    | Auth    |
|--------|-------------------------------------|--------------------------------|---------|
| POST   | `/auth/register`                    | Register user                  | Public  |
| POST   | `/auth/login`                       | Login                          | Public  |
| POST   | `/auth/google`                      | Google OAuth login             | Public  |
| POST   | `/auth/forgot-password`             | Send reset link                | Public  |
| PUT    | `/auth/reset-password/:token`       | Reset password                 | Public  |
| GET    | `/auth/me`                          | Get current user               | Auth    |
| GET    | `/products`                         | Get products (filters/search)  | Public  |
| GET    | `/products/:id`                     | Get single product             | Public  |
| POST   | `/products`                         | Create product                 | Seller  |
| GET    | `/products/recommendations`         | AI recommendations             | Public  |
| GET    | `/products/flash-sale`              | Flash sale products            | Public  |
| GET    | `/cart`                             | Get cart                       | Auth    |
| POST   | `/cart`                             | Add to cart                    | Auth    |
| PUT    | `/cart/:itemId`                     | Update quantity                | Auth    |
| DELETE | `/cart/:itemId`                     | Remove from cart               | Auth    |
| POST   | `/orders`                           | Create order                   | Auth    |
| GET    | `/orders/my`                        | Get user's orders              | Auth    |
| PUT    | `/orders/:id/cancel`                | Cancel order                   | Auth    |
| POST   | `/payments/razorpay/create/:id`     | Create Razorpay order          | Auth    |
| POST   | `/payments/razorpay/verify`         | Verify payment                 | Auth    |
| POST   | `/reviews`                          | Create review                  | Auth    |
| GET    | `/reviews/product/:id`              | Get product reviews            | Public  |
| POST   | `/wishlist/:productId`              | Toggle wishlist                | Auth    |
| GET    | `/admin/dashboard`                  | Admin analytics                | Admin   |
| GET    | `/admin/sellers`                    | Get all sellers                | Admin   |
| PUT    | `/admin/sellers/:id/approve`        | Approve seller                 | Admin   |

📖 Full API docs at: `http://localhost:5000/api-docs`

---

## 🎫 Test Coupons

| Code       | Type       | Value    | Min Order |
|------------|------------|----------|-----------|
| WELCOME10  | Percentage | 10% off  | ₹299      |
| FLAT200    | Fixed      | ₹200 off | ₹999      |
| FREESHIP   | Shipping   | Free     | None      |

---

## 🌐 Environment Variables

### Backend (`backend/.env`)

| Variable                | Required | Description                    |
|-------------------------|----------|--------------------------------|
| `MONGO_URI`             | ✅       | MongoDB connection string      |
| `JWT_SECRET`            | ✅       | JWT signing secret (32+ chars) |
| `GOOGLE_CLIENT_ID`      | ✅       | Google OAuth client ID         |
| `SMTP_HOST`             | ✅       | Email SMTP host                |
| `SMTP_USER`             | ✅       | Email username                 |
| `SMTP_PASS`             | ✅       | Email password/app password    |
| `CLOUDINARY_CLOUD_NAME` | ✅       | Cloudinary cloud name          |
| `CLOUDINARY_API_KEY`    | ✅       | Cloudinary API key             |
| `CLOUDINARY_API_SECRET` | ✅       | Cloudinary API secret          |
| `RAZORPAY_KEY_ID`       | ⚠️       | Razorpay key (for payments)    |
| `RAZORPAY_KEY_SECRET`   | ⚠️       | Razorpay secret                |
| `STRIPE_SECRET_KEY`     | ⚠️       | Stripe secret key              |

### Frontend (`frontend/.env`)

| Variable                        | Description              |
|---------------------------------|--------------------------|
| `REACT_APP_API_URL`             | Backend API URL          |
| `REACT_APP_SOCKET_URL`          | Socket.IO server URL     |
| `REACT_APP_RAZORPAY_KEY_ID`     | Razorpay public key      |
| `REACT_APP_GOOGLE_CLIENT_ID`    | Google OAuth client ID   |

---

## 🚢 Production Deployment

### 1. Set up GitHub Secrets

In your GitHub repo → Settings → Secrets, add:
- `DEPLOY_HOST` — your server IP
- `DEPLOY_USER` — SSH username
- `DEPLOY_SSH_KEY` — private SSH key
- All environment variables from `.env.example`

### 2. Push to main branch

```bash
git push origin main
# CI/CD pipeline automatically:
# 1. Runs tests
# 2. Builds Docker images
# 3. Pushes to GitHub Container Registry
# 4. SSH deploys to your server
```

---

## 🧪 Tech Stack

| Layer       | Technology                                  |
|-------------|---------------------------------------------|
| Frontend    | React 18, Redux Toolkit, Tailwind CSS       |
| Backend     | Node.js, Express.js                         |
| Database    | MongoDB 7 + Mongoose ODM                   |
| Cache       | Redis (via ioredis)                         |
| Auth        | JWT + Google OAuth 2.0                      |
| Payments    | Razorpay + Stripe                           |
| Storage     | Cloudinary (images)                         |
| Real-time   | Socket.IO                                   |
| Email       | Nodemailer (SMTP)                           |
| DevOps      | Docker, Docker Compose, GitHub Actions      |
| Proxy       | Nginx                                       |

---

## 📝 License

MIT © 2024 ShopHub
