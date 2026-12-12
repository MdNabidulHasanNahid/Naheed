import { useState, useEffect, useCallback } from 'react';
import { productApi } from '@/lib/api';
import { Product } from '@/types';

interface UseProductsParams {
  search?:    string;
  category?:  string;
  minPrice?:  number;
  maxPrice?:  number;
  inStock?:   boolean;
  sort?:      string;
  page?:      number;
  limit?:     number;
}

export function useProducts(params: UseProductsParams = {}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [total,    setTotal]    = useState(0);
  const [pages,    setPages]    = useState(1);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const cleanParams: Record<string, string | number> = {};
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== '' && v !== false) cleanParams[k] = v as string | number;
      });
      const res = await productApi.list(cleanParams);
      setProducts(res.data.products);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to load products';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { products, total, pages, loading, error, refetch: fetch };
}

export function useProduct(slug: string) {
  const [product, setProduct]   = useState<Product | null>(null);
  const [similar, setSimilar]   = useState<Product[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error,   setError]     = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    productApi.get(slug)
      .then(res => {
        setProduct(res.data.product);
        setSimilar(res.data.similar);
      })
      .catch(() => setError('Product not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  return { product, similar, loading, error };
}
