"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function OrderSuccessContent() {
  const params  = useSearchParams();
  const orderId = params.get("orderId");
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
        <span className="text-4xl">✓</span>
      </div>
      <h1 className="font-serif text-3xl font-bold mb-3">Order placed!</h1>
      <p className="text-gray-500 mb-6">Thank you for shopping with Naheed. You will receive a confirmation email shortly.</p>
      {orderId && (
        <div className="bg-white border border-gray-100 rounded-sm p-4 mb-8 inline-block">
          <p className="text-xs text-gray-400 mb-1">Order ID</p>
          <p className="font-serif text-xl font-medium text-brand">{orderId}</p>
        </div>
      )}
      <div className="flex gap-3 justify-center flex-wrap">
        <Link href="/account/orders" className="btn-primary">Track my order</Link>
        <Link href="/shop" className="btn-outline">Continue shopping</Link>
      </div>
    </div>
  );
}

// useSearchParams() needs a Suspense boundary for Next.js to prerender this page
export default function OrderSuccessPage() {
  return (
    <Suspense fallback={null}>
      <OrderSuccessContent />
    </Suspense>
  );
}
