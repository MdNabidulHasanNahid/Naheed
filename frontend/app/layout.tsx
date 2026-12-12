import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/cart/CartDrawer";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://naheed.com.bd"
  ),
  title: {
    default: "Naheed — Fashion & Clothing Bangladesh",
    template: "%s | Naheed",
  },
  description:
    "Shop the latest fashion from Bangladesh's finest designers. Quality fabrics, timeless cuts. Free delivery above ৳1500.",
  keywords: ["fashion", "clothing", "bangladesh", "saree", "panjabi", "eid collection"],
  openGraph: {
    type:        "website",
    locale:      "en_BD",
    url:         "https://naheed.com.bd",
    siteName:    "Naheed",
    title:       "Naheed — Fashion & Clothing Bangladesh",
    description: "Curated fashion from Bangladesh's finest designers.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Naheed Fashion" }],
  },
  twitter: {
    card:  "summary_large_image",
    title: "Naheed — Fashion & Clothing Bangladesh",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${playfair.variable}`}>
      <body className="bg-gray-50 font-sans text-dark antialiased">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <CartDrawer />
            <main>{children}</main>
            <Footer />
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: "#1a1a1a",
                  color: "#fff",
                  fontSize: "14px",
                  borderLeft: "3px solid #c4894a",
                },
              }}
            />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
