"use client";

import Image from "next/image";
import { CartItem, saveCart } from "../../../lib/cart";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Props = {
  items: CartItem[];
  onUpdate: (items: CartItem[]) => void;
  onConfirmed: () => void;
};

export default function CartView({ items, onUpdate, onConfirmed }: Props) {
  const usdTotal = items.filter((i) => i.currency !== "KHR").reduce((s, i) => s + i.price * i.qty, 0);
  const khrTotal = items.filter((i) => i.currency === "KHR").reduce((s, i) => s + i.price * i.qty, 0);
  const totalLabel = [
    usdTotal > 0 ? `$${usdTotal.toFixed(2)}` : "",
    khrTotal > 0 ? `${khrTotal.toLocaleString()}៛` : "",
  ].filter(Boolean).join(" + ") || "$0.00";
  const total = usdTotal;

  const updateQty = (index: number, delta: number) => {
    const updated = items.map((item, i) => {
      if (i !== index) return item;
      const newQty = item.qty + delta;
      return newQty > 0 ? { ...item, qty: newQty } : item;
    });
    onUpdate(updated);
  };

  const removeItem = (index: number) => {
    const updated = items.filter((_, i) => i !== index);
    onUpdate(updated);
  };

  const handleConfirm = async () => {
    await fetch(`${API_URL}/order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ total: usdTotal + khrTotal, items }),
    });
    onUpdate([]);
    saveCart([]);
    onConfirmed();
  };

  return (
    <div className="flex flex-col gap-4 pt-2">
      {items.length === 0 ? (
        <div className="rounded-[2rem] bg-white py-20 text-center text-gray-500 shadow-sm">
          រទេះទំនិញទទេ
        </div>
      ) : (
        <>
          <div className="flex flex-col rounded-2xl bg-white shadow-sm">
            {items.map((item, index) => (
              <div
                key={`${item.productId}-${item.code}`}
                className="flex items-center gap-3 border-b border-gray-100 p-4 last:border-0"
              >
                {/* Image */}
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                  {item.productImage ? (
                    <Image src={item.productImage} alt={item.productName} fill className="object-cover" sizes="56px" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-gray-300">គ្មាន</div>
                  )}
                </div>

                {/* Right side */}
                <div className="flex-1 min-w-0">
                  {/* Row 1: name + delete */}
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-gray-900">{item.productName}</p>
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="shrink-0 flex h-7 w-7 items-center justify-center rounded-full text-red-500 transition"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14H6L5 6" />
                        <path d="M10 11v6M14 11v6" />
                        <path d="M9 6V4h6v2" />
                      </svg>
                    </button>
                  </div>

                  {/* Row 2: code·price — stepper — total */}
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <p className="text-xs text-gray-500 shrink-0">
                      {item.code} · {item.currency === "KHR" ? `${item.price.toLocaleString()}៛` : `$${item.price.toFixed(2)}`}
                    </p>
                    <div className="flex items-center rounded-full border border-gray-200 overflow-hidden">
                      <button type="button" onClick={() => updateQty(index, -1)} disabled={item.qty <= 1} className="flex h-8 w-8 items-center justify-center text-gray-700 disabled:opacity-30 active:scale-95 transition hover:bg-gray-50">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="h-3.5 w-3.5"><path d="M5 12h14"/></svg>
                      </button>
                      <span className="w-7 text-center text-sm font-bold text-gray-900 tabular-nums">{item.qty}</span>
                      <button type="button" onClick={() => updateQty(index, 1)} className="flex h-8 w-8 items-center justify-center text-gray-700 active:scale-95 transition hover:bg-gray-50">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="h-3.5 w-3.5"><path d="M12 5v14M5 12h14"/></svg>
                      </button>
                    </div>
                    <p className="text-sm font-bold text-gray-900 tabular-nums shrink-0">
                      {item.currency === "KHR" ? `${(item.price * item.qty).toLocaleString()}៛` : `$${(item.price * item.qty).toFixed(2)}`}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between px-1">
            <span className="text-base font-bold text-gray-900">សរុប:</span>
            <span className="text-lg font-bold text-gray-900">{totalLabel}</span>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full rounded-full bg-gray-900 py-3 text-sm font-semibold text-white transition hover:bg-gray-700 active:scale-[0.98]"
          >
            កត់ត្រាទុក
          </button>
        </>
      )}
    </div>
  );
}
