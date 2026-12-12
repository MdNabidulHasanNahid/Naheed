"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { orderApi } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";

const DISTRICTS = ["Dhaka","Chittagong","Sylhet","Rajshahi","Khulna","Barisal","Rangpur","Mymensingh"];

type PayMethod = "cod" | "bkash" | "nagad";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, deliveryCharge, total, clearCart } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [payMethod, setPayMethod] = useState<PayMethod>("bkash");
  const [txnId, setTxnId]         = useState("");

  const [form, setForm] = useState({
    fullName: user?.name || "",
    phone:    user?.phone || "",
    email:    user?.email || "",
    address:  "",
    district: "Dhaka",
    note:     "",
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  // Set once an order is placed, so emptying the cart doesn't bounce the user back to /cart
  const orderPlaced = useRef(false);

  useEffect(() => {
    if (!items.length && !orderPlaced.current) router.replace("/cart");
  }, [items.length, router]);

  if (!items.length && !orderPlaced.current) return null;

  const handleSubmit = async () => {
    if (!form.fullName || !form.phone || !form.address) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if ((payMethod === "bkash" || payMethod === "nagad") && !txnId) {
      toast.error(`Please enter your ${payMethod === "bkash" ? "bKash" : "Nagad"} transaction ID.`);
      return;
    }
    setLoading(true);
    try {
      const payload = {
        items: items.map(i => ({ product: i.product, size: i.size, color: i.color, quantity: i.quantity })),
        shippingAddress: { fullName: form.fullName, phone: form.phone, address: form.address, district: form.district, note: form.note },
        payment: { method: payMethod, transactionId: txnId || undefined },
        ...(!user && { guestInfo: { name: form.fullName, email: form.email, phone: form.phone } }),
      };
      const res = await orderApi.place(payload);
      orderPlaced.current = true;
      router.push(`/checkout/success?orderId=${res.data.order.orderId}`);
      clearCart();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Order failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <h1 className="font-serif text-2xl font-medium mb-8">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-5">
          {/* Delivery */}
          <div className="bg-white border border-gray-100 rounded-sm p-5">
            <h2 className="font-medium text-sm uppercase tracking-wide text-gray-500 mb-4">Delivery information</h2>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div><label className="block text-xs text-gray-500 mb-1">Full name *</label>
                <input className="input-field" value={form.fullName} onChange={set("fullName")} placeholder="Your name"/></div>
              <div><label className="block text-xs text-gray-500 mb-1">Phone *</label>
                <input className="input-field" value={form.phone} onChange={set("phone")} placeholder="01XXXXXXXXX"/></div>
            </div>
            <div className="mb-3"><label className="block text-xs text-gray-500 mb-1">Email (for confirmation)</label>
              <input className="input-field" type="email" value={form.email} onChange={set("email")} placeholder="you@example.com"/></div>
            <div className="mb-3"><label className="block text-xs text-gray-500 mb-1">Full address *</label>
              <input className="input-field" value={form.address} onChange={set("address")} placeholder="House, Road, Area"/></div>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div><label className="block text-xs text-gray-500 mb-1">District</label>
                <select className="input-field" value={form.district} onChange={set("district")}>
                  {DISTRICTS.map(d => <option key={d}>{d}</option>)}
                </select></div>
              <div><label className="block text-xs text-gray-500 mb-1">Delivery charge</label>
                <input className="input-field bg-gray-50" readOnly value={deliveryCharge === 0 ? "Free" : `৳${deliveryCharge}`}/></div>
            </div>
            <div><label className="block text-xs text-gray-500 mb-1">Delivery note</label>
              <input className="input-field" value={form.note} onChange={set("note")} placeholder="e.g. Call before delivery..."/></div>
          </div>

          {/* Payment */}
          <div className="bg-white border border-gray-100 rounded-sm p-5">
            <h2 className="font-medium text-sm uppercase tracking-wide text-gray-500 mb-4">Payment method</h2>
            <div className="space-y-3">
              {([
                { id: "bkash", icon: "📱", label: "bKash (Manual)", desc: "Send to our bKash number" },
                { id: "nagad", icon: "💳", label: "Nagad",          desc: "Send to our Nagad number" },
                { id: "cod",   icon: "💵", label: "Cash on Delivery", desc: "Pay when order arrives" },
              ] as { id: PayMethod; icon: string; label: string; desc: string }[]).map(opt => (
                <div key={opt.id} onClick={() => setPayMethod(opt.id)}
                  className={`flex items-center gap-3 p-4 border rounded-sm cursor-pointer transition-colors ${payMethod === opt.id ? "border-dark bg-gray-50" : "border-gray-200 hover:border-gray-300"}`}>
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${payMethod === opt.id ? "border-dark bg-dark" : "border-gray-300"}`}>
                    {payMethod === opt.id && <div className="w-1.5 h-1.5 rounded-full bg-white"/>}
                  </div>
                  <span className="text-xl">{opt.icon}</span>
                  <div><p className="text-sm font-medium">{opt.label}</p><p className="text-xs text-gray-400">{opt.desc}</p></div>
                </div>
              ))}
            </div>
            {(payMethod === "bkash" || payMethod === "nagad") && (
              <div className="mt-4 bg-pink-50 border border-pink-100 rounded-sm p-4">
                <p className="text-sm text-gray-600 mb-2">
                  Send <strong>{formatPrice(total)}</strong> to: <strong className="text-pink-700">01712-345678</strong>
                  {" "}(Select "Send Money" → Personal)
                </p>
                <input className="input-field mt-2" value={txnId} onChange={e => setTxnId(e.target.value)}
                  placeholder={`Enter ${payMethod === "bkash" ? "bKash" : "Nagad"} Transaction ID`}/>
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white border border-gray-100 rounded-sm p-5 h-fit sticky top-20">
          <h3 className="font-serif text-lg font-medium mb-4">Your order</h3>
          <div className="space-y-3 mb-5">
            {items.map(item => (
              <div key={`${item.product}-${item.size}`} className="flex justify-between text-sm">
                <span className="text-gray-600 truncate flex-1 mr-2">{item.name} × {item.quantity}</span>
                <span className="font-medium flex-shrink-0">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-100 pt-4 space-y-2 text-sm text-gray-600 mb-5">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span className={deliveryCharge === 0 ? "text-green-600" : ""}>{deliveryCharge === 0 ? "Free" : formatPrice(deliveryCharge)}</span></div>
            <div className="flex justify-between font-medium text-dark text-base pt-2 border-t border-gray-100">
              <span>Total</span><span>{formatPrice(total)}</span>
            </div>
          </div>
          <button onClick={handleSubmit} disabled={loading}
            className="btn-brand w-full justify-center disabled:opacity-60">
            {loading ? "Placing order..." : "Place order"}
          </button>
          <p className="text-xs text-gray-400 text-center mt-3 flex items-center justify-center gap-1">
            🔒 Secure checkout
          </p>
        </div>
      </div>
    </div>
  );
}
