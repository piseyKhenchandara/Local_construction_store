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
      <HomeHeader cartCount={cartCount} onCartClick={() => router.push("/cart")} />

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
