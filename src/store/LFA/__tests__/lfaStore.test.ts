/**
 * LFAStore — iOS `LFAStore.swift` aynası (KARAR 73). Para formülü yok; combo,
 * ödül ve faz sunucudan. Zaman sahte: pencereler ve stale-guard ölçülür.
 */
import {
  BAYAT_KORUMA_MS,
  OLCUM_PENCERESI_MS,
  OVERLAY_YEDEK_MS,
  PENCERE_MS,
  comboMetni,
  selectCombo,
  selectComboPhase,
  useLFAStore,
} from '../LFAStore';
import type { LFAEylem, LFAStateUpdate } from '../lfaSoket';

const durum = (ek: Partial<LFAStateUpdate> = {}): LFAStateUpdate => ({
  rawCombo: '0',
  displayCombo: '0',
  rawScore: '0',
  displayScore: '0',
  isOmegatsuActive: false,
  isOmegatsuTriggered: false,
  p1xEarned: '0',
  fireStacks: 0,
  ...ek,
});

let giden: LFAEylem[] = [];

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date('2026-10-08T12:00:00Z'));
  giden = [];
  useLFAStore.getState().resetGame();
  useLFAStore.getState().bagla(a => giden.push(a));
});

afterEach(() => {
  useLFAStore.getState().bagla(null);
  jest.useRealTimers();
});

describe('gönderi', () => {
  it('dokunuş → Normal, iyimser +1, Ultimate penceresi 1,9 sn', () => {
    useLFAStore.getState().sendNormal();
    expect(giden).toEqual(['Normal']);
    expect(selectCombo(useLFAStore.getState())).toBe(1);
    expect(useLFAStore.getState().canUltimate).toBe(true);
    jest.advanceTimersByTime(PENCERE_MS - 1);
    expect(useLFAStore.getState().canUltimate).toBe(true);
    jest.advanceTimersByTime(1);
    expect(useLFAStore.getState().canUltimate).toBe(false);
  });

  it('⚡ pencere dışında gönderilmez; içinde Ultimate gider ve Omegatsu penceresi açılır', () => {
    useLFAStore.getState().sendUltimate();
    expect(giden).toEqual([]);
    useLFAStore.getState().sendNormal();
    useLFAStore.getState().sendUltimate();
    expect(giden).toEqual(['Normal', 'Ultimate']);
    expect(useLFAStore.getState().canUltimate).toBe(false);
    expect(useLFAStore.getState().canOmegatsu).toBe(true);
  });

  it('🌙 yalnız Ultimate sonrası; overlay açılır, sunucu susarsa 4 sn sonra kapanır', () => {
    useLFAStore.getState().sendOmegatsu();
    expect(giden).toEqual([]);
    useLFAStore.getState().sendNormal();
    useLFAStore.getState().sendUltimate();
    useLFAStore.getState().sendOmegatsu();
    expect(giden).toEqual(['Normal', 'Ultimate', 'Omegatsu']);
    expect(useLFAStore.getState().isOverlayVisible).toBe(true);
    jest.advanceTimersByTime(OVERLAY_YEDEK_MS);
    expect(useLFAStore.getState().isOverlayVisible).toBe(false);
  });

  it('faz içi dokunuş Normal (+10), Onegetsu (+100), kaydırma Dash (+30); Onegetsu fazda yollanmaz', () => {
    useLFAStore.getState().recordOmegatsuTap();
    useLFAStore.getState().recordOmegatsuTap(true);
    useLFAStore.getState().recordOmegatsuSwipe();
    expect(giden).toEqual(['Normal', 'Onegetsu', 'Dash']);
    expect(selectCombo(useLFAStore.getState())).toBe(140);
    useLFAStore.getState().applyStateUpdate(durum({ rawCombo: '140', isOmegatsuActive: true }));
    useLFAStore.getState().sendOnegetsu();
    expect(giden).toHaveLength(3);
  });

  it('ara Normal/Dash canOmegatsu penceresini ÖLDÜRMEZ', () => {
    useLFAStore.getState().sendNormal();
    useLFAStore.getState().sendUltimate();
    useLFAStore.getState().sendDash();
    expect(useLFAStore.getState().canOmegatsu).toBe(true);
  });
});

describe('sunucu durumu yereli ezer', () => {
  it('eşit/yüksek combo kabul; sıfır gerçek reset; faz ve fire stack aynen', () => {
    useLFAStore.getState().sendNormal();
    useLFAStore.getState().applyStateUpdate(durum({ rawCombo: '7', fireStacks: 3, isOmegatsuActive: true, rawScore: '12', displayScore: '12' }));
    const s = useLFAStore.getState();
    expect(selectCombo(s)).toBe(7);
    expect(s.fireStacks).toBe(3);
    expect(s.isOmegatsuActive).toBe(true);
    expect(s.rawScore).toBe('12');
    useLFAStore.getState().applyStateUpdate(durum({ rawCombo: '0' }));
    expect(selectCombo(useLFAStore.getState())).toBe(0);
    expect(selectComboPhase(useLFAStore.getState())).toBe('idle');
  });

  it('stale-guard: son dokunuştan 2 sn içinde gelen DÜŞÜK (>0) combo atlanır, sonra kabul edilir', () => {
    useLFAStore.getState().applyStateUpdate(durum({ rawCombo: '40' }));
    useLFAStore.getState().sendNormal(); // yerel 41
    useLFAStore.getState().applyStateUpdate(durum({ rawCombo: '30' }));
    expect(selectCombo(useLFAStore.getState())).toBe(41);
    jest.advanceTimersByTime(BAYAT_KORUMA_MS);
    useLFAStore.getState().applyStateUpdate(durum({ rawCombo: '30' }));
    expect(selectCombo(useLFAStore.getState())).toBe(30);
  });

  it('Ultimate sonrası düşüş HEMEN kabul (forceAcceptNextServer); red de aynı', () => {
    useLFAStore.getState().applyStateUpdate(durum({ rawCombo: '500' }));
    useLFAStore.getState().sendNormal();
    useLFAStore.getState().sendUltimate();
    useLFAStore.getState().applyStateUpdate(durum({ rawCombo: '2', p1xEarned: '501' }));
    expect(selectCombo(useLFAStore.getState())).toBe(2);
    useLFAStore.getState().sendOnegetsu(); // iyimser +10 → 12
    useLFAStore.getState().applyRejection({ reason: 'INSUFFICIENT_P1X_FOR_ONEGETSU' });
    useLFAStore.getState().applyStateUpdate(durum({ rawCombo: '2' }));
    expect(selectCombo(useLFAStore.getState())).toBe(2);
    expect(useLFAStore.getState().lastRejection?.reason).toBe('INSUFFICIENT_P1X_FOR_ONEGETSU');
  });

  it('ödül yalnız sunucunun p1xEarned\'i: "0" dokunmaz, sayı kenar tetikler; istemcide formül yok', () => {
    useLFAStore.getState().applyStateUpdate(durum({ rawCombo: '9', p1xEarned: '0' }));
    expect(useLFAStore.getState().lastP1xEarned).toBe('0');
    expect(useLFAStore.getState().ultimateSayisi).toBe(0);
    useLFAStore.getState().applyStateUpdate(durum({ rawCombo: '2', p1xEarned: '1234' }));
    expect(useLFAStore.getState().lastP1xEarned).toBe('1234');
    expect(useLFAStore.getState().ultimateSayisi).toBe(1);
    const s = useLFAStore.getState() as unknown as Record<string, unknown>;
    expect('claim' in s).toBe(false);
    expect('calculateOverloadValue' in s).toBe(false);
  });

  it('Omegatsu sonucu overlay\'i kapatır, en iyi skor sunucu sayısıyla büyür', () => {
    useLFAStore.getState().sendNormal();
    useLFAStore.getState().sendUltimate();
    useLFAStore.getState().sendOmegatsu();
    const sonuc = {
      score: '77', displayScore: '77', peakAPS: '6.5', dropTier: 'Basic', drop: null,
      dailyP1xReward: '0', isFirstChainOfDay: false, ranked: true,
    };
    useLFAStore.getState().applyOmegatsuResult(sonuc);
    expect(useLFAStore.getState().isOverlayVisible).toBe(false);
    expect(useLFAStore.getState().bestScore).toBe('77');
    useLFAStore.getState().applyOmegatsuResult({ ...sonuc, score: '20' });
    expect(useLFAStore.getState().bestScore).toBe('77');
    useLFAStore.getState().clearOmegatsuResult();
    expect(useLFAStore.getState().omegatsuResult).toBeNull();
  });

  it('CPS/CPC ölçümdür: 10 sn pencerede sunucu artışı / sn ve / dokunuş', () => {
    useLFAStore.getState().applyStateUpdate(durum({ rawCombo: '0' }));
    for (let i = 0; i < 5; i++) useLFAStore.getState().sendNormal();
    jest.advanceTimersByTime(OLCUM_PENCERESI_MS);
    useLFAStore.getState().applyStateUpdate(durum({ rawCombo: '20' }));
    expect(useLFAStore.getState().cps).toBe(2);
    expect(useLFAStore.getState().cpc).toBe(4);
    expect(useLFAStore.getState().clickCount).toBe(5);
  });
});

describe('gösterim', () => {
  it('comboMetni aşağı yuvarlar (iOS K1); bozuk/negatif rawCombo 0', () => {
    expect(comboMetni(999)).toBe('999');
    expect(comboMetni(12_999)).toBe('12.9K');
    expect(comboMetni(1_250_000)).toBe('1.2M');
    expect(comboMetni(3_000_000_000)).toBe('3.0B');
    expect(selectCombo({ rawCombo: 'abc' })).toBe(0);
    expect(selectCombo({ rawCombo: '-4' })).toBe(0);
    expect(selectComboPhase({ rawCombo: '1' })).toBe('firstTap');
    expect(selectComboPhase({ rawCombo: '2' })).toBe('again');
  });
});
