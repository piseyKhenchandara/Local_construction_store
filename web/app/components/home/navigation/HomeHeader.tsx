"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import logo from "@/app/assets/logo.webp";

interface Props {
  q?: string;
  onSearch?: (value: string) => void;
  onLogoClick?: () => void;
  backLabel?: string;
  backImage?: string;
  cartCount?: number;
  onCartClick?: () => void;
  inlineSearch?: boolean;
}

const HomeHeader = ({ q, onSearch, onLogoClick, backLabel, backImage, cartCount, onCartClick, inlineSearch }: Props) => {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-10 border-b border-black/5 bg-white/70 backdrop-blur-xl backdrop-saturate-150">
      <div className={`mx-auto flex max-w-2xl items-center px-5 py-3 ${inlineSearch ? "gap-3" : "justify-between"}`}>
        <a
          href="/"
          onClick={(e) => { if (onLogoClick) { e.preventDefault(); onLogoClick(); } }}
          className="flex items-center gap-2 focus:outline-none cursor-pointer shrink-0"
        >
          <Image src={logo} alt="Chae-neng" height={40} priority />
          {backLabel && (
            <span className="flex items-center gap-2">
              {backImage && (
                <div className="relative h-7 w-7 shrink-0 rounded-lg overflow-hidden border border-gray-200">
                  <Image src={backImage} alt={backLabel} fill className="object-cover" sizes="28px" />
                </div>
              )}
              <span className="text-sm font-semibold text-gray-700">{backLabel}</span>
            </span>
          )}
        </a>

        {inlineSearch && onSearch && (
          <div className="relative flex-1">
            <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="text"
              value={q ?? ""}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="ស្វែងរក"
              className="w-full rounded-full border border-black/10 bg-black/5 py-2 pl-9 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:bg-white focus:shadow-md focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
        )}

        <button
          onClick={() => { if (onCartClick) { onCartClick(); } else { router.push("/cart"); } }}
          className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-gray-700">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
          {(cartCount ?? 0) > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {!inlineSearch && onSearch && (
        <div className="mx-auto max-w-2xl px-5 pb-3 pt-2">
          <div className="relative">
            <svg className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="text"
              value={q ?? ""}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="ស្វែងរកផលិតផល"
              className="w-full rounded-full border border-black bg-black/5 py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:bg-white focus:shadow-md focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
        </div>
      )}
    </header>
  );
};

export default HomeHeader;
