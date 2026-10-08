/**
 * A-18 · veri katmanı — çözümleyiciler (okunamadı ≠ sıfır), 22 başarım,
 * ilk-geçiş tabanı, THE TALLY çekirdeği.
 */
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import {
  gunlukDurumCoz,
  gunlukBaglamaGerekli,
  gunlukToplanabilir,
  gunlukGorevCoz,
  gunlukTahsilCoz,
  kampanyalarCoz,
  seriIlerlemesiCoz,
  sezonAcikMiCoz,
  tallyCekimCoz,
  tallyDefteriCoz,
} from '../tipler';
import { basarimlariHesapla, esigeYakin, yeniAcilanlar, KADEME } from '../basarimlar';
import { TallyHatti, cekilenler, tutarliMi } from '../tally';

const ILERLEME = {
  currentStreak: 3,
  longestStreak: 31,
  totalExecutions: 120,
  signalLevel: 4,
  signalXp: 900,
  paidTier: 0,
  lastActiveDate: '2026-10-01T09:00:00.000Z',
};
const MOD = { id: 'FIRE_ONLY', title: 'Fire Only', description: 'd', bonusMultiplier: 0.5, targetScore: 12 };

describe('seriIlerlemesiCoz', () => {
  it('zorunlu alan eksikse yanıtın TAMAMI okunamadı (sıfır uydurulmaz)', () => {
    const { longestStreak, ...eksik } = ILERLEME;
    expect(longestStreak).toBe(31);
    expect(seriIlerlemesiCoz(eksik)).toBeUndefined();
    expect(seriIlerlemesiCoz({ ...ILERLEME, currentStreak: '3' })).toBeUndefined();
    expect(seriIlerlemesiCoz(null)).toBeUndefined();
  });
  it('isteğe bağlı alanlar: yoksa yok, tipi yanlışsa iOS gibi düşer', () => {
    expect(seriIlerlemesiCoz(ILERLEME)?.dailyRewardEligible).toBeUndefined();
    expect(seriIlerlemesiCoz({ ...ILERLEME, dailyRewardEligible: 'yes' })).toBeUndefined();
    const p = seriIlerlemesiCoz({
      ...ILERLEME,
      lastActiveDate: null,
      bestPeakAps: 29.5,
      streakBroken: true,
      brokenFrom: 12,
      brokenAt: '2026-09-29T00:00:00.000Z',
      sealedMilestoneCount: 1,
      pendingCeremony: [{ day: 7, code: 'W', markAsset: 'StreakBadgeT6', titleEn: 'Week', titleTr: 'Hafta', retro: false }],
    });
    expect(p?.lastActiveDate).toBeNull();
    expect(p?.bestPeakAps).toBe(29.5);
    expect(p?.pendingCeremony?.[0].markAsset).toBe('StreakBadgeT6');
    expect(seriIlerlemesiCoz({ ...ILERLEME, pendingCeremony: [{ day: 7 }] })).toBeUndefined();
  });
});

describe('daily-challenge çözümleyicileri', () => {
  const GOREV = { date: '2026-10-01', modifier: MOD, resetsAt: '2026-10-02T00:00:00.000Z', serverTime: '2026-10-01T10:00:00.000Z' };
  it('bozuk teklif YALNIZ teklifi düşürür (ekran boş kalmaz)', () => {
    const g = gunlukGorevCoz({ ...GOREV, marketOffer: { coin: 'BTC', side: 'ATTACK', sizeP1x: 'çok', leverage: 5 } });
    expect(g?.modifier.title).toBe('Fire Only');
    expect(g?.marketOffer).toBeUndefined();
    const t2 = gunlukGorevCoz({ ...GOREV, marketOffer: { coin: 'ETH', side: 'REINFORCE', direction: 'SHORT', sizeP1x: 100, leverage: 3 } });
    expect(t2?.marketOffer).toEqual({ coin: 'ETH', side: 'REINFORCE', direction: 'SHORT', sizeP1x: 100, leverage: 3 });
  });
  it('bozuk ray YALNIZ rayı düşürür; sağlam ray gelir', () => {
    expect(gunlukGorevCoz({ ...GOREV, upcoming: [{ date: '2026-10-02' }] })?.upcoming).toBeUndefined();
    expect(gunlukGorevCoz({ ...GOREV, upcoming: [{ date: '2026-10-02', modifier: MOD }] })?.upcoming).toHaveLength(1);
  });
  it('modifier bozuksa görev okunamadı', () => {
    expect(gunlukGorevCoz({ ...GOREV, modifier: { ...MOD, targetScore: 'x' } })).toBeUndefined();
  });
  it('durum ve tahsil', () => {
    expect(gunlukDurumCoz({ date: '2026-10-01', modifier: MOD, currentChain: 0, targetChain: 12, hasMet: false, claimed: false, rewardP1x: 50 })?.targetChain).toBe(12);
    expect(gunlukDurumCoz({ date: '2026-10-01', modifier: MOD, currentChain: 0 })).toBeUndefined();
    expect(gunlukTahsilCoz({ success: true, alreadyClaimed: false, rewardP1x: 50, newP1xBalance: '1050' })?.newP1xBalance).toBe('1050');
    expect(gunlukTahsilCoz({ success: false, alreadyClaimed: false, rewardP1x: 0, reason: 'threshold not met' })?.reason).toBe('threshold not met');
  });
  // KARAR 53 (d) · iOS `DailyChallengeStatus` (eee94bd6): `rewardEligible: Bool?` — nil = eski sunucu = açık.
  it('durum: rewardEligible okunur; tipi yanlışsa yanıt düşer; toplanabilir / bağlama gerekli iOS formülü', () => {
    const D = { date: '2026-10-01', modifier: MOD, currentChain: 12, targetChain: 12, hasMet: true, claimed: false, rewardP1x: 50 };
    const yok = gunlukDurumCoz(D)!;
    const kapali = gunlukDurumCoz({ ...D, rewardEligible: false })!;
    const acik = gunlukDurumCoz({ ...D, rewardEligible: true })!;
    expect(yok.rewardEligible).toBeUndefined();
    expect(kapali.rewardEligible).toBe(false);
    expect(gunlukDurumCoz({ ...D, rewardEligible: 'no' })).toBeUndefined();
    expect([gunlukToplanabilir(yok), gunlukBaglamaGerekli(yok)]).toEqual([true, false]);
    expect([gunlukToplanabilir(acik), gunlukBaglamaGerekli(acik)]).toEqual([true, false]);
    expect([gunlukToplanabilir(kapali), gunlukBaglamaGerekli(kapali)]).toEqual([false, true]);
    expect(gunlukBaglamaGerekli({ ...kapali, claimed: true })).toBe(false);
    expect(gunlukBaglamaGerekli({ ...kapali, hasMet: false })).toBe(false);
  });
});

describe('rewards · season', () => {
  it('Decimal tutar metin kalır; sayı gelirse değer değişmeden metne', () => {
    const l = kampanyalarCoz([
      { id: 'a', name: 'A', type: 'FIRST_N_USERS', isActive: true, totalPotentialRewardUsd: '1500.00', maxParticipants: 500, currentParticipants: 0, durationDays: null, description: null, createdAt: '2026-09-01T00:00:00Z' },
      { id: 'b', name: 'B', type: 'X', isActive: false, totalPotentialRewardUsd: 1500 },
    ]);
    expect(l?.[0].totalPotentialRewardUsd).toBe('1500.00');
    expect(l?.[0].durationDays).toBeUndefined();
    expect(l?.[1].totalPotentialRewardUsd).toBe('1500');
    expect(kampanyalarCoz({ data: [] })).toBeUndefined();
    expect(kampanyalarCoz([{ id: 'a' }])).toBeUndefined();
  });
  it('season: yalnız `available`', () => {
    expect(sezonAcikMiCoz({ available: false, rewardEligible: true })).toBe(false);
    expect(sezonAcikMiCoz({ available: true, season: {} })).toBe(true);
    expect(sezonAcikMiCoz({})).toBeUndefined();
  });
});

describe('THE TALLY', () => {
  const DEFTER = {
    strokes: 70,
    events: [
      { family: 'chain', subject: '1', strokes: 10 },
      { family: 'chain', subject: '10', strokes: 20 },
      { family: 'gild', subject: 'X_MASTER', strokes: 30 },
      { family: 'relic', subject: 'R1', strokes: 10 },
    ],
    drawn: [{ knot: 1, sigilId: 'one-stroke', drawnAt: '2026-09-30T00:00:00Z' }],
    ceiling: 1000,
    knots: [10, 30, 60, 100, 200, 350, 600, 1000],
  };
  it('Server olaylarında `at` YOK — defter yine okunur (iOS bunu düşürüyor)', () => {
    const d = tallyDefteriCoz(DEFTER);
    expect(d?.events).toHaveLength(4);
    expect(d?.events[0].at).toBeUndefined();
  });
  it('tutarlılık: toplam · aile · eşikler · tavan', () => {
    const d = tallyDefteriCoz(DEFTER)!;
    expect(tutarliMi(d)).toBe(true);
    expect(tutarliMi({ ...d, strokes: 71 })).toBe(false);
    expect(tutarliMi({ ...d, events: [...d.events, { family: 'bought', subject: 'x', strokes: 1 }], strokes: 71 })).toBe(false);
    expect(tutarliMi({ ...d, knots: [10, 30, 60, 100, 200, 350, 600, 999] })).toBe(false);
    expect(tutarliMi({ ...d, ceiling: 999 })).toBe(false);
  });
  it('düğüm durumları: çekildi · bekliyor · kilitli', () => {
    const d = tallyDefteriCoz(DEFTER)!;
    const c = cekilenler(d);
    expect(TallyHatti.dugumler.map(x => TallyHatti.durum(x, d.strokes, c))).toEqual([
      'cekildi', 'bekliyor', 'bekliyor', 'kilitli', 'kilitli', 'kilitli', 'kilitli', 'kilitli',
    ]);
    expect(TallyHatti.bekleyenler(d.strokes, c).map(x => x.sira)).toEqual([2, 3]);
    expect(TallyHatti.sonraki(70)?.esik).toBe(100);
    expect(TallyHatti.sonraki(1000)).toBeUndefined();
    expect(TallyHatti.ulasilan(70)).toBe(3);
  });
  it('çekim yanıtı', () => {
    expect(tallyCekimCoz({ drawn: true, replayed: false, knot: 2, sigilId: 'the-gate' })?.knot).toBe(2);
    expect(tallyCekimCoz({ drawn: true })).toBeUndefined();
  });
});

describe('başarımlar — 22 rozet, kaynak alanlar sunucunun', () => {
  const bos = { kalemler: [] };
  it('22 başarım, beş kategori (7·5·4·3·3)', () => {
    const l = basarimlariHesapla(bos);
    expect(l).toHaveLength(22);
    const say = (k: string) => l.filter(b => b.kategori === k).length;
    expect([say('combat'), say('streak'), say('forge'), say('wealth'), say('collector')]).toEqual([7, 5, 4, 3, 3]);
    expect(l.every(b => !b.acik)).toBe(true);
    // Ad/açıklama tablodan gelir (anahtarın kendisi basılmaz).
    expect(l.every(b => !b.baslik.startsWith('ach.') && !b.aciklama.startsWith('ach.'))).toBe(true);
  });
  it('seri rozetleri `longestStreak` okur — kırılınca KİLİTLENMEZ', () => {
    const l = basarimlariHesapla({ ...bos, ilerleme: { longestStreak: 31, longestChainCount: 0 } });
    expect(l.filter(b => b.kategori === 'streak' && b.acik).map(b => b.id)).toEqual(['streak-3', 'streak-7', 'streak-30']);
  });
  it('zincir rozetleri `longestChainCount` okur', () => {
    const l = basarimlariHesapla({ ...bos, ilerleme: { longestStreak: 0, longestChainCount: 120 } });
    expect(l.filter(b => b.kategori === 'combat' && b.acik).map(b => b.id)).toEqual(['combat-first-omegatsu', 'combat-chains-10', 'combat-chains-100']);
  });
  it('APS AŞAĞI yuvarlanır: 29,5 APS 30\'luk rozeti AÇMAZ (GEREK-0864)', () => {
    const l = basarimlariHesapla({ ...bos, ilerleme: { longestStreak: 0, bestPeakAps: 29.5 } });
    const aps30 = l.find(b => b.id === 'combat-aps-30')!;
    expect(aps30.acik).toBe(false);
    expect(aps30.ilerleme).toBe(29);
    expect(esigeYakin(aps30)).toBe(true);
  });
  it('servet · koleksiyon · forge kademeleri', () => {
    const l = basarimlariHesapla({
      p1xBakiye: '1000000.5',
      kalemler: [
        { itemCode: 'GOLD', availableQuantity: 999, level: 0 },
        { itemCode: 'LFA_MASTER', availableQuantity: 1, level: KADEME.paragonMax },
        { itemCode: 'SWORD', availableQuantity: 1, level: KADEME.standardMax },
      ],
    });
    const acik = (id: string) => l.find(b => b.id === id)!.acik;
    expect(acik('wealth-p1x-1m')).toBe(true);
    expect(acik('wealth-p1x-1b')).toBe(false);
    expect(acik('wealth-gold-1k')).toBe(false);
    expect(l.find(b => b.id === 'wealth-gold-1k')!.ilerleme).toBe(999);
    expect(acik('collector-master-1')).toBe(true);
    expect(acik('forge-first')).toBe(true);
    expect(acik('forge-paragon')).toBe(true);
    expect(acik('forge-ancient')).toBe(true);
    expect(acik('forge-primal')).toBe(false);
    expect(l.find(b => b.id === 'collector-100')!.ilerleme).toBe(1001);
  });
  it('okunamadı ≠ 0: kaynak yoksa ilerleme `undefined`, rozet açılmaz, "yakın" sayılmaz', () => {
    const l = basarimlariHesapla({});
    expect(l.every(b => b.ilerleme === undefined && !b.acik && !esigeYakin(b))).toBe(true);
  });
  it('envanter TAM okundu, GOLD satırı yok → gold 0 (gerçek); cüzdan okunmadı → servet `undefined`', () => {
    const l = basarimlariHesapla({ kalemler: [] });
    expect(l.find(b => b.id === 'wealth-gold-1k')!.ilerleme).toBe(0);
    expect(l.find(b => b.id === 'collector-100')!.ilerleme).toBe(0);
    expect(l.find(b => b.id === 'wealth-p1x-1m')!.ilerleme).toBeUndefined();
    expect(l.find(b => b.id === 'streak-3')!.ilerleme).toBeUndefined();
  });
  it('sunucu `bestPeakAps`/`longestChainCount` söylemediyse o rozetler `undefined`', () => {
    const l = basarimlariHesapla({ ...bos, ilerleme: { longestStreak: 4 } });
    expect(l.find(b => b.id === 'streak-3')!.ilerleme).toBe(4);
    expect(l.find(b => b.id === 'combat-aps-30')!.ilerleme).toBeUndefined();
    expect(l.find(b => b.id === 'combat-chains-10')!.ilerleme).toBeUndefined();
    expect(l.find(b => b.id === 'combat-first-omegatsu')!.ilerleme).toBeUndefined();
  });
  it('ilk-geçiş: veri yokken ne mühür ne tören; ilk hesap SESSİZ taban; sonra yalnız yeni', () => {
    const l = basarimlariHesapla({ ...bos, ilerleme: { longestStreak: 8 } });
    expect(yeniAcilanlar(l, false, false, new Set())).toEqual({ muhurle: [], toren: [], tabanKur: false });
    const ilk = yeniAcilanlar(l, true, false, new Set());
    expect(ilk.toren).toEqual([]);
    expect(ilk.tabanKur).toBe(true);
    expect(ilk.muhurle).toEqual(['streak-3', 'streak-7']);
    const sonra = basarimlariHesapla({ ...bos, ilerleme: { longestStreak: 30 } });
    const ikinci = yeniAcilanlar(sonra, true, true, new Set(ilk.muhurle));
    expect(ikinci.toren.map(b => b.id)).toEqual(['streak-30']);
  });
});
