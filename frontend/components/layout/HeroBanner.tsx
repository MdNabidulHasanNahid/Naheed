import Link from "next/link";

export default function HeroBanner() {
  return (
    <section className="bg-dark text-white">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-20 md:py-28 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div>
          <span className="inline-block bg-brand text-white text-xs font-medium px-3 py-1 rounded-sm uppercase tracking-widest mb-6">
            Eid Collection 2025
          </span>
          <h1 className="font-serif text-5xl md:text-6xl font-bold leading-tight mb-6">
            Wear Your <span className="text-brand">Story</span> With Confidence
          </h1>
          <p className="text-gray-400 text-base leading-relaxed mb-8 max-w-md">
            Curated fashion from Bangladesh's finest designers. Quality fabrics, timeless cuts, delivered to your door.
          </p>
          <div className="flex gap-4 flex-wrap">
            <Link href="/shop" className="btn-brand">Shop Collection</Link>
            <Link href="/shop?category=Ethnic" className="btn-outline !text-white !border-white/30 hover:!border-white">
              Explore Ethnic Wear
            </Link>
          </div>
        </div>
        <div className="hidden md:grid grid-cols-2 gap-3">
          {[["👗","Eid Collection"],["👔","Men's Panjabi"],["🥻","Silk Sarees"],["👜","Accessories"]].map(([emoji, label]) => (
            <div key={label} className="bg-gray-800 rounded-sm aspect-[3/4] flex flex-col items-center justify-end p-4">
              <span className="text-5xl mb-3">{emoji}</span>
              <span className="text-xs text-gray-400 bg-white/10 px-2 py-1 rounded-sm">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
