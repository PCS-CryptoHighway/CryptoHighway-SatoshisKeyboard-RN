import {
  fromWire,
  fromWireList,
  toCloseAllSide,
  toCreateOrderBody,
  toTpSlBody,
} from '../market.wire';

describe('market.wire — Server /processing-queue · /active-intel sözleşmesi', () => {
  it('emir gövdesi sunucunun .strict() şemasına uyar', () => {
    const body = toCreateOrderBody({
      symbol: 'btc',
      side: 'LONG',
      type: 'MARKET',
      mode: 'MARKET',
      marginUsd: '25',
      leverage: 50,
      price: '99999',
    } as any);
    // Server deployment.schema.ts createOrderRequestSchema.body anahtarları
    expect(Object.keys(body).sort()).toEqual(
      ['baseEnergy', 'mode', 'side', 'symbol', 'type'].sort(),
    );
    expect(body).toEqual({
      symbol: 'BTCUSDT',
      side: 'REINFORCE',
      type: 'MARKET',
      mode: 'MARKET',
      baseEnergy: '25',
    });
  });

  it('LIMIT emrinde fiyat gider, SHORT = ATTACK', () => {
    expect(
      toCreateOrderBody({
        symbol: 'ETHUSDT',
        side: 'SHORT',
        type: 'LIMIT',
        mode: 'MARKET',
        marginUsd: '10',
        price: '2500.5',
      }),
    ).toEqual({
      symbol: 'ETHUSDT',
      side: 'ATTACK',
      type: 'LIMIT',
      mode: 'MARKET',
      baseEnergy: '10',
      price: '2500.5',
    });
  });

  it('yanıtta side = direction (sunucunun donuk kelimesi değil)', () => {
    // Server sanitize-side.ts: REINFORCE → side "SHORT" (donuk), direction "LONG"
    expect(fromWire({ id: 'a', side: 'SHORT', direction: 'LONG' })).toEqual({
      id: 'a',
      side: 'LONG',
      direction: 'LONG',
    });
    // direction yoksa donuk kelime ters çevrilir
    expect(fromWire({ id: 'b', side: 'LONG' }).side).toBe('SHORT');
    // iki kez çevirmek sonucu değiştirmez
    const once = fromWire({ id: 'c', side: 'LONG', direction: 'SHORT' });
    expect(fromWire(once)).toEqual(once);
    expect(fromWireList(undefined)).toEqual([]);
  });

  it('TP/SL gövdesi tam değiştirme: iki alan da her zaman yazılır', () => {
    expect(toTpSlBody({ takeProfitPrice: ' 101.5 ', stopLossPrice: '' })).toEqual({
      takeProfitPrice: '101.5',
      stopLossPrice: null,
    });
    expect(toTpSlBody({})).toEqual({ takeProfitPrice: null, stopLossPrice: null });
  });

  it('close-all yönü ham enumla gider', () => {
    expect(toCloseAllSide('LONG')).toBe('REINFORCE');
    expect(toCloseAllSide('SHORT')).toBe('ATTACK');
    expect(toCloseAllSide(undefined)).toBeUndefined();
  });
});
