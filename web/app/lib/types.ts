export type ProductCode = {
  id?: string;
  code: string;
  price: number;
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
