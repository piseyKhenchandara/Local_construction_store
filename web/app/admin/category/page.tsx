"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { authHeaders } from "../../lib/api";
import BottomSheet from "../components/BottomSheet";
import CategoryForm from "./category-form";
import LoadingSpinner from "../../components/LoadingSpinner";
import type { Category } from "../../lib/types";

function DeleteCategoryModal({ category, onCancel, onConfirm }: { category: Category; onCancel: () => void; onConfirm: () => void }) {
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
        <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl animate-slide-up">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 mx-auto">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7 text-red-500">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14H6L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4h6v2" />
            </svg>
          </div>
          <h3 className="text-center text-lg font-bold text-gray-900 mb-1">លុបប្រភេទ</h3>
          <p className="text-center text-sm text-gray-500 mb-6">
            តើអ្នកប្រាកដចង់លុប <span className="font-semibold text-gray-800">"{category.name}"</span> មែនទេ? ផលិតផលនឹងមិនត្រូវលុបទេ។
          </p>
          <div className="flex gap-3">
            <button onClick={onCancel} className="flex-1 rounded-2xl border border-gray-200 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition">
              បោះបង់
            </button>
            <button onClick={onConfirm} className="flex-1 rounded-2xl bg-red-500 py-3 text-sm font-medium text-white hover:bg-red-600 transition">
              លុបចោល
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

const API = process.env.NEXT_PUBLIC_API_URL;

export default function CategoryPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingNew, setAddingNew] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  async function fetchCategories() {
    try {
      const res = await fetch(`${API}/category`);
      setCategories(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!localStorage.getItem("token")) { router.push("/login"); return; }
    fetchCategories();
  }, [router]);

  async function handleDelete() {
    if (!deletingCategory) return;
    await fetch(`${API}/category/${deletingCategory.id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    setDeletingCategory(null);
    await fetchCategories();
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-black/5 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <h1 className="text-lg font-bold text-gray-900">ប្រភេទផលិតផល</h1>
          <div className="flex gap-2">
            <button
              onClick={() => { localStorage.removeItem("token"); router.push("/login"); }}
              className="rounded-xl bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 transition"
            >
              ចាកចេញ
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 pb-24">
        <p className="mb-4 text-xs font-medium text-gray-400 uppercase tracking-wide">
          ប្រភេទទាំងអស់ ({categories.length})
        </p>

        <div className="flex flex-col gap-3">
          {!categories.length ? (
          <div className="rounded-3xl bg-white py-20 text-center text-gray-400 shadow-sm">
            មិនទាន់មានប្រភេទទេ។
          </div>
        ) : (
          <>
            {categories.map((c) => (
              <div key={c.id} className="flex items-center gap-3 rounded-2xl bg-gray-900 p-3 shadow-sm hover:bg-gray-700 active:scale-[0.98] transition-all cursor-pointer">
                <button
                  onClick={() => router.push(`/admin/products?categoryId=${c.id}&categoryName=${encodeURIComponent(c.name)}`)}
                  className="flex items-center gap-3 flex-1 min-w-0 text-left"
                >
                  {c.image && (
                    <div className="relative w-14 h-14 shrink-0 rounded-xl overflow-hidden border border-gray-100">
                      <Image src={c.image} alt={c.name} fill className="object-cover" sizes="56px" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate">{c.name}</p>
                    <p className="text-xs text-gray-400">{c._count?.products ?? 0} ផលិតផល</p>
                  </div>
                </button>
                <button
                  onClick={() => setEditingCategory(c)}
                  className="rounded-lg border border-gray-600 px-3 py-2 text-sm text-white hover:bg-gray-700 transition"
                >
                  កែប្រែ
                </button>
                <button
                  onClick={() => setDeletingCategory(c)}
                  className="rounded-lg bg-red-500 px-3 py-2 text-sm text-white hover:bg-red-600 transition"
                >
                  លុប
                </button>
              </div>
            ))}
          </>
        )}
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-gray-200 px-4 py-3">
        <button
          onClick={() => setAddingNew(true)}
          className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gray-900 py-4 text-sm font-semibold text-white hover:bg-gray-700 transition"
        >
          <span className="text-xl font-bold">+</span>
          បន្ថែមប្រភេទថ្មី
        </button>
      </div>

      {addingNew && (
        <BottomSheet title="ប្រភេទថ្មី" onClose={() => setAddingNew(false)}>
          <CategoryForm
            onSuccess={() => { setAddingNew(false); fetchCategories(); }}
            onCancel={() => setAddingNew(false)}
          />
        </BottomSheet>
      )}

      {editingCategory && (
        <BottomSheet title="កែប្រែប្រភេទ" onClose={() => setEditingCategory(null)}>
          <CategoryForm
            category={editingCategory}
            onSuccess={() => { setEditingCategory(null); fetchCategories(); }}
            onCancel={() => setEditingCategory(null)}
          />
        </BottomSheet>
      )}

      {deletingCategory && (
        <DeleteCategoryModal
          category={deletingCategory}
          onCancel={() => setDeletingCategory(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
