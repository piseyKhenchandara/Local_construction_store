"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import LoadingSpinner from "../../components/LoadingSpinner";
import { authHeaders } from "../../lib/api";
import AdminBottomNav from "../components/AdminBottomNav";
import ProductForm from "../product/product-form";
import ProductCard from "../components/ProductCard";
import BottomSheet from "../components/BottomSheet";
import DeleteModal from "../components/DeleteModal";
import type { Product } from "../../lib/types";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function ProductsPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <ProductsPageContent />
    </Suspense>
  );
}

function ProductsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryId = searchParams.get("categoryId") ?? "";
  const categoryName = searchParams.get("categoryName") ?? "ផលិតផល";

  const [categoryImage, setCategoryImage] = useState<string>("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [addingNew, setAddingNew] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token")) { router.push("/login"); return; }
    fetchProducts();
  }, [categoryId]);

  async function fetchProducts() {
    try {
      const res = await fetch(`${API}/category/${categoryId}/admin`, { headers: authHeaders() });
      if (res.status === 401 || res.status === 403) { router.push("/login"); return; }
      const data = await res.json();
      setProducts(data.products ?? []);
      setCategoryImage(data.image ?? "");
    } finally {
      setLoading(false);
    }
  }

  async function confirmDelete() {
    if (!deletingProduct) return;
    await fetch(`${API}/product/${deletingProduct.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
    setDeletingProduct(null);
  }

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );


  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-black/5 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <button
            onClick={() => router.push("/admin/category")}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-gray-700">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <div className="relative flex-1">
            <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ស្វែងរកផលិតផល"
              className="w-full rounded-full border border-black/10 bg-black/5 py-2 pl-9 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:bg-white focus:shadow-md focus:ring-2 focus:ring-gray-900/20"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 pb-24">
        {loading ? <LoadingSpinner /> : <>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-[3px] h-5 rounded-full bg-gray-900 shrink-0" />
            <p className="text-base font-bold text-gray-900">ផលិតផលទាំងអស់ <span className="text-gray-400 font-normal text-sm">({filtered.length})</span></p>
          </div>
          <button
            onClick={() => setAddingNew(true)}
            className="flex items-center gap-1.5 rounded-xl bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-gray-700 transition"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="h-3.5 w-3.5">
              <path d="M12 5v14M5 12h14" />
            </svg>
            បន្ថែម
          </button>
        </div>
        <div className="flex flex-col gap-3">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={setEditingProduct}
              onDelete={setDeletingProduct}
            />
          ))}
        </div>
        </>}
      </main>


      {deletingProduct && (
        <DeleteModal
          product={deletingProduct}
          onCancel={() => setDeletingProduct(null)}
          onConfirm={confirmDelete}
        />
      )}

      {addingNew && (
        <BottomSheet title="ផលិតផលថ្មី" onClose={() => setAddingNew(false)}>
          <ProductForm
            categoryId={categoryId}
            onSuccess={() => { setAddingNew(false); fetchProducts(); }}
            onCancel={() => setAddingNew(false)}
          />
        </BottomSheet>
      )}

      {editingProduct && (
        <BottomSheet title="កែប្រែផលិតផល" onClose={() => setEditingProduct(null)}>
          <ProductForm
            product={editingProduct}
            categoryId={categoryId}
            onSuccess={() => { setEditingProduct(null); fetchProducts(); }}
            onCancel={() => setEditingProduct(null)}
          />
        </BottomSheet>
      )}

      <AdminBottomNav active="category" />
    </div>
  );
}
