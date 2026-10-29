"use client";

import type { Product } from "../../lib/types";

type Props = {
  product: Product;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function DeleteModal({ product, onCancel, onConfirm }: Props) {
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
        <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl animate-slide-up">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 mx-auto">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7 text-red-500">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14H6L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4h6v2" />
            </svg>
          </div>
          <h3 className="text-center text-lg font-bold text-gray-900 mb-1">លុបផលិតផល</h3>
          <p className="text-center text-sm text-gray-500 mb-6">
            តើអ្នកប្រាកដចង់លុប <span className="font-semibold text-gray-800">"{product.name}"</span> មែនទេ?
          </p>
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 rounded-2xl border border-gray-200 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
            >
              បោះបង់
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 rounded-2xl bg-red-500 py-3 text-sm font-medium text-white hover:bg-red-600 transition"
            >
              លុបចោល
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
