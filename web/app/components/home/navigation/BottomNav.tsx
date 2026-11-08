"use client";

import { ReactNode } from "react";
import { useRouter } from "next/navigation";

type Tab = "products" | "cart" | "history" | "profile";

type Props = {
  active: Tab;
  cartCount?: number;
};

const tabs: { key: Tab; label: string; href: string; icon: ReactNode }[] = [
  {
    key: "products",
    label: "ប្រភេទ",
    href: "/",
    icon: (
      <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    key: "history",
    label: "ប្រវត្តិ",
    href: "/history",
    icon: (
      <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    key: "profile",
    label: "កែព័ត៍មាន",
    href: "/login",
    icon: (
      <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

export default function BottomNav({ active }: Props) {
  const router = useRouter();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 flex justify-center pb-4 px-3">
      <div className="flex w-full max-w-2xl rounded-full bg-gray-900 shadow-lg px-2 py-2">
        {tabs.map((tab) => {
          const isActive = active === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => router.push(tab.href)}
              className="relative flex flex-col items-center justify-center flex-1 transition-all duration-200"
            >
              <div className={`flex flex-col items-center justify-center gap-0.5 px-4 py-1.5 rounded-full ${isActive ? "bg-white" : ""}`}>
                <div className={`h-6 w-6 ${isActive ? "text-gray-900" : "text-white"}`}>{tab.icon}</div>
                <span className={`text-[10px] font-semibold ${isActive ? "text-gray-900" : "text-white/60"}`}>{tab.label}</span>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
