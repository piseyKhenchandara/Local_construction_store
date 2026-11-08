"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import logo from "@/app/assets/logo.png";
import ProductForm from "../product/product-form";
import ProductCard from "../components/ProductCard";
import BottomSheet from "../components/BottomSheet";
import DeleteModal from "../components/DeleteModal";
import type { Product } from "../../lib/types";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-gray-400 text-sm">កំពុងផ្ទុក...</p>
        </div>
      }
    >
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
      const res = await fetch(`${API}/category/${categoryId}`);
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400 text-sm">កំពុងផ្ទុក...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-black/5 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push("/admin/category")}
              className="flex items-center justify-center h-8 w-8 rounded-full hover:bg-gray-100 transition text-gray-500"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            {categoryImage && (
              <div className="relative h-8 w-8 shrink-0 rounded-lg overflow-hidden border border-gray-200">
                <Image src={categoryImage} alt={categoryName} fill className="object-cover" sizes="32px" />
              </div>
            )}
            <span className="font-bold text-gray-900 text-base">{categoryName}</span>
          </div>
          
        </div>
        <div className="mx-auto max-w-3xl px-4 pb-3">
          <div className="relative">
            <svg className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ស្វែងរកផលិតផល"
              className="w-full rounded-full border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:bg-white focus:shadow-md focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 pb-24">
        <p className="mb-4 text-xs font-medium text-gray-400 uppercase tracking-wide">
          ផលិតផលទាំងអស់ ({filtered.length})
        </p>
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
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-gray-200 px-4 py-3">
        <button
          onClick={() => setAddingNew(true)}
          className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gray-900 py-4 text-sm font-semibold text-white hover:bg-gray-700 transition"
        >
          <span className="text-xl font-bold">+</span>
          បន្ថែមផលិតផល
        </button>
      </div>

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
    </div>
  );
}
