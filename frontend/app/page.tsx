import { Metadata } from "next";
import HeroBanner from "@/components/layout/HeroBanner";
import CategoryGrid from "@/components/product/CategoryGrid";
import ProductGrid from "@/components/product/ProductGrid";
import PromoBanner from "@/components/layout/PromoBanner";
import TrustBar from "@/components/layout/TrustBar";
import { productApi } from "@/lib/api";

export const metadata: Metadata = {
  title: "Naheed — Fashion & Clothing Bangladesh",
  description: "Shop the latest Eid collection, sarees, panjabis, kurtis and more.",
};

async function getFeaturedProducts() {
  try {
    const res = await productApi.list({ isFeatured: "true", limit: 8 });
    return res.data.products;
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const featured = await getFeaturedProducts();

  return (
    <>
      <HeroBanner />
      <CategoryGrid />
      <section className="py-16 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="flex items-baseline justify-between mb-10">
          <h2 className="section-title">New Arrivals</h2>
          <a href="/shop" className="text-sm text-brand hover:underline">
            View all →
          </a>
        </div>
        <ProductGrid products={featured} />
      </section>
      <PromoBanner />
      <TrustBar />
    </>
  );
}
