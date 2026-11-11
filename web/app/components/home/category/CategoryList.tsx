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
    <div>
      <p className="text-base font-bold text-black mb-3">ប្រភេទផលិតផល</p>
      <div className="grid grid-cols-2 gap-3">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat)}
            className="flex flex-col cursor-pointer rounded-2xl bg-gray-900 overflow-hidden shadow-sm transition hover:bg-gray-700 active:scale-[0.98] text-left"
          >
            <div className="relative w-full aspect-square bg-gray-800">
              {cat.image ? (
                <Image src={cat.image} alt={cat.name} fill sizes="50vw" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-gray-400">គ្មាន</div>
              )}
            </div>
            <div className="px-3 py-2">
              <p className="font-semibold text-white text-sm truncate">{cat.name}</p>
              <p className="text-xs text-gray-400">{cat._count?.products ?? 0} ផលិតផល</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
