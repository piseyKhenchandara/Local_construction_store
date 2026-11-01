"use client";

import { useState, useEffect } from "react";
import { getHistory } from "../../lib/cart";

export default function HistoryView() {
  const [entries, setEntries] = useState<Awaited<ReturnType<typeof getHistory>>>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const history = getHistory();
    history.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setEntries(history);
  }, []);

  const toggle = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex flex-col gap-4 pt-2">
      <h2 className="text-lg font-bold text-gray-900">ប្រវត្តិការបញ្ជាទិញ</h2>

      {entries.length === 0 ? (
        <div className="rounded-[2rem] bg-white py-20 text-center text-gray-500 shadow-sm">
          មិនទាន់មានការបញ្ជាទិញទេ
        </div>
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
                    <span className="font-semibold">
                      ${entry.total.toFixed(2)}
                    </span>
                  </p>
                </div>
                <span className="text-gray-600">
                  {expanded[entry.id] ? (
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  ) : (
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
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
  );
}
