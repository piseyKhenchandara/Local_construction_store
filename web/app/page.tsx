"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import HomeHeader from "./components/home/HomeHeader";
import { ProductCard, ProductCardSkeleton } from "./components/home/ProductCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Product = {
  id: string;
  name: string;
  unitPrice: number;
  bulkPrice: number | null;
  images: { id: string; url: string }[];
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/product`, { cache: "no-store" })
      .then((r) => r.json())
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen text-[#1d1d1f] antialiased">
      <HomeHeader q={search} onSearch={setSearch} />
      <main className="mx-auto max-w-2xl px-5 pb-16 pt-10">
        {loading ? (
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : !filtered.length ? (
          <div className="rounded-[2rem] bg-white py-20 text-center text-gray-500 shadow-sm">
            រកមិនឃើញផលិតផល។
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </main>
    </div>
  );
}
