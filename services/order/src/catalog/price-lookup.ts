// Helpers that map catalog cost prices to order lines by product and code.
import type { ProductCodePrice } from './catalog.client';

export const UNKNOWN_BUY_PRICE = 0;

/**
 * Indexes catalog prices by `productId:code` so a line item lookup is O(1).
 * Missing references fall back to the unknown price instead of failing the
 * whole order, mirroring the behaviour the monolith had.
 */
export function toBuyPriceMap(prices: ProductCodePrice[]): Map<string, number> {
  return new Map(prices.map((price) => [`${price.productId}:${price.code}`, price.buyPrice]));
}

export function buyPriceOf(map: Map<string, number>, productId: string, code: string): number {
  return map.get(`${productId}:${code}`) ?? UNKNOWN_BUY_PRICE;
}
