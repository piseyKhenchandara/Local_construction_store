"use client";

import { useState, useEffect } from "react";

type HistoryItem = {
  productId: string;
  productName: string;
  productImage: string;
  code: string;
  price: number;
  currency?: string;
  qty: number;
};

type HistoryEntry = {
  id: string;
  total: number;
  createdAt: string;
  items: HistoryItem[];
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function splitTotals(items: HistoryItem[]): string {
  const usd = items.filter((i) => i.currency !== "KHR").reduce((s, i) => s + i.price * i.qty, 0);
  const khr = items.filter((i) => i.currency === "KHR").reduce((s, i) => s + i.price * i.qty, 0);
  const parts = [];
  if (usd > 0) parts.push(`$${usd.toFixed(2)}`);
  if (khr > 0) parts.push(`${khr.toLocaleString()}៛`);
  return parts.join(" + ") || "$0.00";
}

export default function HistoryView() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch(`${API_URL}/order`)
      .then((r) => r.json())
      .then((data: HistoryEntry[]) => setEntries(data))
      .catch(() => setEntries([]));
  }, []);

  const toggle = (id: string) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const byDay: Record<string, HistoryEntry[]> = {};
  for (const entry of entries) {
    const day = entry.createdAt.slice(0, 10);
    if (!byDay[day]) byDay[day] = [];
    byDay[day].push(entry);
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
            const dayAllItems = dayEntries.flatMap((e) => e.items);
            const dayTotal = splitTotals(dayAllItems);
            return (
              <div key={day} className="rounded-2xl bg-white shadow-sm border border-gray-200 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-gray-900">
                  <p className="text-sm font-bold text-white">{day}</p>
                  <p className="text-sm font-bold text-gray-300">សរុប: {dayTotal}</p>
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
                            {entry.items.length} ទំនិញ — <span className="font-semibold text-gray-900">{splitTotals(entry.items)}</span>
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
                        <div className="border-t border-gray-100 px-4 pb-4 pt-3 flex flex-col gap-2">
                          {entry.items.map((item) => (
                            <div key={`${item.productId}-${item.code}`} className="flex items-start justify-between gap-3 border-t border-gray-50 pt-2 first:border-0 first:pt-0">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-900">{item.productName}</p>
                                {item.code && <p className="text-xs text-gray-400 mt-0.5">{item.code}</p>}
                              </div>
                              <div className="shrink-0 text-right">
                                <p className="text-sm font-bold text-gray-900">{item.currency === "KHR" ? `${(item.price * item.qty).toLocaleString()}៛` : `$${(item.price * item.qty).toFixed(2)}`}</p>
                                <p className="text-xs text-gray-400">{item.qty} × {item.currency === "KHR" ? `${item.price.toLocaleString()}៛` : `$${item.price.toFixed(2)}`}</p>
                              </div>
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
