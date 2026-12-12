import { Metadata } from "next";
import { notFound } from "next/navigation";
import { productApi } from "@/lib/api";
import ProductDetailClient from "./ProductDetailClient";

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const res = await productApi.get(params.slug);
    const p = res.data.product;
    return {
      title:       p.name,
      description: p.description.substring(0, 160),
      openGraph: {
        title:   `${p.name} | Naheed`,
        images:  p.images?.[0] ? [{ url: p.images[0].url }] : [],
      },
    };
  } catch { return { title: "Product" }; }
}

export default async function ProductPage({ params }: Props) {
  try {
    const res = await productApi.get(params.slug);
    return <ProductDetailClient product={res.data.product} similar={res.data.similar} />;
  } catch { notFound(); }
}
