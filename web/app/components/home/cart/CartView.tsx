"use client";

import Image from "next/image";
import { CartItem, HistoryEntry, getHistory, saveHistory, saveCart } from "../../../lib/cart";

type Props = {
  items: CartItem[];
  onUpdate: (items: CartItem[]) => void;
  onConfirmed: () => void;
};

export default function CartView({ items, onUpdate, onConfirmed }: Props) {
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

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

  const handleConfirm = () => {
    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().slice(0, 10),
      items: [...items],
      total,
      createdAt: new Date().toISOString(),
    };
    const history = getHistory();
    history.push(entry);
    saveHistory(history);
    onUpdate([]);
    saveCart([]);
    onConfirmed();
  };

  return (
    <div className="flex flex-col gap-4 pt-2">
      <h2 className="text-lg font-bold text-gray-900">រទេះទំនិញ</h2>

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
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                  {item.productImage ? (
                    <Image
                      src={item.productImage}
                      alt={item.productName}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-gray-300">
                      គ្មាន
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {item.productName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {item.code} · ${item.price.toFixed(2)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateQty(index, -1)}
                    disabled={item.qty <= 1}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-white text-lg font-bold disabled:opacity-30 active:scale-95 transition"
                  >
                    −
                  </button>
                  <span className="w-6 text-center text-sm font-bold text-gray-900">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(index, 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-white text-lg font-bold active:scale-95 transition"
                  >
                    +
                  </button>
                </div>
                <p className="w-16 shrink-0 text-right text-sm font-bold text-gray-900">
                  ${(item.price * item.qty).toFixed(2)}
                </p>
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-gray-400 hover:text-red-500"
                >
                  <span className="text-lg leading-none">×</span>
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
            <span className="text-base font-bold text-gray-900">សរុប:</span>
            <span className="text-lg font-bold text-gray-900">
              ${total.toFixed(2)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full rounded-full bg-gray-900 py-3 text-sm font-semibold text-white transition hover:bg-gray-700 active:scale-[0.98]"
          >
            បញ្ជាក់ការបញ្ជាទិញ
          </button>
        </>
      )}
    </div>
  );
}
