"use client";

import Image from "next/image";

type Category = {
  id: string;
  name: string;
  image: string;
  _count?: { products: number };
};

type Props = {
  categories: Category[];
  onSelect: (cat: Category) => void;
};

export default function CategoryList({ categories, onSelect }: Props) {
  return (
    <section>
      {/* Section header */}
      <div className="mb-5 flex items-center gap-3">
        <div className="w-[3px] h-5 rounded-full bg-gray-900 shrink-0" />
        <p className="text-base font-bold text-gray-900">ប្រភេទផលិតផល</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {categories.map((cat, i) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat)}
            className="group flex flex-col cursor-pointer rounded-2xl bg-white overflow-hidden shadow-sm ring-1 ring-black/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            {/* 4:3 image */}
            <div className="relative w-full overflow-hidden" style={{ aspectRatio: "4/3" }}>
              {cat.image ? (
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 672px) 50vw, 336px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-gray-100">
                  <svg className="h-8 w-8 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="m3 9 4-4 4 4 4-4 4 4" /><path d="m3 15 4 4 4-4 4 4 4-4" />
                  </svg>
                </div>
              )}

              {/* Count badge — signature element */}
              <div className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-sm px-2 py-0.5 shadow-sm ring-1 ring-black/5">
                <span className="h-1.5 w-1.5 rounded-full bg-gray-900 shrink-0" />
                <span className="text-[11px] font-bold text-gray-900 leading-none tabular-nums">
                  {cat._count?.products ?? 0}
                </span>
              </div>
            </div>

            {/* Text */}
            <div className="px-3 py-2.5">
              <p className="font-semibold text-gray-900 text-sm leading-snug truncate">{cat.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">{cat._count?.products ?? 0} ផលិតផល</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
