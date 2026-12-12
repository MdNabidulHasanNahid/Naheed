"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { orderApi } from "@/lib/api";
import { Order } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { useRouter } from "next/navigation";

const STATUS_COLORS: Record<string,string> = {
  pending:    "bg-yellow-50 text-yellow-700",
  confirmed:  "bg-blue-50 text-blue-700",
  processing: "bg-orange-50 text-orange-700",
  shipped:    "bg-teal-50 text-teal-700",
  delivered:  "bg-green-50 text-green-700",
  cancelled:  "bg-red-50 text-red-600",
};

export default function MyOrdersPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) { router.replace("/auth/login"); return; }
    if (user) {
      orderApi.myOrders()
        .then(res => setOrders(res.data.orders))
        .finally(() => setLoading(false));
    }
  }, [user, isLoading, router]);

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-4">
      {[1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-sm"/>)}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-10">
      <h1 className="font-serif text-2xl font-medium mb-8">My Orders</h1>
      {!orders.length ? (
        <div className="text-center py-20">
          <p className="text-4xl mb-4">📦</p>
          <p className="text-gray-400 mb-4">No orders yet</p>
          <Link href="/shop" className="btn-brand">Start shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order._id} className="bg-white border border-gray-100 rounded-sm p-5">
              <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
                <div>
                  <p className="text-xs text-gray-400">Order ID</p>
                  <p className="font-medium text-brand font-mono">{order.orderId}</p>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-sm ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-600"}`}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>
              <div className="text-sm text-gray-600 grid grid-cols-3 gap-4 mb-4">
                <div><p className="text-xs text-gray-400">Items</p><p>{order.items.length} item{order.items.length > 1 ? "s" : ""}</p></div>
                <div><p className="text-xs text-gray-400">Total</p><p className="font-medium text-dark">{formatPrice(order.totalAmount)}</p></div>
                <div><p className="text-xs text-gray-400">Payment</p><p className="capitalize">{order.payment.method}</p></div>
              </div>
              {order.trackingId && (
                <p className="text-xs text-teal-600 mb-3">Tracking ID: <strong>{order.trackingId}</strong></p>
              )}
              <div className="flex gap-3">
                <Link href={`/account/orders/${order._id}`} className="text-xs text-brand hover:underline">View details</Link>
                {order.status === "pending" && (
                  <button
                    onClick={async () => {
                      await orderApi.cancel(order._id, "Cancelled by customer");
                      setOrders(prev => prev.map(o => o._id === order._id ? { ...o, status: "cancelled" } : o));
                    }}
                    className="text-xs text-red-400 hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
