"use client";

import Image from "next/image";

type ProductCode = { id: string; code: string; price: number; currency?: "USD" | "KHR" };
export type Product = {
  id: string;
  name: string;
  images: { id: string; url: string }[];
  codes?: ProductCode[];
};

type Props = {
  products: Product[];
  onAdd: (product: Product) => void;
};

export default function ProductList({ products, onAdd }: Props) {
  return (
    <div className="flex flex-col gap-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onAdd={() => onAdd(product)} />
      ))}
    </div>
  );
}

function ProductCard({ product, onAdd }: { product: Product; onAdd: () => void }) {
  const imageUrl = product.images[0]?.url;
  return (
    <div onClick={onAdd} className="flex items-center gap-3 rounded-2xl bg-white p-3 border border-gray-200 shadow-sm cursor-pointer active:scale-[0.98] transition-transform">
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100">
        {imageUrl ? (
          <Image src={imageUrl} alt={product.name} fill sizes="96px" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-gray-400">គ្មាន</div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 truncate">{product.name}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {product.codes?.length ? (
            <>
              {product.codes.slice(0, 2).map((c) => (
                <span key={c.id} className="inline-flex flex-col rounded-lg border border-gray-200 bg-gray-50 px-2 py-1">
                  <span className="text-[11px] font-semibold text-gray-800 leading-tight">{c.code}</span>
                  <span className="text-[11px] text-gray-500 leading-tight">{c.currency === "KHR" ? `${c.price.toLocaleString()}៛` : `$${c.price.toFixed(2)}`}</span>
                </span>
              ))}
              {product.codes.length > 2 && (
                <span className="inline-flex items-center rounded-lg border border-gray-200 bg-gray-50 px-2 py-1 text-[11px] text-gray-400">+{product.codes.length - 2}</span>
              )}
            </>
          ) : (
            <p className="text-xs text-gray-400">គ្មានលេខកូដ</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function CategorySkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-2xl bg-white p-3 border border-gray-200 animate-pulse">
          <div className="h-14 w-14 rounded-xl bg-gray-200 shrink-0" />
          <div className="flex-1 flex flex-col gap-2">
            <div className="h-4 w-1/2 rounded-full bg-gray-200" />
            <div className="h-3 w-1/4 rounded-full bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductListSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-2xl bg-white p-3 border border-gray-200 animate-pulse">
          <div className="h-16 w-16 rounded-xl bg-gray-200 shrink-0" />
          <div className="flex-1 flex flex-col gap-2">
            <div className="h-4 w-2/3 rounded-full bg-gray-200" />
            <div className="h-3 w-1/3 rounded-full bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
