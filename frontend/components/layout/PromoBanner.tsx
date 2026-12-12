import Link from "next/link";

export default function PromoBanner() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 my-12">
      <div className="bg-dark text-white rounded-sm p-8 md:p-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div>
          <h2 className="font-serif text-3xl font-bold mb-3">
            Eid Special <span className="text-brand">Collection</span> is Here
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed mb-6">
            Exclusive designs for the festive season. Free delivery on all orders above ৳1500.
          </p>
          <Link href="/shop?category=Ethnic" className="btn-brand">Shop Eid Collection</Link>
        </div>
        <div className="space-y-3">
          {["Free delivery on orders above ৳1500","7-day easy returns","100% authentic products","WhatsApp support available"].map(f => (
            <div key={f} className="flex items-center gap-3 text-sm text-gray-300">
              <span className="text-brand">✓</span> {f}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
