"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import HomeHeader from "./components/home/HomeHeader";
import BottomNav from "./components/home/BottomNav";
import CartView from "./components/home/CartView";
import HistoryView from "./components/home/HistoryView";
import VariantSheet from "./components/home/VariantSheet";
import CategoryList from "./components/home/CategoryList";
import ProductList, { Product, CategorySkeleton, ProductListSkeleton } from "./components/home/ProductList";
import { CartItem, getCart, saveCart } from "./lib/cart";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Category = {
  id: string;
  name: string;
  image: string;
  _count?: { products: number };
};

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryId = searchParams.get("category");
  const tab = (searchParams.get("tab") ?? "products") as "products" | "cart" | "history" | "profile";

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingProds, setLoadingProds] = useState(false);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    setCart(getCart());
    fetch(`${API_URL}/category`)
      .then((r) => r.json())
      .then((data: Category[]) => {
        setCategories(data);
        if (categoryId) {
          const cat = data.find((c) => c.id === categoryId);
          if (cat) loadCategory(cat);
        }
        setLoadingCats(false);
      });
  }, []);

  useEffect(() => {
    if (!categoryId) { setSelectedCategory(null); setProducts([]); setSearch(""); return; }
    if (selectedCategory?.id === categoryId) return;
    const cat = categories.find((c) => c.id === categoryId);
    if (cat) loadCategory(cat);
  }, [categoryId, categories]);

  function loadCategory(cat: Category) {
    setSelectedCategory(cat);
    setSearch("");
    setLoadingProds(true);
    fetch(`${API_URL}/category/${cat.id}`)
      .then((r) => r.json())
      .then((data) => setProducts(data.products ?? []))
      .finally(() => setLoadingProds(false));
  }

  function setTab(t: "products" | "cart" | "history" | "profile") {
    router.push(t === "products" ? "/" : `?tab=${t}`);
  }

  function updateCart(items: CartItem[]) { setCart(items); saveCart(items); }

  function addToCart(product: Product) {
    if ((product.codes?.length ?? 0) >= 2) { setSelectedProduct(product); return; }
    const code = product.codes?.[0];
    const item: CartItem = {
      productId: product.id,
      productName: product.name,
      productImage: product.images[0]?.url ?? "",
      code: code?.code ?? "",
      price: code?.price ?? 0,
      qty: 1,
    };
    const idx = cart.findIndex((c) => c.productId === item.productId && c.code === item.code);
    updateCart(idx >= 0 ? cart.map((c, i) => i === idx ? { ...c, qty: c.qty + 1 } : c) : [...cart, item]);
  }

  const filteredCategories = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
  const filteredProducts = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] antialiased">
      <HomeHeader
        q={search}
        onSearch={setSearch}
        onLogoClick={categoryId ? () => router.push("/") : undefined}
        backLabel={selectedCategory?.name}
        cartCount={cartCount}
        onCartClick={() => router.push("?tab=cart")}
      />

      <main className="mx-auto max-w-2xl px-5 pb-36 pt-6">
        {tab === "products" && (
          !selectedCategory ? (
            loadingCats ? <CategorySkeleton /> :
            !filteredCategories.length ? (
              <div className="rounded-2xl bg-white py-20 text-center text-gray-400 shadow-sm">រកមិនឃើញប្រភេទ។</div>
            ) : (
              <CategoryList categories={filteredCategories} onSelect={(cat) => router.push(`?tab=products&category=${cat.id}`)} />
            )
          ) : (
            loadingProds ? <ProductListSkeleton /> :
            !filteredProducts.length ? (
              <div className="rounded-2xl bg-white py-20 text-center text-gray-400 shadow-sm">រកមិនឃើញផលិតផល។</div>
            ) : (
              <ProductList products={filteredProducts} onAdd={addToCart} />
            )
          )
        )}

        {tab === "cart" && (
          <CartView items={cart} onUpdate={updateCart} onConfirmed={() => { updateCart([]); router.push("?tab=history"); }} />
        )}

        {tab === "history" && <HistoryView />}

        {tab === "profile" && (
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
        )}
      </main>

      <BottomNav active={tab} cartCount={cartCount} onChange={setTab} />

      {selectedProduct && (
        <VariantSheet
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onSelect={(item) => {
            const idx = cart.findIndex((c) => c.productId === item.productId && c.code === item.code);
            updateCart(idx >= 0 ? cart.map((c, i) => i === idx ? { ...c, qty: c.qty + item.qty } : c) : [...cart, item]);
            setSelectedProduct(null);
          }}
        />
      )}
    </div>
  );
}
