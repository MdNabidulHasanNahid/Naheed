'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/hooks/useWishlist';

interface Props { product: Product; }

export default function ProductCard({ product }: Props) {
  const { addItem } = useCart();
  const { isWished, toggle } = useWishlist();
  const image = product.images?.[0]?.url;
  const discount = product.comparePrice
    ? Math.round((1 - product.price / product.comparePrice) * 100)
    : null;
  const defaultVariant = product.variants?.[0];

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!defaultVariant || defaultVariant.stock === 0) return;
    addItem({
      product:  product._id,
      name:     product.name,
      image:    image || '',
      price:    product.price,
      size:     defaultVariant.size,
      color:    defaultVariant.color || '',
      quantity: 1,
      stock:    defaultVariant.stock,
    });
  };

  return (
    <Link href={`/products/${product.slug}`} className="product-card group block">
      {/* Image */}
      <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">👗</div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {product.isFeatured && <span className="badge-new">New</span>}
          {discount && <span className="badge-sale">-{discount}%</span>}
          {product.totalStock === 0 && (
            <span className="bg-gray-500 text-white text-[10px] font-medium px-2 py-0.5 rounded-sm">Sold out</span>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={(e) => { e.preventDefault(); toggle(product._id); }}
          className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label="Toggle wishlist"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
            fill={isWished(product._id) ? '#ef4444' : 'none'}
            stroke={isWished(product._id) ? '#ef4444' : 'currentColor'}
            strokeWidth={1.5} className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
          </svg>
        </button>

        {/* Quick add — on hover */}
        {product.totalStock > 0 && (
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-200">
            <button
              onClick={handleAddToCart}
              className="w-full bg-gray-900/90 text-white text-xs font-medium py-2.5 hover:bg-gray-900 transition-colors"
            >
              Quick Add to Cart
            </button>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-[11px] text-brand font-medium uppercase tracking-wide">{product.brand}</p>
        <p className="text-sm font-medium text-gray-900 mt-0.5 line-clamp-2">{product.name}</p>
        <div className="flex items-baseline gap-2 mt-1.5">
          <span className="text-sm font-medium">৳{product.price.toLocaleString()}</span>
          {product.comparePrice && (
            <span className="text-xs text-gray-400 line-through">৳{product.comparePrice.toLocaleString()}</span>
          )}
        </div>
        {product.averageRating > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <span className="text-brand text-xs">{'★'.repeat(Math.round(product.averageRating))}</span>
            <span className="text-xs text-gray-400">({product.numReviews})</span>
          </div>
        )}
      </div>
    </Link>
  );
}
