"use client";

import Image from "next/image";
import { CartItem, HistoryEntry, getHistory, saveHistory, saveCart } from "../../../lib/cart";

type Props = {
  items: CartItem[];
  onUpdate: (items: CartItem[]) => void;
  onClose: () => void;
};

export default function CartSheet({ items, onUpdate, onClose }: Props) {
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.qty, 0);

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
      total: totalPrice,
      createdAt: new Date().toISOString(),
    };
    const history = getHistory();
    history.push(entry);
    saveHistory(history);
    onUpdate([]);
    saveCart([]);
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-white shadow-2xl animate-slide-up">
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-gray-300" />
        </div>
        <div className="px-5 pb-2 pt-1">
          <h2 className="text-lg font-bold text-gray-900">រទេះទំនិញ</h2>
        </div>
        <div className="overflow-y-auto max-h-[80vh] px-5 pb-8">
          {items.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-600">រទេះទំនិញទទេ</p>
          ) : (
            <>
              <div className="flex flex-col">
                {items.map((item, index) => (
                  <div key={`${item.productId}-${item.code}`} className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
                    <div className="relative w-12 h-12 shrink-0 rounded-xl overflow-hidden bg-gray-100">
                      {item.productImage ? (
                        <Image src={item.productImage} alt={item.productName} fill className="object-cover" sizes="48px" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-gray-300">គ្មាន</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{item.productName}</p>
                      <p className="text-xs text-gray-500">{item.code} · ${item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => updateQty(index, -1)} disabled={item.qty <= 1}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-900 disabled:opacity-30">
                        <span className="text-base leading-none">−</span>
                      </button>
                      <span className="w-5 text-center text-sm font-bold">{item.qty}</span>
                      <button type="button" onClick={() => updateQty(index, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-900">
                        <span className="text-base leading-none">+</span>
                      </button>
                    </div>
                    <p className="text-sm font-bold text-gray-900 shrink-0 w-16 text-right">${(item.price * item.qty).toFixed(2)}</p>
                    <button type="button" onClick={() => removeItem(index)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:text-red-500 shrink-0">
                      <span className="text-lg leading-none">×</span>
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-4">
                <span className="text-base font-bold text-gray-900">សរុប:</span>
                <span className="text-lg font-bold text-gray-900">${totalPrice.toFixed(2)}</span>
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                className="mt-4 w-full rounded-full bg-gray-900 py-3 text-sm font-semibold text-white transition hover:bg-gray-700 active:scale-[0.98]"
              >
                បញ្ជាក់ការបញ្ជាទិញ
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
