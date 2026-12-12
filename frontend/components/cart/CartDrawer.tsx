"use client";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";

export default function CartDrawer() {
  const { items, isOpen, toggleDrawer, removeItem, updateQty, totalItems, subtotal, deliveryCharge, total } = useCart();

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 z-40" onClick={toggleDrawer} aria-hidden="true"/>
      )}
      {/* Drawer */}
      <div className={`fixed top-0 right-0 h-full w-full md:w-96 bg-white z-50 flex flex-col transition-transform duration-300 ${isOpen ? "translate-x-0" : "translate-x-full"}`}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-serif text-lg font-medium">Cart ({totalItems})</h2>
          <button onClick={toggleDrawer} className="text-2xl text-gray-400 hover:text-dark" aria-label="Close cart">×</button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {!items.length ? (
            <div className="text-center py-16">
              <p className="text-4xl mb-4">🛍️</p>
              <p className="text-gray-400 text-sm">Your cart is empty</p>
              <button onClick={toggleDrawer} className="mt-4 text-brand text-sm hover:underline">Continue shopping</button>
            </div>
          ) : items.map(item => (
            <div key={`${item.product}-${item.size}`} className="flex gap-3">
              <div className="relative w-16 h-20 bg-gray-50 rounded-sm overflow-hidden flex-shrink-0">
                {item.image && <Image src={item.image} alt={item.name} fill className="object-cover"/>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-dark truncate">{item.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">Size: {item.size}</p>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center border border-gray-200 rounded-sm">
                    <button onClick={() => updateQty(item.product, item.size, item.quantity - 1)} className="w-7 h-7 text-sm hover:bg-gray-50">−</button>
                    <span className="w-7 text-center text-xs font-medium">{item.quantity}</span>
                    <button onClick={() => updateQty(item.product, item.size, item.quantity + 1)} className="w-7 h-7 text-sm hover:bg-gray-50">+</button>
                  </div>
                  <span className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</span>
                </div>
              </div>
              <button onClick={() => removeItem(item.product, item.size)} className="text-gray-300 hover:text-red-400 text-lg flex-shrink-0 self-start" aria-label="Remove">×</button>
            </div>
          ))}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 px-5 py-5">
            <div className="flex justify-between text-sm text-gray-500 mb-1">
              <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500 mb-3">
              <span>Delivery</span>
              <span className={deliveryCharge === 0 ? "text-green-600" : ""}>{deliveryCharge === 0 ? "Free" : formatPrice(deliveryCharge)}</span>
            </div>
            <div className="flex justify-between font-medium text-dark mb-4">
              <span>Total</span><span>{formatPrice(total)}</span>
            </div>
            <Link href="/checkout" onClick={toggleDrawer} className="btn-brand w-full justify-center">
              Checkout
            </Link>
            <Link href="/cart" onClick={toggleDrawer} className="block text-center text-sm text-gray-400 hover:text-dark mt-3">
              View full cart
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
