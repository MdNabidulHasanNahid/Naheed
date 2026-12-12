import Link from "next/link";

const CATS = [
  { name: "Women",       href: "/shop?category=Women",       emoji: "👗", count: "243 items" },
  { name: "Men",         href: "/shop?category=Men",         emoji: "👔", count: "189 items" },
  { name: "Kids",        href: "/shop?category=Kids",        emoji: "🧒", count: "97 items"  },
  { name: "Ethnic Wear", href: "/shop?category=Ethnic",      emoji: "🥻", count: "162 items" },
  { name: "Accessories", href: "/shop?category=Accessories", emoji: "👜", count: "78 items"  },
];

export default function CategoryGrid() {
  return (
    <section className="py-12 px-4 md:px-8 max-w-7xl mx-auto">
      <div className="flex items-baseline justify-between mb-8">
        <h2 className="section-title">Shop by Category</h2>
        <Link href="/shop" className="text-sm text-brand hover:underline">View all →</Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {CATS.map(cat => (
          <Link key={cat.name} href={cat.href}
            className="bg-white border border-gray-100 rounded-sm p-4 text-center hover:border-brand hover:-translate-y-1 transition-all duration-200">
            <div className="w-12 h-12 bg-brand/10 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">
              {cat.emoji}
            </div>
            <p className="text-sm font-medium text-dark">{cat.name}</p>
            <p className="text-xs text-gray-400 mt-0.5">{cat.count}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
