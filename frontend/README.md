# Naheed Frontend — Next.js 14

**Stack:** Next.js 14 · TypeScript · Tailwind CSS · React Context  
**Deploy:** Vercel (free tier)

---

## Quick Start

```bash
git clone https://github.com/NHNahid7/Naheed.git
cd Naheed/frontend
npm install
cp .env.local.example .env.local    # fill in your values
npm run dev                          # http://localhost:3000
```

---

## Project Structure

```
frontend/
├── app/
│   ├── layout.tsx              ← Root layout, fonts, providers
│   ├── globals.css             ← Tailwind + custom classes
│   ├── page.tsx                ← Homepage (Server Component)
│   ├── shop/
│   │   ├── page.tsx            ← Shop listing (SSR)
│   │   └── ShopClient.tsx      ← Filter/sort/pagination (Client)
│   ├── product/[slug]/
│   │   ├── page.tsx            ← generateMetadata + SSR fetch
│   │   └── ProductDetailClient.tsx
│   ├── cart/page.tsx           ← Cart page
│   ├── checkout/
│   │   ├── page.tsx            ← Checkout form + payment
│   │   └── success/page.tsx    ← Order confirmed
│   ├── auth/
│   │   └── login/page.tsx      ← Login (JWT)
│   └── account/
│       └── orders/page.tsx     ← My orders (protected)
│
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx          ← Sticky nav, cart badge, user menu
│   │   ├── Footer.tsx
│   │   ├── HeroBanner.tsx
│   │   ├── PromoBanner.tsx
│   │   └── TrustBar.tsx
│   ├── product/
│   │   ├── ProductGrid.tsx     ← Grid with quick-add hover
│   │   └── CategoryGrid.tsx
│   └── cart/
│       └── CartDrawer.tsx      ← Slide-in cart sidebar
│
├── context/
│   ├── CartContext.tsx         ← useReducer, localStorage persist
│   └── AuthContext.tsx         ← JWT, auto-rehydrate on refresh
│
└── lib/
    ├── api.ts                  ← Axios client, all API calls
    ├── utils.ts                ← formatPrice, discountPct, cn()
    └── types.ts                ← TypeScript interfaces
```

---

## Key Features

### SEO (per-page metadata)
Each product page calls `generateMetadata()` server-side:
```ts
export async function generateMetadata({ params }) {
  const product = await productApi.get(params.slug);
  return { title: product.name, openGraph: { images: [product.images[0].url] } };
}
```
`next-sitemap` auto-generates `sitemap.xml` and `robots.txt` on every build.

### Cart Context
- `useReducer` for all cart operations (ADD, REMOVE, UPDATE_QTY, CLEAR)
- Auto-persists to `localStorage` — survives page refresh
- `deliveryCharge` auto-calculated: free above ৳1500

### Auth Context
- JWT stored in `localStorage` as `naheed_token`
- On every page load, calls `GET /api/auth/me` to rehydrate user
- Axios interceptor attaches token to every request
- Auto-logout on 401 response

### Protected Routes
Wrap any page in an `useEffect` check:
```ts
useEffect(() => {
  if (!isLoading && !user) router.replace("/auth/login");
}, [user, isLoading]);
```

---

## Deploy on Vercel

1. Push to GitHub
2. Vercel → Import Project → select repo
3. Add Environment Variables:
   - `NEXT_PUBLIC_API_URL` = your Render.com backend URL
   - `NEXT_PUBLIC_SITE_URL` = your Vercel URL
   - `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
4. Deploy — auto-builds on every push to `main`

---

## Add Google OAuth (optional)

In `app/api/auth/[...nextauth]/route.ts`:
```ts
import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const { GET, POST } = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        // Exchange Google token for your own JWT via backend
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/google`, {
          method: "POST", body: JSON.stringify({ token: account.id_token }),
          headers: { "Content-Type": "application/json" },
        });
        const data = await res.json();
        token.accessToken = data.token;
      }
      return token;
    },
  },
});
```
