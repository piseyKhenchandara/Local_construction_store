"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import HomeHeader from "../../components/home/navigation/HomeHeader";
import BottomNav from "../../components/home/navigation/BottomNav";
import ProductList, { Product } from "../../components/home/product/ProductList";
import LoadingSpinner from "../../components/LoadingSpinner";
import VariantSheet from "../../components/home/product/VariantSheet";
import { CartItem, getCart, saveCart } from "../../lib/cart";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Category = {
  id: string;
  name: string;
  image: string;
};

export default function CategoryPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    setCart(getCart());
    fetch(`${API_URL}/category/${id}`)
      .then(async (r) => {
        if (r.status === 404) return router.replace("/");
        const data = await r.json();
        setCategory({ id: data.id, name: data.name, image: data.image });
        setProducts(data.products ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id, router]);

  function updateCart(items: CartItem[]) {
    setCart(items);
    saveCart(items);
  }

  function addToCart(product: Product) {
    if ((product.codes?.length ?? 0) >= 2) {
      setSelectedProduct(product);
      return;
    }
    const code = product.codes?.[0];
    const item: CartItem = {
      productId: product.id,
      productName: product.name,
      productImage: product.images[0]?.url ?? "",
      code: code?.code ?? "",
      price: code?.price ?? 0,
      currency: code?.currency ?? "USD",
      qty: 1,
    };
    const idx = cart.findIndex((c) => c.productId === item.productId && c.code === item.code);
    updateCart(idx >= 0 ? cart.map((c, i) => (i === idx ? { ...c, qty: c.qty + 1 } : c)) : [...cart, item]);
  }

  const filteredProducts = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="min-h-screen bg-[#F0F4F8] text-[#0D1B2A] antialiased">
      <HomeHeader
        q={search}
        onSearch={setSearch}
        onLogoClick={() => router.push("/")}
        inlineSearch
        cartCount={cartCount}
        onCartClick={() => router.push("/cart")}
      />

      <main className="mx-auto max-w-2xl px-5 pb-36 pt-6">
        {category && (
          <div className="mb-5 flex items-center gap-3">
            <div className="w-[3px] h-5 rounded-full bg-gray-900 shrink-0" />
            <p className="text-base font-bold text-gray-900">{category.name}</p>
          </div>
        )}
        {loading ? <LoadingSpinner /> : !filteredProducts.length ? (
          <div className="rounded-2xl bg-white py-20 text-center text-gray-400 shadow-sm">រកមិនឃើញផលិតផល។</div>
        ) : (
          <ProductList products={filteredProducts} onAdd={addToCart} />
        )}
      </main>

      <BottomNav active="products" cartCount={cartCount} />

      {selectedProduct && (
        <VariantSheet
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onSelect={(item) => {
            const idx = cart.findIndex((c) => c.productId === item.productId && c.code === item.code);
            updateCart(idx >= 0 ? cart.map((c, i) => (i === idx ? { ...c, qty: c.qty + item.qty } : c)) : [...cart, item]);
            setSelectedProduct(null);
          }}
        />
      )}
    </div>
  );
}
