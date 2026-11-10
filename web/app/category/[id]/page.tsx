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
      .then((r) => r.json())
      .then((data) => {
        setCategory({ id: data.id, name: data.name, image: data.image });
        setProducts(data.products ?? []);
      })
      .finally(() => setLoading(false));
  }, [id]);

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
      qty: 1,
    };
    const idx = cart.findIndex((c) => c.productId === item.productId && c.code === item.code);
    updateCart(idx >= 0 ? cart.map((c, i) => (i === idx ? { ...c, qty: c.qty + 1 } : c)) : [...cart, item]);
  }

  const filteredProducts = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] antialiased">
      <HomeHeader
        q={search}
        onSearch={setSearch}
        onLogoClick={() => router.push("/")}
        backLabel={category?.name}
        backImage={category?.image}
        cartCount={cartCount}
        onCartClick={() => router.push("/cart")}
      />

      <main className="mx-auto max-w-2xl px-5 pb-36 pt-6">
        {loading ? (
          <LoadingSpinner />
        ) : !filteredProducts.length ? (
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
