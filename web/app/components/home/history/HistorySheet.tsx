"use client";

import { useState, useEffect } from "react";
import { getHistory } from "../../../lib/cart";

type Props = {
  onClose: () => void;
};

export default function HistorySheet({ onClose }: Props) {
  const [entries, setEntries] = useState<Awaited<ReturnType<typeof getHistory>>>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const history = getHistory();
    history.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setEntries(history);
  }, []);

  const toggle = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-white shadow-2xl animate-slide-up">
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-gray-300" />
        </div>
        <div className="px-5 pb-2 pt-1">
          <h2 className="text-lg font-bold text-gray-900">ប្រវត្តិការបញ្ជាទិញ</h2>
        </div>
        <div className="overflow-y-auto max-h-[80vh] px-5 pb-8">
          {entries.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-600">មិនទាន់មានការបញ្ជាទិញទេ</p>
          ) : (
            <div className="flex flex-col gap-3">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-black/10 bg-gray-50 p-3"
                >
                  <button
                    type="button"
                    onClick={() => toggle(entry.id)}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <div>
                      <p className="text-sm font-bold text-gray-900">{entry.date}</p>
                      <p className="text-xs text-gray-600">
                        {entry.items.length} ទំនិញ —{" "}
                        <span className="font-semibold">${entry.total.toFixed(2)}</span>
                      </p>
                    </div>
                    <span className="text-gray-600">
                      {expanded[entry.id] ? (
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      ) : (
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m18 15-6-6-6 6" />
                        </svg>
                      )}
                    </span>
                  </button>
                  {expanded[entry.id] && (
                    <div className="mt-2 flex flex-col gap-1 border-t border-black/10 pt-2">
                      {entry.items.map((item) => (
                        <div
                          key={`${item.productId}-${item.code}`}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="text-gray-900">
                            {item.productName} ({item.code})
                          </span>
                          <span className="font-semibold text-gray-900">
                            ${item.price.toFixed(2)} × {item.qty} = $
                            {(item.price * item.qty).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
