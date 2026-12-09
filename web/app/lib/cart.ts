// Represents one product variant stored in the shopping cart.
export type CartItem = {
  productId: string;
  productName: string;
  productImage: string;
  code: string;
  price: number;
  currency?: "USD" | "KHR";
  qty: number;
};

// Represents one previously created order in browser history.
export type HistoryEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  items: CartItem[];
  total: number;
  createdAt: string; // ISO timestamp
};

const CART_KEY = "cart";
const HISTORY_KEY = "order-history";

/** Reads and validates cart items from browser storage. */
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

/** Saves cart items to browser storage. */
export function saveCart(items: CartItem[]): void {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

/** Reads and validates order history from browser storage. */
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

/** Saves order history to browser storage. */
export function saveHistory(entries: HistoryEntry[]): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
}
