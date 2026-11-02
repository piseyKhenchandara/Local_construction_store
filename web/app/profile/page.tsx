"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import HomeHeader from "../components/home/navigation/HomeHeader";
import BottomNav from "../components/home/navigation/BottomNav";
import { CartItem, getCart } from "../lib/cart";

export default function ProfilePage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    setCart(getCart());
  }, []);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] antialiased">
      <HomeHeader cartCount={cartCount} onCartClick={() => router.push("/cart")} />

      <main className="mx-auto max-w-2xl px-5 pb-36 pt-6">
        <div className="flex flex-col gap-3">
          <a
            href="/admin"
            className="flex items-center gap-3 rounded-2xl bg-white p-4 border border-gray-200 shadow-sm hover:shadow-md transition"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-900 text-white shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </span>
            <div>
              <p className="font-semibold text-gray-900">Admin Panel</p>
              <p className="text-xs text-gray-400">កែតម្លៃ និងផលិតផល</p>
            </div>
            <span className="ml-auto text-gray-400 text-lg">›</span>
          </a>
        </div>
      </main>

      <BottomNav active="profile" cartCount={cartCount} />
    </div>
  );
}
