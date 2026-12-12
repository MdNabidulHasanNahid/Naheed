# Naheed: Fashion E-commerce for Bangladesh

A full-stack online fashion store built for the Bangladeshi market. Customers browse and filter products, add them to a cart and check out with **bKash, Nagad or Cash on Delivery**, as a guest or with an account. Admins manage products (with image uploads to Cloudinary), move orders through their status pipeline and see sales on a dashboard. Customers get order emails at each step.

| Part | Stack | Folder |
|---|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, React Context | [`frontend/`](frontend) |
| Backend | Node.js, Express, MongoDB Atlas (Mongoose), JWT, Cloudinary, Resend | [`backend/`](backend) |

## Features

**Shop**
- Home page with hero, category grid, promo banner and trending products
- Shop page with search, category/price filters, sorting and pagination (server-rendered for SEO)
- Product pages with image gallery, size and colour variants, live stock, reviews and similar products
- Cart drawer and cart page, wishlist, sitemap generation

**Checkout and orders**
- Guest checkout or logged-in checkout with saved details
- Payment methods: **bKash**, **Nagad** (customer sends money and enters the transaction ID) and **Cash on Delivery**
- Delivery charge by order value (free over ৳1,500)
- Order history, order tracking and cancellation while the order is still pending

**Admin**
- Dashboard with revenue, order graph (7, 30 or 90 days) and top products
- Product create, edit and delete with up to 5 images per product (auto-converted to WebP on Cloudinary)
- Order status pipeline (pending → confirmed → shipped → delivered) with courier name and tracking ID
- User list with activate/deactivate

## Security notes

- **Prices are never trusted from the browser.** The server looks up every product's price in the database, checks stock and recalculates the total itself.
- Quantities are validated (whole numbers from 1 to 20), so a tampered request can't create a negative total.
- Users can only view or cancel their own orders. Admin routes are protected by role.
- Passwords are hashed with bcrypt, auth uses JWT and the API is rate-limited.
- All keys live in `.env` files that are git-ignored. See `backend/.env.example` and `frontend/.env.local.example`.

## How payments work today

bKash and Nagad payments are **manual**, which is how many small Bangladeshi shops run: the customer sends money to the shop's number and enters the transaction ID at checkout, and the admin checks it before confirming the order. The order model already has fields for SSLCommerz payments and Steadfast/Pathao tracking IDs, ready for the API integrations below.

## Roadmap

- bKash Tokenized Checkout API so payments confirm automatically
- SSLCommerz for card payments
- Steadfast / Pathao courier APIs to create parcels and sync tracking automatically
- Admin action to mark mobile-banking payments as verified
- Restore stock when an order is cancelled

## Run it locally

You need **Node.js 18+**, a free **MongoDB Atlas** cluster, and (for images and emails) free **Cloudinary** and **Resend** accounts.

```bash
git clone https://github.com/NHNahid7/Naheed.git
cd Naheed

# 1. Backend: http://localhost:5000
cd backend
npm install
cp .env.example .env        # fill in your MongoDB URI, JWT secret, Cloudinary and Resend keys
npm run dev

# 2. Frontend: http://localhost:3000 (in a second terminal)
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

The full API reference is in [`backend/README.md`](backend/README.md), and the frontend structure is in [`frontend/README.md`](frontend/README.md).

## Deployment

The frontend is set up for **Vercel** and the backend for **Render**, both on free tiers. Set the same environment variables there that you put in your local `.env` files.
