"use client";

import { CartItem } from "../../../lib/cart";

type Product = {
  id: string;
  name: string;
  images: { id: string; url: string }[];
  codes?: { id?: string; code: string; price: number; currency?: "USD" | "KHR" }[];
};

type Props = {
  product: Product;
  onSelect: (item: CartItem) => void;
  onClose: () => void;
};

export default function VariantSheet({ product, onSelect, onClose }: Props) {
  const imageUrl = product.images[0]?.url;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-white shadow-2xl animate-slide-up">
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-gray-300" />
        </div>
        <div className="px-5 pb-2 pt-1">
          <h2 className="text-lg font-bold text-gray-900">{product.name}</h2>
          <p className="text-sm text-gray-600">ជ្រើសរើសកូដផលិតផល</p>
        </div>
        <div className="overflow-y-auto max-h-[80vh] px-5 pb-8">
          {imageUrl && (
            <div className="mb-4 flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={product.name}
                className="h-32 w-32 rounded-2xl object-cover"
              />
            </div>
          )}
          <div className="flex flex-col gap-2">
            {product.codes?.length ? (
              product.codes.map((c) => (
                <button
                  key={c.id ?? `${c.code}-${c.price}`}
                  type="button"
                  onClick={() => {
                    onSelect({
                      productId: product.id,
                      productName: product.name,
                      productImage: imageUrl ?? "",
                      code: c.code,
                      price: c.price,
                      currency: c.currency,
                      qty: 1,
                    });
                    onClose();
                  }}
                  className="flex items-center justify-between rounded-2xl border border-black/10 bg-gray-50 px-4 py-3 text-left transition hover:bg-gray-100 active:scale-[0.98]"
                >
                  <span className="text-base font-medium text-gray-900">{c.code}</span>
                  <span className="text-base font-bold text-gray-900">{c.currency === "KHR" ? `${c.price.toLocaleString()}៛` : `$${c.price.toFixed(2)}`}</span>
                </button>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-gray-600">គ្មានកូដ</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
