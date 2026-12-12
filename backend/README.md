# Naheed Fashion Store — Backend API

**Stack:** Node.js · Express · MongoDB Atlas · Cloudinary · Resend  
**Host:** Render.com (free tier)

---

## Quick Start

```bash
git clone https://github.com/NHNahid7/Naheed.git
cd Naheed/backend
npm install
cp .env.example .env     # fill in your keys
npm run dev              # starts with nodemon
```

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login → returns JWT |
| GET | `/api/auth/me` | Get logged-in user (protected) |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products (filter/search/sort/page) |
| GET | `/api/products/:slug` | Product detail + similar products |
| POST | `/api/products` | Create product — **admin** (multipart/form-data) |
| PATCH | `/api/products/:id` | Update product — **admin** |
| DELETE | `/api/products/:id` | Delete product + Cloudinary images — **admin** |
| POST | `/api/products/:id/reviews` | Add review — **user** |

**Query params for GET /api/products:**
- `search` — full-text (Atlas Search)
- `category` — Women / Men / Kids / Ethnic / Accessories
- `minPrice`, `maxPrice`
- `inStock=true`
- `sort` — `-createdAt` / `price` / `-price` / `-totalSold`
- `page`, `limit`

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Place order (guest or user) |
| GET | `/api/orders/my` | My order history — **user** |
| GET | `/api/orders/:id` | Order detail |
| PATCH | `/api/orders/:id/cancel` | Cancel order — **user** |
| PATCH | `/api/orders/:id/status` | Update status — **admin** |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| PATCH | `/api/users/profile` | Update name/phone/address — **user** |
| POST | `/api/users/wishlist/:productId` | Toggle wishlist — **user** |
| GET | `/api/users/wishlist` | Get wishlist — **user** |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard?range=7\|30\|90` | Revenue, graph, top products |
| GET | `/api/admin/orders?status=pending` | All orders with filters |
| GET | `/api/admin/users` | All users |
| PATCH | `/api/admin/users/:id/toggle` | Activate/deactivate user |

---

## Auth — sending the token

```http
Authorization: Bearer <your_jwt_token>
```

---

## MongoDB Atlas Search Setup

In Atlas UI → Search Indexes → Create Index:
- **Index name:** `product_search`
- **Collection:** `products`
- Fields: `name` (text), `description` (text), `tags` (text)

---

## Folder Structure

```
naheed-backend/
├── server.js               ← Entry point
├── config/
│   ├── cloudinary.js       ← Cloudinary + Multer setup
│   └── db.js
├── models/
│   ├── User.model.js       ← bcrypt, addresses, wishlist
│   ├── Product.model.js    ← variants, reviews, tags, slug
│   └── Order.model.js      ← full lifecycle, auto Order ID
├── controllers/
│   ├── auth.controller.js
│   ├── product.controller.js
│   ├── order.controller.js
│   └── admin.controller.js ← aggregation pipelines
├── routes/
│   ├── auth.routes.js
│   ├── product.routes.js
│   ├── order.routes.js
│   ├── user.routes.js
│   └── admin.routes.js
├── middleware/
│   └── auth.middleware.js  ← protect + adminOnly
└── utils/
    ├── jwt.js              ← sign + send token
    └── email.js            ← Resend order emails
```

---

## Deploy on Render.com

1. Push code to GitHub
2. Render → New Web Service → connect repo
3. Build command: `npm install`
4. Start command: `npm start`
5. Add all `.env` variables in Render's Environment tab

