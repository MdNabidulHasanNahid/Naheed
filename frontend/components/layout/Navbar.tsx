"use client";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { totalItems, toggleDrawer } = useCart();
  const { user, logout }             = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="font-serif text-xl font-bold text-dark">
          Naheed<span className="text-brand">.</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm text-gray-500">
          <Link href="/shop?sort=-createdAt" className="hover:text-dark transition-colors">New Arrivals</Link>
          <Link href="/shop?category=Women"  className="hover:text-dark transition-colors">Women</Link>
          <Link href="/shop?category=Men"    className="hover:text-dark transition-colors">Men</Link>
          <Link href="/shop?category=Ethnic" className="hover:text-dark transition-colors">Ethnic</Link>
          <Link href="/shop?sort=-comparePrice" className="hover:text-dark transition-colors text-brand font-medium">Sale</Link>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/shop" className="text-gray-500 hover:text-dark text-lg" aria-label="Search">🔍</Link>
          {user ? (
            <div className="relative group">
              <button className="text-gray-500 hover:text-dark text-lg" aria-label="Account">👤</button>
              <div className="absolute right-0 top-8 w-44 bg-white border border-gray-100 rounded-sm shadow-sm opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-opacity">
                <Link href="/account/orders" className="block px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">My orders</Link>
                <Link href="/account/wishlist" className="block px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">Wishlist</Link>
                {user.role === "admin" && <Link href="/admin" className="block px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">Admin</Link>}
                <button onClick={logout} className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-gray-50 border-t border-gray-100">Sign out</button>
              </div>
            </div>
          ) : (
            <Link href="/auth/login" className="text-gray-500 hover:text-dark text-lg" aria-label="Sign in">👤</Link>
          )}
          <button onClick={toggleDrawer} className="relative text-gray-500 hover:text-dark text-lg" aria-label="Cart">
            🛍️
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-brand text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-medium">
                {totalItems > 9 ? "9+" : totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
