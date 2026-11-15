"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type TabKey = "category" | "orders" | "logout";

type Props = {
  active: "category" | "orders";
};

type Tab = {
  key: TabKey;
  label: string;
  href?: string;
  onClick?: () => void;
  icon: ReactNode;
};

const tabs: Tab[] = [
  {
    key: "category",
    label: "ប្រភេទ",
    href: "/admin/category",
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
    key: "orders",
    label: "ការបញ្ជាទិញ",
    href: "/admin/orders",
    icon: (
      <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <rect x="8" y="2" width="8" height="4" rx="1" />
        <line x1="9" y1="12" x2="15" y2="12" />
        <line x1="9" y1="16" x2="15" y2="16" />
      </svg>
    ),
  },
  {
    key: "logout",
    label: "ចាកចេញ",
    icon: (
      <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
      </svg>
    ),
  },
];

export default function AdminBottomNav({ active }: Props) {
  const router = useRouter();

  function handleLogout() {
    localStorage.removeItem("token");
    router.push("/login");
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 flex justify-center pb-4 px-3">
      <div className="flex w-full max-w-2xl rounded-full bg-gray-900 shadow-lg px-2 py-2">
        {tabs.map((tab) => {
          const isActive = tab.key !== "logout" && active === tab.key;
          const content = (
            <div className={`flex flex-col items-center justify-center gap-0.5 px-4 py-1.5 rounded-full ${isActive ? "bg-white" : ""}`}>
              <div className={`h-6 w-6 ${isActive ? "text-gray-900" : "text-white"}`}>{tab.icon}</div>
              <span className={`text-[10px] font-semibold ${isActive ? "text-gray-900" : "text-white/60"}`}>{tab.label}</span>
            </div>
          );

          if (tab.href) {
            return (
              <Link
                key={tab.key}
                href={tab.href}
                className="relative flex flex-col items-center justify-center flex-1 transition-all duration-200"
              >
                {content}
              </Link>
            );
          }

          return (
            <button
              key={tab.key}
              onClick={handleLogout}
              type="button"
              className="relative flex flex-col items-center justify-center flex-1 transition-all duration-200"
            >
              {content}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
