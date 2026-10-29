export type ProductCode = {
  id?: string;
  code: string;
  price: number;
};

export type Product = {
  id: string;
  name: string;
  unitPrice: number;
  bulkPrice: number | null;
  images: { id: string; url: string }[];
  codes?: ProductCode[];
};
