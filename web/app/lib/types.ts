export type ProductCode = {
  id?: string;
  code: string;
  price: number;
  buyPrice?: number;
  currency?: "USD" | "KHR";
};

export type Product = {
  id: string;
  name: string;
  images: { id: string; url: string }[];
  codes?: ProductCode[];
};

export type Category = {
  id: string;
  name: string;
  image: string;
  _count?: { products: number };
};

export type OrderItem = {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  code: string;
  price: number;
  buyPrice: number;
  currency: "USD" | "KHR";
  qty: number;
  orderId: string;
};

export type Order = {
  id: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
};
