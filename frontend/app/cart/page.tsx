"use client";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { items, removeItem, updateQty, subtotal, deliveryCharge, total } = useCart();

  if (!items.length) return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <p className="text-6xl mb-6">🛍️</p>
      <h2 className="font-serif text-2xl font-medium mb-3">Your cart is empty</h2>
      <p className="text-gray-500 mb-8">Add some products to get started.</p>
      <Link href="/shop" className="btn-brand">Browse products</Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <h1 className="font-serif text-2xl font-medium mb-8">Shopping Cart ({items.length} items)</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => (
            <div key={`${item.product}-${item.size}`} className="bg-white border border-gray-100 rounded-sm p-4 flex gap-4">
              <div className="relative w-20 h-24 bg-gray-50 rounded-sm overflow-hidden flex-shrink-0">
                {item.image && <Image src={item.image} alt={item.name} fill className="object-cover" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-dark truncate">{item.name}</p>
                <p className="text-xs text-gray-400 mt-1">Size: {item.size}{item.color ? ` · ${item.color}` : ""}</p>
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex items-center border border-gray-200 rounded-sm">
                    <button onClick={() => updateQty(item.product, item.size, item.quantity - 1)} className="w-8 h-8 text-sm hover:bg-gray-50">−</button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <button onClick={() => updateQty(item.product, item.size, item.quantity + 1)} className="w-8 h-8 text-sm hover:bg-gray-50">+</button>
                  </div>
                  <button onClick={() => removeItem(item.product, item.size)} className="text-xs text-gray-400 hover:text-red-500">Remove</button>
                </div>
              </div>
              <div className="text-sm font-medium flex-shrink-0">{formatPrice(item.price * item.quantity)}</div>
            </div>
          ))}
          <Link href="/shop" className="text-sm text-brand hover:underline">← Continue shopping</Link>
        </div>

        {/* Summary */}
        <div className="bg-white border border-gray-100 rounded-sm p-5 h-fit sticky top-20">
          <h3 className="font-serif text-lg font-medium mb-5">Order summary</h3>
          <div className="space-y-3 text-sm text-gray-600 mb-5">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span className={deliveryCharge === 0 ? "text-green-600" : ""}>{deliveryCharge === 0 ? "Free" : formatPrice(deliveryCharge)}</span>
            </div>
            {deliveryCharge > 0 && <p className="text-xs text-gray-400">Add {formatPrice(1500 - subtotal)} more for free delivery</p>}
            <div className="flex justify-between font-medium text-dark text-base pt-3 border-t border-gray-100">
              <span>Total</span><span>{formatPrice(total)}</span>
            </div>
          </div>
          <Link href="/checkout" className="btn-brand w-full justify-center">Proceed to checkout</Link>
          <div className="flex gap-2 justify-center mt-3 flex-wrap">
            {["bKash", "Nagad", "COD", "Card"].map(m => (
              <span key={m} className="text-xs border border-gray-100 px-2 py-1 rounded-sm text-gray-500">{m}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
