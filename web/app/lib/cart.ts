export type CartItem = {
  productId: string;
  productName: string;
  productImage: string;
  code: string;
  price: number;
  currency?: "USD" | "KHR";
  qty: number;
};

export type HistoryEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  items: CartItem[];
  total: number;
  createdAt: string; // ISO timestamp
};

const CART_KEY = "cart";
const HISTORY_KEY = "order-history";

export function getCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as CartItem[];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function getHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as HistoryEntry[];
  } catch {
    return [];
  }
}

export function saveHistory(entries: HistoryEntry[]): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
}
