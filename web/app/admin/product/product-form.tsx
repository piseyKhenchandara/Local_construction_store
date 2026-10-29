"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { uploadImage, authHeaders } from "../../lib/api";
import type { Product } from "../../lib/types";

const API = process.env.NEXT_PUBLIC_API_URL;

type Props = {
  product?: Product;
};

export default function ProductForm({ product }: Props) {
  const router = useRouter();
  const isEdit = !!product;

  const [name, setName] = useState(product?.name ?? "");
  const [unitPrice, setUnitPrice] = useState(product?.unitPrice?.toString() ?? "");
  const [bulkPrice, setBulkPrice] = useState(product?.bulkPrice?.toString() ?? "");
  const [imageUrls, setImageUrls] = useState<string[]>(
    product?.images.map((img) => img.url) ?? [],
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;

    setUploading(true);
    try {
      const urls = await Promise.all(Array.from(files).map(uploadImage));
      setImageUrls((prev) => [...prev, ...urls]);
    } catch {
      setError("បរាជ័យក្នុងការផ្ទុករូបភាព");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function removeImage(index: number) {
    setImageUrls((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const body = {
      name,
      unitPrice: parseFloat(unitPrice),
      bulkPrice: bulkPrice ? parseFloat(bulkPrice) : undefined,
      images: imageUrls,
    };

    try {
      const url = isEdit ? `${API}/product/${product.id}` : `${API}/product`;
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.message || "បរាជ័យក្នុងការរក្សាទុកផលិតផល");
        return;
      }

      router.push("/admin");
    } catch {
      setError("មានបញ្ហាកើតឡើង");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background border-b border-gray-200 px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold">
            {isEdit ? "កែប្រែផលិតផល" : "ផលិតផលថ្មី"}
          </h1>
          <a href="/admin" className="text-sm text-gray-500 hover:text-gray-900">
            បោះបង់
          </a>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">ឈ្មោះ</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">តម្លៃក្នុងមួយ</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">តម្លៃដុំ (ស្រេចចិត្ត)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={bulkPrice}
                onChange={(e) => setBulkPrice(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">រូបភាព</label>
            <div className="flex flex-wrap gap-3 mb-3">
              {imageUrls.map((url, i) => (
                <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200">
                  <Image src={url} alt="" fill className="object-cover" sizes="96px" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-xs flex items-center justify-center"
                  >
                    x
                  </button>
                </div>
              ))}
            </div>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              disabled={uploading}
              className="text-sm"
            />
            {uploading && <p className="text-sm text-gray-500 mt-1">កំពុងផ្ទុករូបភាព...</p>}
          </div>

          <button
            type="submit"
            disabled={saving || uploading}
            className="w-full rounded-lg bg-gray-900 text-white py-2 text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
          >
            {saving ? "កំពុងរក្សាទុក..." : isEdit ? "កែប្រែផលិតផល" : "បង្កើតផលិតផល"}
          </button>
        </form>
      </main>
    </div>
  );
}
