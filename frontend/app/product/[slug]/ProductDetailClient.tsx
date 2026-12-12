"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/lib/types";
import { useCart } from "@/context/CartContext";
import { formatPrice, discountPct } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface Props { product: Product; similar: Product[] }

export default function ProductDetailClient({ product, similar }: Props) {
  const router = useRouter();
  const { addItem, toggleDrawer } = useCart();
  const [selectedSize,  setSize]  = useState("");
  const [selectedColor, setColor] = useState("");
  const [qty, setQty]             = useState(1);
  const [imgIdx, setImgIdx]       = useState(0);
  const [wishlisted, setWish]     = useState(false);

  const uniqueSizes  = [...new Set(product.variants.map(v => v.size))];
  const uniqueColors = [...new Set(product.variants.map(v => v.color).filter(Boolean))] as string[];
  const selectedVariant = product.variants.find(v => v.size === selectedSize);
  const inStock = selectedVariant ? selectedVariant.stock > 0 : product.totalStock > 0;

  const handleAddToCart = () => {
    if (!selectedSize) { alert("Please select a size."); return; }
    addItem({ product: product._id, name: product.name, image: product.images[0]?.url || "",
      price: product.price, size: selectedSize, color: selectedColor || undefined,
      quantity: qty, stock: selectedVariant?.stock || 0 });
    toggleDrawer();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
      <nav className="text-xs text-gray-400 mb-6 flex gap-2">
        <Link href="/" className="hover:text-brand">Home</Link> /
        <Link href="/shop" className="hover:text-brand">Shop</Link> /
        <span className="text-dark">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
        <div>
          <div className="relative aspect-[4/5] bg-gray-50 rounded-sm overflow-hidden mb-3">
            {product.images[imgIdx] && (
              <Image src={product.images[imgIdx].url} alt={product.name} fill className="object-cover" priority />
            )}
            {product.comparePrice && (
              <span className="badge badge-sale absolute top-3 left-3">
                -{discountPct(product.price, product.comparePrice)}%
              </span>
            )}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {product.images.map((img, i) => (
              <button key={i} onClick={() => setImgIdx(i)}
                className={`aspect-square relative rounded-sm overflow-hidden border-2 transition-colors ${imgIdx === i ? "border-dark" : "border-transparent"}`}>
                <Image src={img.url} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs text-brand font-medium uppercase tracking-widest mb-2">{product.brand}</p>
          <h1 className="font-serif text-3xl font-bold text-dark mb-3">{product.name}</h1>
          <div className="flex items-baseline gap-3 mb-5 pb-5 border-b border-gray-100">
            <span className="text-3xl font-medium">{formatPrice(product.price)}</span>
            {product.comparePrice && (
              <span className="text-lg text-gray-400 line-through">{formatPrice(product.comparePrice)}</span>
            )}
          </div>
          <p className="text-sm text-gray-600 leading-relaxed mb-6">{product.description}</p>

          {uniqueColors.length > 0 && (
            <div className="mb-5">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500 mb-2">Color</p>
              <div className="flex gap-2">
                {uniqueColors.map(c => (
                  <button key={c} onClick={() => setColor(c)} title={c}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColor === c ? "border-dark scale-110" : "border-transparent"}`}
                    style={{ background: c }} />
                ))}
              </div>
            </div>
          )}

          <div className="mb-6">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 mb-2">Size</p>
            <div className="flex gap-2 flex-wrap">
              {uniqueSizes.map(size => {
                const v = product.variants.find(x => x.size === size);
                const oos = v ? v.stock === 0 : false;
                return (
                  <button key={size} disabled={oos} onClick={() => setSize(size)}
                    className={`w-12 h-12 text-sm border rounded-sm transition-all ${oos ? "border-gray-100 text-gray-300 cursor-not-allowed line-through" : selectedSize === size ? "bg-dark text-white border-dark" : "border-gray-200 hover:border-dark"}`}>
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3 mb-4">
            <div className="flex items-center border border-gray-200 rounded-sm">
              <button onClick={() => setQty(q => Math.max(1, q-1))} className="w-10 h-12 text-lg hover:bg-gray-50">−</button>
              <span className="w-12 text-center text-sm font-medium">{qty}</span>
              <button onClick={() => setQty(q => Math.min(10, q+1))} className="w-10 h-12 text-lg hover:bg-gray-50">+</button>
            </div>
            <button onClick={handleAddToCart} disabled={!inStock} className="flex-1 btn-primary justify-center disabled:opacity-50">
              Add to cart
            </button>
            <button onClick={() => setWish(w => !w)}
              className={`w-12 h-12 border rounded-sm flex items-center justify-center transition-colors ${wishlisted ? "text-red-500 border-red-200 bg-red-50" : "border-gray-200 text-gray-400"}`}>
              ♥
            </button>
          </div>
          <button onClick={() => { handleAddToCart(); router.push("/checkout"); }} disabled={!inStock}
            className="w-full btn-brand justify-center disabled:opacity-50">
            Buy now
          </button>
        </div>
      </div>

      {similar?.length > 0 && (
        <section>
          <h2 className="section-title mb-6">You may also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {similar.map(p => (
              <Link key={p._id} href={`/product/${p.slug}`} className="product-card group">
                <div className="relative aspect-[3/4] bg-gray-50">
                  {p.images[0] && <Image src={p.images[0].url} alt={p.name} fill className="object-cover" />}
                </div>
                <div className="p-3">
                  <p className="text-xs text-brand font-medium mb-1">{p.brand}</p>
                  <p className="text-sm font-medium text-dark truncate">{p.name}</p>
                  <p className="text-sm font-medium mt-1">{formatPrice(p.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
