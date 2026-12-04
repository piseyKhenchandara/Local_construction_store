import { UNKNOWN_BUY_PRICE, buyPriceOf, toBuyPriceMap } from './price-lookup';

describe('toBuyPriceMap', () => {
  it('indexes prices by product and code', () => {
    const map = toBuyPriceMap([
      { productId: 'p1', code: 'A', buyPrice: 10 },
      { productId: 'p1', code: 'B', buyPrice: 20 },
      { productId: 'p2', code: 'A', buyPrice: 30 },
    ]);

    expect(map.size).toBe(3);
    expect(buyPriceOf(map, 'p1', 'A')).toBe(10);
    expect(buyPriceOf(map, 'p1', 'B')).toBe(20);
    expect(buyPriceOf(map, 'p2', 'A')).toBe(30);
  });

  it('returns the unknown price for a missing combination', () => {
    const map = toBuyPriceMap([{ productId: 'p1', code: 'A', buyPrice: 10 }]);
    expect(buyPriceOf(map, 'p1', 'ZZ')).toBe(UNKNOWN_BUY_PRICE);
    expect(buyPriceOf(map, 'other', 'A')).toBe(UNKNOWN_BUY_PRICE);
  });

  it('returns the unknown price for an empty result', () => {
    expect(buyPriceOf(toBuyPriceMap([]), 'p1', 'A')).toBe(UNKNOWN_BUY_PRICE);
  });

  it('keeps a legitimate zero buy price', () => {
    const map = toBuyPriceMap([{ productId: 'p1', code: 'A', buyPrice: 0 }]);
    expect(buyPriceOf(map, 'p1', 'A')).toBe(0);
  });
});
