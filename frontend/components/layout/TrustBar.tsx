const TRUST = [
  { icon: "🚚", title: "Free delivery",   sub: "On orders above ৳1500" },
  { icon: "↩️",  title: "Easy returns",    sub: "7-day return policy" },
  { icon: "🔒", title: "Secure payment",  sub: "bKash, COD, Card" },
  { icon: "💬", title: "24/7 Support",    sub: "Always here for you" },
];

export default function TrustBar() {
  return (
    <div className="bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100">
        {TRUST.map(t => (
          <div key={t.title} className="flex items-center gap-3 py-6 px-6">
            <span className="text-2xl">{t.icon}</span>
            <div>
              <p className="text-sm font-medium text-dark">{t.title}</p>
              <p className="text-xs text-gray-400">{t.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
