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
    if (localStorage.getItem("token")) {
      router.replace("/admin/category");
      return;
    }
    setCart(getCart());
    fetch(`${API_URL}/category`)
      .then((r) => r.json())
      .then((data: Category[]) => setCategories(data))
      .finally(() => setLoadingCats(false));
  }, []);

  const filteredCategories = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="min-h-screen bg-[#F0F4F8] text-[#0D1B2A] antialiased">
      <HomeHeader
        q={search}
        onSearch={setSearch}
        cartCount={cartCount}
        onCartClick={() => router.push("/cart")}
        inlineSearch
      />

      <main className="mx-auto max-w-2xl px-5 pb-36 pt-6">
        {loadingCats ? (
          <LoadingSpinner />
        ) : !filteredCategories.length ? (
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
