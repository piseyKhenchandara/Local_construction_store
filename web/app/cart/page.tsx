"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import HomeHeader from "../components/home/navigation/HomeHeader";
import BottomNav from "../components/home/navigation/BottomNav";
import CartView from "../components/home/cart/CartView";
import { CartItem, getCart, saveCart } from "../lib/cart";

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    setCart(getCart());
  }, []);

  function updateCart(items: CartItem[]) {
    setCart(items);
    saveCart(items);
  }

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] antialiased">
      <header className="sticky top-0 z-10 border-b border-black/5 bg-white/70 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-5 py-3">
          <button onClick={() => router.back()} className="flex items-center justify-center h-9 w-9 rounded-full bg-gray-100 hover:bg-gray-200 transition">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-gray-700">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <p className="text-base font-bold text-gray-900">រទេះទំនិញ</p>
          <div className="w-9" />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 pb-36 pt-6">
        <CartView
          items={cart}
          onUpdate={updateCart}
          onConfirmed={() => router.push("/history")}
        />
      </main>

      <BottomNav active="cart" cartCount={cartCount} />
    </div>
  );
}
