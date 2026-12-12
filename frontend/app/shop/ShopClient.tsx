"use client";
import { useState, useEffect, useCallback } from "react";
import { productApi } from "@/lib/api";
import { Product } from "@/lib/types";
import ProductGrid from "@/components/product/ProductGrid";
import { useRouter, useSearchParams } from "next/navigation";

const CATEGORIES = ["All", "Women", "Men", "Kids", "Ethnic", "Accessories"];
const SORTS = [
  { value: "-createdAt", label: "Newest first" },
  { value: "price",      label: "Price: low to high" },
  { value: "-price",     label: "Price: high to low" },
  { value: "-totalSold", label: "Best selling" },
];

interface Props {
  searchParams: { category?: string; search?: string; sort?: string; page?: string };
}

export default function ShopClient({ searchParams }: Props) {
  const router   = useRouter();
  const params   = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [page, setPage]         = useState(Number(searchParams.page) || 1);

  const category = searchParams.category || "All";
  const sort     = searchParams.sort || "-createdAt";
  const search   = searchParams.search || "";

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const query: Record<string, string | number> = { page, limit: 12, sort };
      if (category !== "All") query.category = category;
      if (search) query.search = search;
      const res = await productApi.list(query);
      setProducts(res.data.products);
      setTotal(res.data.total);
    } finally {
      setLoading(false);
    }
  }, [category, sort, search, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const updateParam = (key: string, val: string) => {
    const p = new URLSearchParams(params.toString());
    if (val && val !== "All") p.set(key, val); else p.delete(key);
    p.set("page", "1");
    router.push(`/shop?${p.toString()}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h1 className="section-title">Shop All</h1>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Category filter chips */}
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => updateParam("category", cat)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  category === cat
                    ? "bg-dark text-white border-dark"
                    : "border-gray-200 text-gray-600 hover:border-dark"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          {/* Sort */}
          <select
            value={sort}
            onChange={e => updateParam("sort", e.target.value)}
            className="text-sm border border-gray-200 rounded-sm px-3 py-1.5 bg-white text-dark focus:outline-none focus:border-brand"
          >
            {SORTS.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-sm text-gray-500 mb-6">{total} products found</p>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array(8).fill(0).map((_, i) => (
            <div key={i} className="bg-gray-100 animate-pulse rounded-sm aspect-[3/4]" />
          ))}
        </div>
      ) : products.length ? (
        <ProductGrid products={products} />
      ) : (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg">No products found</p>
          <button
            onClick={() => router.push("/shop")}
            className="mt-4 text-brand text-sm hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Pagination */}
      {total > 12 && (
        <div className="flex justify-center gap-2 mt-12">
          {Array.from({ length: Math.ceil(total / 12) }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => { setPage(p); updateParam("page", String(p)); }}
              className={`w-9 h-9 text-sm border rounded-sm transition-colors ${
                page === p ? "bg-dark text-white border-dark" : "border-gray-200 hover:border-dark"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
