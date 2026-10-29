export type Product = {
  id: string;
  name: string;
  unitPrice: number;
  bulkPrice: number | null;
  images: { id: string; url: string }[];
};
