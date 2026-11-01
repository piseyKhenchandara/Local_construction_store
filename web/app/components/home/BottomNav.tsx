"use client";

import { ReactNode } from "react";

type Tab = "products" | "cart" | "history" | "profile";

type Props = {
  active: Tab;
  cartCount: number;
  onChange: (tab: Tab) => void;
};

const tabs: { key: Tab; label: string; icon: ReactNode }[] = [
  {
    key: "products",
    label: "ផលិតផល",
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
    key: "cart",
    label: "កន្ត្រក",
    icon: (
      <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
    ),
  },
  {
    key: "history",
    label: "ប្រវត្តិ",
    icon: (
      <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    key: "profile",
    label: "គណនី",
    icon: (
      <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

export default function BottomNav({ active, cartCount, onChange }: Props) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 flex justify-center pb-5 px-3">
      <div className="flex w-full max-w-2xl rounded-3xl bg-green-500 shadow-lg px-2 py-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={`relative flex flex-col items-center justify-center flex-1 py-2 gap-1 rounded-2xl transition-all duration-200 ${
              active === tab.key ? "bg-white/20" : ""
            }`}
          >
            {tab.key === "cart" && cartCount > 0 && (
              <span className="absolute top-0.5 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white z-10">
                {cartCount}
              </span>
            )}
            <div className="text-white h-7 w-7">{tab.icon}</div>
            <span className="text-[11px] font-semibold text-white">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
