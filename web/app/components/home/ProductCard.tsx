import Image from "next/image";

type Product = {
  id: string;
  name: string;
  unitPrice: number;
  bulkPrice: number | null;
  images: { id: string; url: string }[];
};

export function ProductCard({ product }: { product: Product }) {
  const imageUrl = product.images[0]?.url;
  return (
    <div className="group flex flex-col rounded-[2rem] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.05)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(0,0,0,0.12)] border-black border-1 overflow-hidden">
      <div className="relative aspect-square w-full overflow-hidden bg-[#f5f5f7]">
        {imageUrl ? (
          <Image src={imageUrl} alt={product.name} fill sizes="(max-width: 768px) 50vw, 300px" className="object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">គ្មានរូបភាព</div>
        )}
      </div>
      <div className="flex flex-col gap-2 p-4">
        <h2 className="line-clamp-2 text-sm font-semibold tracking-tight">{product.name}</h2>
        <span className="text-base font-semibold">${product.unitPrice.toFixed(2)}</span>
        {product.bulkPrice != null && (
          <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">
            ថ្លៃដុំ ${product.bulkPrice.toFixed(2)}
          </span>
        )}
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse rounded-[2rem] bg-white shadow-sm overflow-hidden">
      <div className="aspect-square w-full bg-gray-200" />
      <div className="flex flex-col gap-3 p-4">
        <div className="h-4 w-3/4 rounded-full bg-gray-200" />
        <div className="h-4 w-1/2 rounded-full bg-gray-200" />
      </div>
    </div>
  );
}
