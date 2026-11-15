"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminBottomNav from "../components/AdminBottomNav";
import LoadingSpinner from "../../components/LoadingSpinner";
import { authHeaders } from "../../lib/api";
import type { Order, OrderItem } from "../../lib/types";

const API = process.env.NEXT_PUBLIC_API_URL;

function formatPrice(amount: number, currency: "USD" | "KHR"): string {
  return currency === "KHR" ? `${amount.toLocaleString()}៛` : `$${amount.toFixed(2)}`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function itemSubtotal(item: OrderItem): number {
  return item.price * item.qty;
}

function splitTotals(items: OrderItem[]): string {
  const usd = items.filter((i) => i.currency !== "KHR").reduce((s, i) => s + i.price * i.qty, 0);
  const khr = items.filter((i) => i.currency === "KHR").reduce((s, i) => s + i.price * i.qty, 0);
  const parts = [];
  if (usd > 0) parts.push(`$${usd.toFixed(2)}`);
  if (khr > 0) parts.push(`${khr.toLocaleString()}៛`);
  return parts.join(" + ") || "$0.00";
}

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  async function fetchOrders() {
    try {
      const res = await fetch(`${API}/order/admin`, { headers: authHeaders() });
      if (res.status === 401 || res.status === 403) { router.push("/login"); return; }
      setOrders(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!localStorage.getItem("token")) { router.push("/login"); return; }
    fetchOrders();
  }, [router]);

  function toggle(id: string) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-black/5 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="w-9" />
          <span className="rounded-md bg-gray-900 px-2.5 py-1 text-[11px] font-bold uppercase tracking-widest text-white">Admin</span>
          <div className="w-9" />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 pb-24">
        <div className="mb-5 flex items-center gap-3">
          <div className="w-[3px] h-5 rounded-full bg-gray-900 shrink-0" />
          <p className="text-base font-bold text-gray-900">ការបញ្ជាទិញទាំងអស់ <span className="text-gray-400 font-normal text-sm">({orders.length})</span></p>
        </div>

        {loading ? <LoadingSpinner /> : <>
        {!orders.length ? (
          <div className="rounded-3xl bg-white py-20 text-center text-gray-400 shadow-sm">
            មិនទាន់មានការបញ្ជាទិញទេ។
          </div>
        ) : (
          <div className="flex flex-col rounded-2xl bg-white shadow-sm overflow-hidden">
            {orders.map((order, index) => {
              const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);
              const expanded = expandedId === order.id;
              return (
                <div key={order.id} className={index !== orders.length - 1 ? "border-b border-gray-100" : ""}>
                  {/* Order row */}
                  <button
                    onClick={() => toggle(order.id)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition"
                  >
                    {/* Order number badge */}
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-900 text-xs font-bold text-white">
                      {orders.length - index}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900">{formatDate(order.createdAt)}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{itemCount} ទំនិញ · {order.items.length} មុខ</p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-sm font-bold text-gray-900">{splitTotals(order.items)}</span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                        className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}>
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </div>
                  </button>

                  {/* Expanded items */}
                  {expanded && (
                    <div className="bg-gray-50 border-t border-gray-100 px-4 py-3 flex flex-col gap-0">
                      {/* Table header */}
                      <div className="grid grid-cols-[1fr_auto_auto] gap-x-4 pb-2 border-b border-gray-200">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">ផលិតផល</p>
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 text-center">បរិមាណ</p>
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 text-right">សរុប</p>
                      </div>
                      {order.items.map((item) => (
                        <div key={item.id} className="grid grid-cols-[1fr_auto_auto] gap-x-4 py-2 border-b border-gray-100 last:border-0">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{item.productName}</p>
                            <p className="text-xs text-gray-400">{item.code} · {formatPrice(item.price, item.currency)}</p>
                          </div>
                          <p className="text-sm text-gray-600 text-center self-center tabular-nums">×{item.qty}</p>
                          <p className="text-sm font-bold text-gray-900 text-right self-center tabular-nums">{formatPrice(itemSubtotal(item), item.currency)}</p>
                        </div>
                      ))}
                      {/* Total row */}
                      <div className="flex justify-between pt-2 mt-1">
                        <p className="text-xs font-semibold text-gray-500">សរុបរួម</p>
                        <p className="text-sm font-bold text-gray-900">{splitTotals(order.items)}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        </>}
      </main>

      <AdminBottomNav active="orders" />
    </div>
  );
}
