"use client";
import Link from "next/link";
import Image from "next/image";
import { Product } from "@/lib/types";
import { useCart } from "@/context/CartContext";
import { formatPrice, discountPct } from "@/lib/utils";

interface Props { products: Product[] }

export default function ProductGrid({ products }: Props) {
  const { addItem } = useCart();

  if (!products?.length) return (
    <div className="col-span-4 text-center py-20 text-gray-400">No products found.</div>
  );

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
      {products.map(p => (
        <div key={p._id} className="product-card group">
          <Link href={`/product/${p.slug}`}>
            <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden">
              {p.images[0]
                ? <Image src={p.images[0].url} alt={p.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300"/>
                : <div className="w-full h-full flex items-center justify-center text-5xl bg-gray-100">👗</div>
              }
              {p.comparePrice && (
                <span className="badge badge-sale absolute top-3 left-3">
                  -{discountPct(p.price, p.comparePrice)}%
                </span>
              )}
              {p.isFeatured && !p.comparePrice && (
                <span className="badge badge-new absolute top-3 left-3">New</span>
              )}
              {/* Quick add — appears on hover */}
              <div className="absolute bottom-0 left-0 right-0 bg-dark/90 py-3 px-4 translate-y-full group-hover:translate-y-0 transition-transform duration-200">
                <button
                  onClick={e => {
                    e.preventDefault();
                    const firstVariant = p.variants[0];
                    if (firstVariant) {
                      addItem({ product: p._id, name: p.name, image: p.images[0]?.url || "", price: p.price, size: firstVariant.size, quantity: 1, stock: firstVariant.stock });
                    }
                  }}
                  className="w-full text-white text-xs font-medium"
                >
                  Quick add
                </button>
              </div>
            </div>
          </Link>
          <div className="p-3">
            <p className="text-xs text-brand font-medium uppercase tracking-wide mb-1">{p.brand}</p>
            <Link href={`/product/${p.slug}`}>
              <p className="text-sm font-medium text-dark truncate hover:text-brand transition-colors">{p.name}</p>
            </Link>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-sm font-medium">{formatPrice(p.price)}</span>
              {p.comparePrice && (
                <span className="text-xs text-gray-400 line-through">{formatPrice(p.comparePrice)}</span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
