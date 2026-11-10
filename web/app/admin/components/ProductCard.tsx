"use client";

import Image from "next/image";
import type { Product } from "../../lib/types";

type Props = {
  product: Product;
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
};

export default function ProductCard({ product, onEdit, onDelete }: Props) {
  const imageUrl = product.images[0]?.url;
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-3 border border-gray-200">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-100">
        {imageUrl ? (
          <Image src={imageUrl} alt={product.name} fill sizes="64px" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-gray-300">គ្មាន</div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 truncate">{product.name}</p>
        <div className="mt-1 flex flex-col gap-0.5">
          {product.codes?.length ? (
            product.codes.map((c) => (
              <p key={c.id ?? c.code} className="text-xs text-gray-500">{c.code} — {c.currency === "KHR" ? `${c.price.toLocaleString()}៛` : `$${c.price.toFixed(2)}`}</p>
            ))
          ) : (
            <p className="text-xs text-gray-400">គ្មានលេខកូដ</p>
          )}
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <button
          onClick={() => onEdit(product)}
          className="rounded-xl border border-gray-200 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 transition"
        >
          កែប្រែ
        </button>
        <button
          onClick={() => onDelete(product)}
          className="rounded-xl border border-red-200 px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 transition"
        >
          លុប
        </button>
      </div>
    </div>
  );
}
