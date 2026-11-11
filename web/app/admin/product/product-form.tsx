"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { uploadImage, authHeaders } from "../../lib/api";
import type { Product, ProductCode } from "../../lib/types";

const API = process.env.NEXT_PUBLIC_API_URL;

type Props = {
  product?: Product;
  categoryId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
};

export default function ProductForm({ product, categoryId, onSuccess, onCancel }: Props) {
  const router = useRouter();
  const isEdit = !!product;
  const draftKey = isEdit ? `product-draft-${product.id}` : "product-draft-new";

  function loadDraft() {
    if (isEdit) return null;
    try { return JSON.parse(localStorage.getItem(draftKey) ?? "null"); } catch { return null; }
  }

  const draft = loadDraft();

  const [name, setName] = useState<string>(draft?.name ?? product?.name ?? "");
  const [codes, setCodes] = useState<ProductCode[]>(
    draft?.codes ?? (product?.codes?.length ? product.codes : [{ code: "", price: 0, currency: "USD" }])
  );
  const [imageUrls, setImageUrls] = useState<string[]>(
    draft?.imageUrls ?? product?.images.map((img) => img.url) ?? [],
  );

  // save draft on every change (new product only)
  useEffect(() => {
    if (isEdit) return;
    localStorage.setItem(draftKey, JSON.stringify({ name, codes, imageUrls }));
  }, [name, codes, imageUrls, isEdit, draftKey]);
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
    const body: Record<string, unknown> = {
      name,
      codes: codes.filter((c) => c.code.trim()).map((c) => ({ code: c.code.trim(), price: Number(c.price), currency: c.currency ?? "USD" })),
      images: imageUrls,
    };
    if (categoryId) body.categoryId = categoryId;
    try {
      const url = isEdit ? `${API}/product/${product.id}` : `${API}/product`;
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(body) });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.message || "បរាជ័យក្នុងការរក្សាទុកផលិតផល");
        return;
      }
      localStorage.removeItem(draftKey);
      if (onSuccess) onSuccess();
      else router.push("/admin");
    } catch {
      setError("មានបញ្ហាកើតឡើង");
    } finally {
      setSaving(false);
    }
  }

  const isSheet = !!onSuccess || !!onCancel;

  return (
    <div className={isSheet ? "" : "min-h-screen"}>
      {!isSheet && (
        <header className="sticky top-0 z-10 border-b border-gray-200 px-4 py-3">
          <div className="max-w-xl mx-auto flex items-center justify-between">
            <h1 className="text-xl font-bold">{isEdit ? "កែប្រែផលិតផល" : "ផលិតផលថ្មី"}</h1>
            <a href="/admin" className="text-sm text-gray-500 hover:text-gray-900">បោះបង់</a>
          </div>
        </header>
      )}

      <div className={isSheet ? "" : "max-w-xl mx-auto px-4 py-6"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ឈ្មោះ</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">កូដ &amp; តម្លៃ</label>
            <div className="flex flex-col gap-2">
              {codes.map((row, i) => (
                <div key={i} className="flex flex-col gap-1.5 rounded-xl border border-gray-200 bg-gray-50 p-2">
                  <input
                    type="text"
                    placeholder="កូដ (ឧ. RED-L)"
                    value={row.code}
                    onChange={(e) => setCodes((prev) => prev.map((r, j) => j === i ? { ...r, code: e.target.value } : r))}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 transition"
                  />
                  <div className="flex items-center gap-2">
                  <div className="flex rounded-lg border border-gray-300 overflow-hidden shrink-0">
                    <button
                      type="button"
                      onClick={() => setCodes((prev) => prev.map((r, j) => j === i ? { ...r, currency: "USD" } : r))}
                      className={`px-2 py-2 text-xs font-bold transition ${(row.currency ?? "USD") === "USD" ? "bg-gray-900 text-white" : "bg-white text-gray-500"}`}
                    >$</button>
                    <button
                      type="button"
                      onClick={() => setCodes((prev) => prev.map((r, j) => j === i ? { ...r, currency: "KHR" } : r))}
                      className={`px-2 py-2 text-xs font-bold transition ${row.currency === "KHR" ? "bg-gray-900 text-white" : "bg-white text-gray-500"}`}
                    >៛</button>
                  </div>
                  <input
                    type="number"
                    placeholder="តម្លៃ"
                    step={row.currency === "KHR" ? "1" : "0.01"}
                    min="0"
                    value={row.price || ""}
                    onChange={(e) => setCodes((prev) => prev.map((r, j) => j === i ? { ...r, price: parseFloat(e.target.value) || 0 } : r))}
                    className="flex-1 min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 transition"
                  />
                  {codes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setCodes((prev) => prev.filter((_, j) => j !== i))}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500 text-white transition"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                  {i === codes.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setCodes((prev) => [...prev, { code: "", price: 0, currency: "USD" }])}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-500 text-white transition text-lg font-medium"
                    >
                      +
                    </button>
                  )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">រូបភាព</label>
            <div className="flex flex-wrap gap-3">
              {imageUrls.map((url, i) => (
                <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200 shrink-0">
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

              {/* Camera button */}
              <label className={`w-24 h-24 shrink-0 flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-gray-300 bg-gray-50 text-xs font-medium text-gray-500 cursor-pointer hover:bg-gray-100 transition ${uploading ? "opacity-50 pointer-events-none" : ""}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                កាមេរ៉ា
                <input type="file" accept="image/*" capture="environment" onChange={handleFileChange} disabled={uploading} className="hidden" />
              </label>

              {/* Gallery button */}
              <label className={`w-24 h-24 shrink-0 flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-gray-300 bg-gray-50 text-xs font-medium text-gray-500 cursor-pointer hover:bg-gray-100 transition ${uploading ? "opacity-50 pointer-events-none" : ""}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                រូបភាពដែលមាន
                <input type="file" accept="image/*" multiple onChange={handleFileChange} disabled={uploading} className="hidden" />
              </label>
            </div>
            {uploading && <p className="text-sm text-gray-500 mt-2">កំពុងផ្ទុករូបភាព...</p>}
          </div>

          <button
            type="submit"
            disabled={saving || uploading}
            className="w-full rounded-lg bg-gray-900 text-white py-2 text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
          >
            {saving ? "កំពុងរក្សាទុក..." : isEdit ? "កែប្រែផលិតផល" : "បង្កើតផលិតផល"}
          </button>
          {isSheet && (
            <button
              type="button"
              onClick={onCancel}
              className="w-full rounded-xl border border-gray-200 py-2.5 text-sm text-gray-500 hover:bg-gray-50 transition"
            >
              បោះបង់
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
