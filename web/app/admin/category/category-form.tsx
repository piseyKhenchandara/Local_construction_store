"use client";

import { useState } from "react";
import Image from "next/image";
import { uploadImage, authHeaders } from "../../lib/api";
import type { Category } from "../../lib/types";

const API = process.env.NEXT_PUBLIC_API_URL;

type Props = {
  category?: Category;
  onSuccess: () => void;
  onCancel: () => void;
};

export default function CategoryForm({ category, onSuccess, onCancel }: Props) {
  const isEdit = !!category;
  const [name, setName] = useState(category?.name ?? "");
  const [imageUrl, setImageUrl] = useState(category?.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setImageUrl(url);
    } catch {
      setError("បរាជ័យក្នុងការផ្ទុករូបភាព");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!imageUrl) { setError("សូមជ្រើសរូបភាព"); return; }
    setError("");
    setSaving(true);
    try {
      const url = isEdit ? `${API}/category/${category.id}` : `${API}/category`;
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify({ name: name.trim(), image: imageUrl }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.message ? String(data.message) : "មានបញ្ហាកើតឡើង");
        return;
      }
      onSuccess();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-sm text-red-500">{error}</p>}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">រូបភាព</label>
        <div className="flex flex-wrap gap-3">
          {imageUrl && (
            <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200 shrink-0">
              <Image src={imageUrl} alt="" fill className="object-cover" sizes="96px" />
              <button
                type="button"
                onClick={() => setImageUrl("")}
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-xs flex items-center justify-center"
              >
                x
              </button>
            </div>
          )}

          {!imageUrl && (
            <>
              <label className={`w-24 h-24 shrink-0 flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-gray-300 bg-gray-50 text-xs font-medium text-gray-500 cursor-pointer hover:bg-gray-100 transition ${uploading ? "opacity-50 pointer-events-none" : ""}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                កាមេរ៉ា
                <input type="file" accept="image/*" capture="environment" onChange={handleFile} disabled={uploading} className="hidden" />
              </label>

              <label className={`w-24 h-24 shrink-0 flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-gray-300 bg-gray-50 text-xs font-medium text-gray-500 cursor-pointer hover:bg-gray-100 transition ${uploading ? "opacity-50 pointer-events-none" : ""}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                រូបភាពដែលមាន
                <input type="file" accept="image/*" onChange={handleFile} disabled={uploading} className="hidden" />
              </label>
            </>
          )}
        </div>
        {uploading && <p className="text-sm text-gray-500 mt-2">កំពុងផ្ទុករូបភាព...</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">ឈ្មោះប្រភេទ</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition"
        />
      </div>

      <button
        type="submit"
        disabled={saving || uploading}
        className="w-full rounded-lg bg-gray-900 text-white py-2 text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
      >
        {saving ? "កំពុងរក្សាទុក..." : isEdit ? "កែប្រែប្រភេទ" : "បង្កើតប្រភេទ"}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="w-full rounded-xl border border-gray-200 py-2.5 text-sm text-gray-500 hover:bg-gray-50 transition"
      >
        បោះបង់
      </button>
    </form>
  );
}
