// Represents one selectable product code, such as size or measurement.
export type ProductCode = {
  id?: string;
  code: string;
  price: number;
  buyPrice?: number;
  currency?: "USD" | "KHR";
};

// Represents a catalog product and its images and available codes.
export type Product = {
  id: string;
  name: string;
  images: { id: string; url: string }[];
  codes?: ProductCode[];
};

// Represents a product category and optionally its product count.
export type Category = {
  id: string;
  name: string;
  image: string;
  _count?: { products: number };
};

// Represents one line item belonging to an order.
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

// Represents a completed order and all of its items.
export type Order = {
  id: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
};
