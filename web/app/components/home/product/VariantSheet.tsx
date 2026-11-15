"use client";

import { useState } from "react";
import { CartItem } from "../../../lib/cart";

type Code = { id?: string; code: string; price: number; currency?: "USD" | "KHR" };

type Product = {
  id: string;
  name: string;
  images: { id: string; url: string }[];
  codes?: Code[];
};

type Props = {
  product: Product;
  onSelect: (item: CartItem) => void;
  onClose: () => void;
};

export default function VariantSheet({ product, onSelect, onClose }: Props) {
  const imageUrl = product.images[0]?.url;
  const [qtys, setQtys] = useState<Record<string, number>>({});

  function setQty(key: string, val: number) {
    setQtys((prev) => ({ ...prev, [key]: Math.max(0, val) }));
  }

  function addAll() {
    product.codes?.forEach((c) => {
      const key = c.id ?? c.code;
      const q = qtys[key] ?? 0;
      if (q > 0) {
        onSelect({
          productId: product.id,
          productName: product.name,
          productImage: imageUrl ?? "",
          code: c.code,
          price: c.price,
          currency: c.currency,
          qty: q,
        });
      }
    });
    onClose();
  }

  const totalQty = Object.values(qtys).reduce((s, v) => s + v, 0);

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-white shadow-2xl animate-slide-up">
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-gray-300" />
        </div>
        <div className="px-5 pb-2 pt-1">
          <h2 className="text-lg font-bold text-gray-900">{product.name}</h2>
          <p className="text-sm text-gray-500">បញ្ចូលបរិមាណ</p>
        </div>

        <div className="overflow-y-auto max-h-[70vh] px-5 pb-6">
          {imageUrl && (
            <div className="mb-4 flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt={product.name} className="h-28 w-28 rounded-2xl object-cover" />
            </div>
          )}

          <div className="flex flex-col gap-2 mb-5">
            {product.codes?.length ? (
              product.codes.map((c) => {
                const key = c.id ?? c.code;
                const q = qtys[key] ?? 0;
                return (
                  <div key={key} className="flex items-center justify-between rounded-2xl border border-black/10 bg-gray-50 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{c.code}</p>
                      <p className="text-xs text-gray-500">{c.currency === "KHR" ? `${c.price.toLocaleString()}៛` : `$${c.price.toFixed(2)}`}</p>
                    </div>
                    <input
                      type="number"
                      min={0}
                      value={q === 0 ? "" : q}
                      placeholder="0"
                      onChange={(e) => setQty(key, parseInt(e.target.value) || 0)}
                      className="w-16 rounded-xl border border-black/10 bg-white px-2 py-1.5 text-center text-sm font-bold text-gray-900 outline-none focus:ring-2 focus:ring-gray-900 tabular-nums"
                    />
                  </div>
                );
              })
            ) : (
              <p className="py-8 text-center text-sm text-gray-500">គ្មានកូដ</p>
            )}
          </div>

          <button
            type="button"
            onClick={addAll}
            disabled={totalQty === 0}
            className="w-full rounded-2xl bg-gray-900 py-3 text-sm font-bold text-white transition hover:bg-gray-700 active:scale-[0.98] disabled:opacity-40"
          >
            បន្ថែមទៅកន្ត្រក {totalQty > 0 ? `(${totalQty})` : ""}
          </button>
        </div>
      </div>
    </>
  );
}
