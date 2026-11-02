"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { authHeaders } from "../../lib/api";
import BottomSheet from "../components/BottomSheet";
import CategoryForm from "./category-form";
import type { Category } from "../../lib/types";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function CategoryPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingNew, setAddingNew] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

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

  async function handleDelete(c: Category) {
    if (!confirm(`លុបប្រភេទ "${c.name}"? ផលិតផលនឹងមិនត្រូវលុបទេ។`)) return;
    await fetch(`${API}/category/${c.id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    await fetchCategories();
  }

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
          <h1 className="text-lg font-bold text-gray-900">ប្រភេទផលិតផល</h1>
          <button
            onClick={() => {
              const returnUrl = localStorage.getItem("returnUrl") || "/";
              localStorage.removeItem("token");
              localStorage.removeItem("returnUrl");
              router.push(returnUrl);
            }}
            className="rounded-xl border border-gray-200 bg-red-500 px-4 py-2 text-sm text-white transition"
          >
            ចាកចេញ
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6">
        <button
          onClick={() => setAddingNew(true)}
          className="w-full mb-4 rounded-2xl bg-gray-900 py-4 flex items-center justify-center gap-2 transition hover:bg-gray-700 active:scale-[0.98]"
        >
          <span className="text-white text-xl font-bold">+</span>
          <span className="text-sm font-semibold text-white">បន្ថែមប្រភេទ</span>
        </button>

        <p className="mb-4 text-xs font-medium text-gray-400 uppercase tracking-wide">
          ប្រភេទទាំងអស់ ({categories.length})
        </p>

        {!categories.length ? (
          <div className="rounded-2xl bg-white py-20 text-center text-gray-400 shadow-sm">
            មិនទាន់មានប្រភេទទេ។
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
                {c.image && (
                  <div className="relative w-14 h-14 shrink-0 rounded-xl overflow-hidden border border-gray-100">
                    <Image src={c.image} alt={c.name} fill className="object-cover" sizes="56px" />
                  </div>
                )}
                <div
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => router.push(`/admin/products?categoryId=${c.id}&categoryName=${encodeURIComponent(c.name)}`)}
                >
                  <p className="font-semibold text-gray-900 truncate">{c.name}</p>
                  <p className="text-xs text-gray-500">{c._count?.products ?? 0} ផលិតផល</p>
                </div>
                <button
                  onClick={() => setEditingCategory(c)}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 hover:bg-gray-50 transition"
                >
                  កែប្រែ
                </button>
                <button
                  onClick={() => handleDelete(c)}
                  className="rounded-lg bg-red-500 px-3 py-2 text-sm text-white hover:bg-red-600 transition"
                >
                  លុប
                </button>
              </div>
            ))}
          </div>
        )}
      </main>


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
    </div>
  );
}
