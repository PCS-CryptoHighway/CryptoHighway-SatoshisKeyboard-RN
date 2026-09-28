import {
  fromMemoryCore,
  fromMemoryCoreSettings,
  toWireStrategyMode,
} from '../wallet.wire';

describe('wallet.wire — Server memory core → IWallet', () => {
  // Server memoryCore.service.ts getMemoryCoreByUserId dönüşünün biçimi
  const raw = {
    id: 'mc1',
    userId: 'u1',
    mode: 'CROSS',
    distributionType: 'MANUAL',
    strategyMode: 'MISSION_FOLLOW',
    p1xBalance: '3120',
    p1xReserved: '40',
    marketAvailableP1x: null,
    poolBalances: [
      { id: 'p1', memoryCoreId: 'mc1', pool: 'MAIN', p1xBalance: '3000', p1xReserved: '0' },
      { id: 'p2', memoryCoreId: 'mc1', pool: 'MARKET', p1xBalance: '120', p1xReserved: '40' },
    ],
    distributions: [{ id: 'd1', memoryCoreId: 'mc1', pool: 'MAIN', percentage: 100 }],
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-02T00:00:00.000Z',
  };

  it('bakiye ve havuz adlarını çevirir', () => {
    const w = fromMemoryCore(raw);
    expect(w.usdBalance).toBe('3120');
    expect(w.usdReserved).toBe('40');
    expect(w.strategyMode).toBe('SIGNAL_FOLLOW');
    expect(w.poolBalances.map(p => [p.pool, p.walletId, p.usdBalance, p.usdReserved])).toEqual([
      ['MAIN', 'mc1', '3000', '0'],
      ['MARKET', 'mc1', '120', '40'],
    ]);
    expect(w.distributions[0].walletId).toBe('mc1');
  });

  it('marketAvailable: null "bilinmiyor" olarak kalır, 0\'a dönmez', () => {
    expect(fromMemoryCore(raw).marketAvailableUsd).toBeNull();
    expect(fromMemoryCore({ ...raw, marketAvailableP1x: '12' }).marketAvailableUsd).toBe('12');
  });

  it('solana alanları uydurulmaz', () => {
    const w = fromMemoryCore(raw);
    expect(w.solanaPublicKey).toBeUndefined();
    expect(w.solanaLinkStatus).toBeUndefined();
  });

  it('ayar yanıtı bakiye taşımaz (önceki bakiye ezilmez)', () => {
    const s = fromMemoryCoreSettings({ ...raw, poolBalances: undefined, strategyMode: 'BARBELL' });
    expect(s).toEqual({
      id: 'mc1',
      userId: 'u1',
      mode: 'CROSS',
      distributionType: 'MANUAL',
      strategyMode: 'BARBELL',
      updatedAt: '2026-09-02T00:00:00.000Z',
    });
  });

  it('strateji modu tele doğru adla gider', () => {
    expect(toWireStrategyMode('SIGNAL_FOLLOW')).toBe('MISSION_FOLLOW');
    expect(toWireStrategyMode('BARBELL')).toBe('BARBELL');
  });
});
