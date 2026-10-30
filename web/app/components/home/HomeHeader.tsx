import Image from "next/image";
import logo from "@/app/assets/logo.png";

interface Props {
  q?: string;
  onSearch?: (value: string) => void;
}

const HomeHeader = ({ q, onSearch }: Props) => {
  return (
    <header className="sticky top-0 z-10 border-b border-black/5 bg-white/70 backdrop-blur-xl backdrop-saturate-150">
      {/* Row 1: logo center, button right */}
      <div className="mx-auto flex max-w-2xl items-center px-5 pt-3">
        <div className="flex-1" />
        <Image src={logo} alt="Chae-neng" height={48} priority />
        <div className="flex flex-1 justify-end">
          <a
            href="/admin"
            className="rounded-full bg-gray-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-gray-700"
          >
            កែព័ត៍មានផលិតផល
          </a>
        </div>
      </div>

      {/* Row 2: search */}
      <div className="mx-auto max-w-2xl px-5 pb-3 pt-2">
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="text"
            value={q ?? ""}
            onChange={(e) => onSearch?.(e.target.value)}
            placeholder="ស្វែងរកផលិតផល"
            className="w-full rounded-full border border-black bg-black/5 py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:bg-white focus:shadow-md focus:ring-2 focus:ring-blue-500/40"
          />
        </div>
      </div>
    </header>
  );
};

export default HomeHeader;
