export const dynamic = "force-dynamic";

import { Suspense } from "react";
import Image from "next/image";
import HomeHeader from "./components/home/HomeHeader"
const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Product = {
  id: string;
  name: string;
  unitPrice: number;
  bulkPrice: number | null;
  images: { id: string; url: string }[];
};

async function getProducts(search?: string): Promise<Product[]> {
  const url = new URL(`${API_URL}/product`);
  if (search) url.searchParams.set("search", search);
  const res = await fetch(url.toString(), { cache: "no-store" });
  return res.json();
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  return (
    <div
      className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] antialiased"
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif',
      }}
    >
      {/* Frosted glass header */}
      <HomeHeader q={q} />

      <main className="mx-auto max-w-2xl px-5 pb-16 pt-10">
       
        <Suspense fallback={<ProductListSkeleton />}>
          <ProductList search={q} />
        </Suspense>
      </main>
    </div>
  );
}

async function ProductList({ search }: { search?: string }) {
  const products = await getProducts(search);

  if (!products.length) {
    return (
      <div className="rounded-[2rem] bg-white py-20 text-center text-gray-500 shadow-sm">
        រកមិនឃើញផលិតផល។
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const imageUrl = product.images[0]?.url;

  return (
  <div className="group flex flex-col rounded-[2rem] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.05)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(0,0,0,0.12)] border-black border-1 overflow-hidden">
  {/* Image: top */}
  <div className="relative aspect-square w-full overflow-hidden bg-[#f5f5f7]">
    {imageUrl ? (
      <Image
        src={imageUrl}
        alt={product.name}
        fill
        sizes="(max-width: 768px) 50vw, 300px"
        className="object-cover transition duration-500 group-hover:scale-105"
      />
    ) : (
      <div className="flex h-full items-center justify-center text-sm text-gray-400">
        គ្មានរូបភាព
      </div>
    )}
  </div>

  {/* Content: bottom */}
  <div className="flex flex-col gap-2 p-4">
    <h2 className="line-clamp-2 text-sm font-semibold tracking-tight">
      {product.name}
    </h2>
    <span className="text-base font-semibold">
      ${product.unitPrice.toFixed(2)}
    </span>
    {product.bulkPrice != null && (
      <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">
        ថ្លៃដុំ ${product.bulkPrice.toFixed(2)}
      </span>
    )}
  </div>
</div>
  );
}

function ProductListSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="animate-pulse rounded-[2rem] bg-white shadow-sm overflow-hidden"
        >
          <div className="aspect-square w-full bg-gray-200" />
          <div className="flex flex-col gap-3 p-4">
            <div className="h-4 w-3/4 rounded-full bg-gray-200" />
            <div className="h-4 w-1/2 rounded-full bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}