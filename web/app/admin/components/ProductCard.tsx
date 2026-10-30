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
    <div className="flex items-center gap-4 rounded-2xl bg-white p-3 border border-gray-800">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-100">
        {imageUrl ? (
          <Image src={imageUrl} alt={product.name} fill sizes="64px" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-gray-300">គ្មាន</div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 truncate">{product.name}</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {product.codes?.length ? (
            product.codes.map((c) => (
              <span
                key={c.id ?? `${c.code}-${c.price}`}
                className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-700"
              >
                {c.code}: <span className="font-semibold">${c.price.toFixed(2)}</span>
              </span>
            ))
          ) : (
            <span className="text-xs text-gray-400">គ្មានកូនកូដ</span>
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
