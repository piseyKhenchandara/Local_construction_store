"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Product = {
  id: string;
  name: string;
  unitPrice: number;
  bulkPrice: number | null;
  images: { id: string; url: string }[];
};

export default function AdminPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchProducts();
  }, [router]);

  async function fetchProducts() {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/product`);
      const data = await res.json();
      setProducts(data);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    const token = localStorage.getItem("token");
    if (!confirm("តើអ្នកចង់លុបផលិតផលនេះ?")) return;

    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/product/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }

  function handleLogout() {
    localStorage.removeItem("token");
    router.push("/welcome");
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">កំពុងផ្ទុក...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background border-b border-gray-200 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold">គ្រប់គ្រង Admin</h1>
          <div className="flex gap-2">
            <a
              href="/admin/product/new"
              className="rounded-lg bg-gray-900 text-white px-4 py-2 text-sm font-medium hover:bg-gray-800"
            >
              បន្ថែមផលិតផល
            </a>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
            >
              ចាកចេញ
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        {!products.length ? (
          <p className="text-center text-gray-500 py-12">មិនទាន់មានផលិតផលទេ។</p>
        ) : (
          <div className="flex flex-col gap-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4"
              >
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-gray-500">
                    ${product.unitPrice.toFixed(2)}
                    {product.bulkPrice != null && ` · ថ្លៃដុំ: $${product.bulkPrice.toFixed(2)}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={`/admin/product/${product.id}/edit`}
                    className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
                  >
                    កែប្រែ
                  </a>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="rounded-lg border border-red-300 text-red-600 px-3 py-1 text-sm hover:bg-red-50"
                  >
                    លុប
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
