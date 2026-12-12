import { Metadata } from "next";
import ShopClient from "./ShopClient";

export const metadata: Metadata = {
  title: "Shop All",
  description: "Browse all fashion — Women, Men, Kids, Ethnic wear and accessories.",
};

interface Props {
  searchParams: { category?: string; search?: string; sort?: string; page?: string };
}

export default function ShopPage({ searchParams }: Props) {
  return <ShopClient searchParams={searchParams} />;
}
