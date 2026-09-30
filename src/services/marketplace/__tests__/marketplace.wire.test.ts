import {
  fromWirePair,
  fromWirePairList,
  toPageMeta,
  toWirePair,
} from '../marketplace.wire';

describe('marketplace.wire — Server TechNetwork / MarketDeployment', () => {
  it('istek: tradePairId → techNetworkId (sunucu şeması zorunlu ister)', () => {
    expect(
      toWirePair({
        tradePairId: 'tn1',
        side: 'BUY',
        type: 'LIMIT',
        price: '1.5',
        quantity: 2,
        expiresAt: 'never',
      }),
    ).toEqual({
      techNetworkId: 'tn1',
      side: 'BUY',
      type: 'LIMIT',
      price: '1.5',
      quantity: 2,
      expiresAt: 'never',
    });
  });

  it('yanıt: techNetworkId → tradePairId (ikisi de kalır)', () => {
    expect(fromWirePair({ id: 'o1', techNetworkId: 'tn1' })).toEqual({
      id: 'o1',
      techNetworkId: 'tn1',
      tradePairId: 'tn1',
    });
    expect(fromWirePairList(undefined)).toEqual([]);
  });

  it('sayfalama sunucunun cursor alanından okunur', () => {
    expect(toPageMeta({ cursor: 'c2' })).toEqual({ nextCursor: 'c2', hasNextPage: true });
    expect(toPageMeta({})).toEqual({ nextCursor: null, hasNextPage: false });
    expect(toPageMeta({ meta: { nextCursor: 'm', hasNextPage: true } })).toEqual({
      nextCursor: 'm',
      hasNextPage: true,
    });
  });
});
