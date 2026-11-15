"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import ProductForm from "../product-form";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { authHeaders } from "../../../lib/api";
import type { Product } from "../../../lib/types";

const API = process.env.NEXT_PUBLIC_API_URL;

function EditProductContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem("token")) { router.push("/login"); return; }
    if (!id) { router.push("/admin/category"); return; }
    fetch(`${API}/product/${id}/admin`, { headers: authHeaders() })
      .then((r) => r.json())
      .then(setProduct)
      .finally(() => setLoading(false));
  }, [id, router]);

  if (loading) return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <LoadingSpinner />
    </div>
  );
  if (!product) return <div className="min-h-screen flex items-center justify-center">រកមិនឃើញផលិតផល</div>;

  return <ProductForm product={product} />;
}

export default function EditProductPage() {
  return <Suspense><EditProductContent /></Suspense>;
}
