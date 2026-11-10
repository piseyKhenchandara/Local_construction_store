"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import HomeHeader from "./components/home/navigation/HomeHeader";
import BottomNav from "./components/home/navigation/BottomNav";
import CategoryList from "./components/home/category/CategoryList";
import LoadingSpinner from "./components/LoadingSpinner";
import { CartItem, getCart } from "./lib/cart";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Category = {
  id: string;
  name: string;
  image: string;
  _count?: { products: number };
};

export default function Home() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    setCart(getCart());
    fetch(`${API_URL}/category`)
      .then((r) => r.json())
      .then((data: Category[]) => setCategories(data))
      .finally(() => setLoadingCats(false));
  }, []);

  if (loadingCats) return <LoadingSpinner />;

  const filteredCategories = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] antialiased">
      <HomeHeader
        cartCount={cartCount}
        onCartClick={() => router.push("/cart")}
      />

      <main className="mx-auto max-w-2xl px-5 pb-36 pt-6">
        <div className="mb-4 relative">
          <svg className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ស្វែងរកប្រភេទ"
            className="w-full rounded-full border border-black bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:shadow-md focus:ring-2 focus:ring-blue-500/40"
          />
        </div>
        {!filteredCategories.length ? (
          <div className="rounded-2xl bg-white py-20 text-center text-gray-400 shadow-sm">រកមិនឃើញប្រភេទ។</div>
        ) : (
          <CategoryList
            categories={filteredCategories}
            onSelect={(cat) => router.push(`/category/${cat.id}`)}
          />
        )}
      </main>

      <BottomNav active="products" cartCount={cartCount} />
    </div>
  );
}
