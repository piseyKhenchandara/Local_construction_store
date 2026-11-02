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
    <div className="flex flex-col gap-3">
      <p className="text-base font-bold text-black mb-1">ប្រភេទផលិតផល</p>
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat)}
          className="flex cursor-pointer items-center gap-3 rounded-2xl bg-white p-3 border border-gray-200 shadow-sm transition hover:shadow-md active:scale-[0.98] w-full text-left"
        >
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-100">
            {cat.image ? (
              <Image src={cat.image} alt={cat.name} fill sizes="56px" className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-gray-400">គ្មាន</div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900">{cat.name}</p>
            <p className="text-xs text-gray-400">{cat._count?.products ?? 0} ផលិតផល</p>
          </div>
          <span className="text-gray-400 text-lg">›</span>
        </button>
      ))}
    </div>
  );
}
