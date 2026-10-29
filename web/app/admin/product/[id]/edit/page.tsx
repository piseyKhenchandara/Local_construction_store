"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ProductForm from "../../product-form";
import type { Product } from "../../../../lib/types";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function EditProductPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      router.push("/login");
      return;
    }

    fetch(`${API}/product/${id}`)
      .then((r) => r.json())
      .then(setProduct)
      .finally(() => setLoading(false));
  }, [id, router]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">កំពុងផ្ទុក...</div>;
  }

  if (!product) {
    return <div className="min-h-screen flex items-center justify-center">រកមិនឃើញផលិតផល</div>;
  }

  return <ProductForm product={product} />;
}
