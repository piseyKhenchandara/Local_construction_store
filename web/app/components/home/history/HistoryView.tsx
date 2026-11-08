"use client";

import { useState, useEffect } from "react";
import { getHistory, HistoryEntry } from "../../../lib/cart";

export default function HistoryView() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const history = getHistory();
    history.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setEntries(history);
  }, []);

  const toggle = (id: string) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const byDay: Record<string, HistoryEntry[]> = {};
  for (const entry of entries) {
    if (!byDay[entry.date]) byDay[entry.date] = [];
    byDay[entry.date].push(entry);
  }
  const days = Object.keys(byDay).sort((a, b) => b.localeCompare(a));

  return (
    <div className="flex flex-col gap-4 pt-2">
      <h2 className="text-lg font-bold text-gray-900">ប្រវត្តិការបញ្ជាទិញ</h2>

      {entries.length === 0 ? (
        <div className="rounded-2xl bg-white py-20 text-center text-gray-500 shadow-sm">
          មិនទាន់មានការបញ្ជាទិញទេ
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {days.map((day) => {
            const dayEntries = byDay[day];
            const dayTotal = dayEntries.reduce((s, e) => s + e.total, 0);
            return (
              <div key={day} className="rounded-2xl bg-white shadow-sm border border-gray-200 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-gray-900">
                  <p className="text-sm font-bold text-white">{day}</p>
                  <p className="text-sm font-bold text-gray-300">សរុប: ${dayTotal.toFixed(2)}</p>
                </div>
                <div className="flex flex-col gap-2 p-3">
                  {dayEntries.map((entry) => (
                    <div key={entry.id} className="rounded-xl border border-gray-100 bg-gray-50 hover:bg-gray-100 active:scale-[0.99] transition-all cursor-pointer">
                      <button
                        type="button"
                        onClick={() => toggle(entry.id)}
                        className="flex w-full items-center justify-between p-4 text-left rounded-xl hover:bg-gray-200 active:scale-[0.99] transition-all"
                      >
                        <div>
                          <p className="text-xs text-gray-400">
                            {new Date(entry.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                          <p className="text-sm text-gray-600 mt-0.5">
                            {entry.items.length} ទំនិញ — <span className="font-semibold text-gray-900">${entry.total.toFixed(2)}</span>
                          </p>
                        </div>
                        <svg
                          className="h-4 w-4 text-gray-400 transition-transform"
                          style={{ transform: expanded[entry.id] ? "rotate(180deg)" : "rotate(0deg)" }}
                          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </button>
                      {expanded[entry.id] && (
                        <div className="border-t border-gray-100 px-4 pb-4 pt-3">
                          <div className="grid grid-cols-4 gap-1 mb-2">
                            <p className="text-xs text-gray-400">ឈ្មោះ</p>
                            <p className="text-xs text-gray-400 text-center">បរិមាណ</p>
                            <p className="text-xs text-gray-400 text-center">តម្លៃ</p>
                            <p className="text-xs text-gray-400 text-right">សរុប</p>
                          </div>
                          {entry.items.map((item) => (
                            <div key={`${item.productId}-${item.code}`} className="grid grid-cols-4 gap-1 py-1 border-t border-gray-50">
                              <p className="text-sm font-semibold text-gray-900 truncate">{item.productName}{item.code ? ` (${item.code})` : ""}</p>
                              <p className="text-sm text-gray-600 text-center">{item.qty}</p>
                              <p className="text-sm text-gray-600 text-center">${item.price.toFixed(2)}</p>
                              <p className="text-sm font-bold text-gray-900 text-right">${(item.price * item.qty).toFixed(2)}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
