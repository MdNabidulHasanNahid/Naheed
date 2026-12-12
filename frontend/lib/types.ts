export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  brand: string;
  category: "Women" | "Men" | "Kids" | "Ethnic" | "Accessories";
  tags: string[];
  images: { url: string; publicId?: string; isDefault: boolean }[];
  variants: { size: string; color?: string; stock: number; sku?: string }[];
  price: number;
  comparePrice?: number;
  isPublished: boolean;
  isFeatured: boolean;
  averageRating: number;
  numReviews: number;
  totalSold: number;
  totalStock: number;
}

export interface CartItem {
  product: string;
  name: string;
  image: string;
  price: number;
  size: string;
  color?: string;
  quantity: number;
  stock: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: "user" | "admin";
  addresses: Address[];
  wishlist: string[];
}

export interface Address {
  _id?: string;
  label: string;
  fullName: string;
  phone: string;
  address: string;
  district: string;
  isDefault: boolean;
}

export interface Order {
  _id: string;
  orderId: string;
  items: CartItem[];
  shippingAddress: Address;
  payment: { method: string; status: string; transactionId?: string };
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  totalAmount: number;
  status: string;
  trackingId?: string;
  createdAt: string;
}
