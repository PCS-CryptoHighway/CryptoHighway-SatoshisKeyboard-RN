/**
 * Uyanış akışı (A-8) — durum makinesi + vuruş zamanlaması.
 *
 * Kabul: iOS `onboarding-beats` zamanlaması ±1 kare (16,7 ms). Saat sahte
 * (`tools/jest/sahteSaat`): her geçişin ANI kaydedilir ve nominal anla
 * karşılaştırılır. Servis sahte ama SUNUCU sözleşmesinin biçiminde; sayı
 * istemcide üretilmez — testte de sunucunun döndürdüğü yazılır.
 */
import { UyanisAkisi, type AkisBagimliliklari, type AkisServisi } from '../../src/sk/uyanis/akis';
import { KARE_MS, ZAMANLAR, teklifeKalanMs, type SkVurus } from '../../src/sk/uyanis/cekirdek/vuruslar';
import type { BeslemeDurumu } from '../../src/sk/uyanis/cekirdek/kurallar';
import type { StrikeAcilisi, StrikeSonucu } from '../../src/sk/uyanis/servis/tipler';
import { sahteSaat, type SahteSaat } from '../../tools/jest/sahteSaat';
import en from '../../src/sk/uyanis/dil/en.json';

const ACILIS: StrikeAcilisi = {
  strikeId: 's1', side: 'long', openedAt: '2026-10-01T10:00:00.000Z', endsAt: '2026-10-01T10:00:15.000Z',
  entryPrice: 64000, markAtOpen: 64000, margin: 100, leverage: 5, size: 500, openFee: 0.5, feeBps: 10,
};
const SONUC = (p: Partial<StrikeSonucu> = {}): StrikeSonucu => ({
  strikeId: 's1', status: 'SETTLED', side: 'long', entryPrice: 64000, exitPrice: 64010, pnlNet: 0.07, pnlPct: 0.07,
  won: true, gold: 25, gross: 0.08, costs: { open: 0.5, impact: 0, slippage: 0, borrow: 0, close: 0.5, total: 1 },
  movePct: 0.016, breakEvenMovePct: 0.02,
  field: { strikers: 0, windowHours: 24, percentile: null, rankAfter: 1, rankAtZero: 1, top: [], playersLive: null },
  ...p,
});

type Kurulum = {
  saat: SahteSaat;
  akis: UyanisAkisi;
  anlar: Array<{ v: SkVurus; an: number }>;
  servis: jest.Mocked<AkisServisi>;
  sesler: string[];
  bitis: jest.Mock;
  tamamla: jest.Mock;
  vurusYaz: jest.Mock;
};

const kur = (o: { baslangic?: SkVurus; besleme?: BeslemeDurumu; servis?: Partial<AkisServisi>; yanitliydi?: boolean } = {}): Kurulum => {
  const saat = sahteSaat(1_000_000);
  const sesler: string[] = [];
  const servis: jest.Mocked<AkisServisi> = {
    yukle: jest.fn(),
    strikeAcik: jest.fn(() => true),
    strikeAc: jest.fn(async () => ({ veri: ACILIS })),
    strikeDurumu: jest.fn(async () => ({ veri: { tur: 'bitti' as const, sonuc: SONUC() } })),
    strikeKapat: jest.fn(async () => ({ veri: SONUC() })),
    cuzdanBagliMi: jest.fn(() => false),
    cuzdanErtele: jest.fn(),
    cuzdanBagla: jest.fn(async () => ({})),
    arcadeAcik: jest.fn(() => false),
    arcadeTur: jest.fn(async () => ({ hata: { status: 404 } })),
    arcadeGir: jest.fn(async () => ({ hata: { status: 404 } })),
    arcadeDurum: jest.fn(async () => ({ hata: { status: 404 } })),
    goldYukle: jest.fn(),
    ...(o.servis as object),
  } as unknown as jest.Mocked<AkisServisi>;
  const tamamla = jest.fn(() => 'skFunTerminal' as const);
  const vurusYaz = jest.fn();
  const b: AkisBagimliliklari = {
    saat,
    uyku: saat.uyku,
    servis,
    besleme: () => o.besleme ?? 'canli',
    metin: k => (en as Record<string, string>)[k] ?? k,
    ses: t => sesler.push(t),
    yay: () => {},
    vurusYaz,
    tamamla,
  };
  const bitis = jest.fn();
  const akis = new UyanisAkisi(b, o.yanitliydi ?? false, bitis, o.baslangic ?? 'intro');
  const anlar: Kurulum['anlar'] = [];
  let son = akis.durum.vurus;
  akis.abone(() => {
    if (akis.durum.vurus !== son) {
      son = akis.durum.vurus;
      anlar.push({ v: son, an: saat.simdi() });
    }
  });
  return { saat, akis, anlar, servis, sesler, bitis, tamamla, vurusYaz };
};

/** `v` vuruşuna girilen an, başlangıca göre (ms). */
const an = (k: Kurulum, v: SkVurus, bas: number) => {
  const x = k.anlar.find(a => a.v === v);
  if (!x) throw new Error(`${v} hiç gelmedi: ${k.anlar.map(a => a.v).join(' → ')}`);
  return x.an - bas;
};
const birKare = (olculen: number, nominal: number) => expect(Math.abs(olculen - nominal)).toBeLessThanOrEqual(KARE_MS);
const harf = (anahtar: string) => Array.from((en as Record<string, string>)[anahtar]).length;

describe('akış — intro · uyanış', () => {
  it('disclaimer kabul edilmeden saat başlamaz; tuş da vuruş yazmaz', () => {
    const k = kur();
    k.akis.tusaBasildi('KeyA');
    k.saat.ilerle(10_000);
    expect(k.akis.durum.vurus).toBe('intro');
    expect(k.sesler).toEqual(['click', 'thock']); // her basış tıklar (prototip)
  });

  it('intro → prompt T_PROMPT (4000 ms) ±1 kare; klavye T_LINE1_END (2500) görünür', () => {
    const k = kur();
    const bas = k.saat.simdi();
    k.akis.saatiBaslat();
    expect(k.servis.yukle).toHaveBeenCalledTimes(1);
    k.saat.ilerle(2499);
    expect(k.akis.durum.klavyeGorunur).toBe(false);
    k.saat.ilerle(1);
    expect(k.akis.durum.klavyeGorunur).toBe(true);
    k.saat.ilerle(5000);
    birKare(an(k, 'prompt', bas), ZAMANLAR.istemMs);
  });

  it('tuş → waking anında; waking → awake WAKE_MS ±1 kare; awake → strike-offer AI süresi ±1 kare', () => {
    for (const besleme of ['canli', 'cevrimdisi', 'baglaniyor'] as const) {
      const k = kur({ besleme });
      k.akis.saatiBaslat();
      k.saat.ilerle(4200);
      const bas = k.saat.simdi();
      k.akis.tusaBasildi('KeyG', { x: 10, y: 10 });
      expect(k.akis.durum.vurus).toBe('waking');
      expect(k.akis.durum.koken).toBe('KeyG');
      expect(k.akis.durum.uyanmaBaslangic).toBe(bas);
      k.saat.ilerle(20_000);
      birKare(an(k, 'awake', bas), ZAMANLAR.uyanmaMs);
      // AI cümlesi beslemeye göre seçilir; teklif süresi O cümlenin harf sayısından.
      const anahtar = besleme === 'canli' ? 'uyanis.ai' : besleme === 'cevrimdisi' ? 'uyanis.ai.cevrimdisi' : 'uyanis.ai.baglaniyor';
      expect(k.akis.durum.aiCumleAnahtari).toBe(anahtar);
      birKare(an(k, 'strike-offer', bas), ZAMANLAR.uyanmaMs + teklifeKalanMs(harf(anahtar)));
    }
  });

  it('intro sırasında tuş: zamanlayıcı bayat iş yazmaz (advanceIf)', () => {
    const k = kur();
    k.akis.saatiBaslat();
    k.saat.ilerle(1000);
    k.akis.tusaBasildi('Space');
    k.saat.ilerle(3500); // intro → prompt zamanlayıcısı düştü
    expect(k.anlar.map(a => a.v)).not.toContain('prompt');
  });

  it('AI satırı konuşurken her üçüncü harfte tık', () => {
    const k = kur();
    k.akis.saatiBaslat();
    k.saat.ilerle(4100);
    k.akis.tusaBasildi('Space');
    k.saat.ilerle(900 + 1000 + 3 * 42);
    expect(k.sesler.filter(s => s === 'click').length).toBeGreaterThanOrEqual(2);
  });
});

const teklifeKadar = (k: Kurulum) => {
  k.akis.saatiBaslat();
  k.saat.ilerle(4100);
  k.akis.tusaBasildi('Space');
  k.saat.ilerle(20_000);
  expect(k.akis.durum.vurus).toBe('strike-offer');
};

describe('akış — strike (sunucu açar, işaretler, kapatır)', () => {
  it('LONG → strike-live; TRANSFORM_MS sonra sunucu açar; sonuç → leaderboard 1800 → connect 5200 (±1 kare)', async () => {
    let yoklama = 0;
    const k = kur({
      servis: {
        strikeDurumu: jest.fn(async () => {
          yoklama++;
          if (yoklama < 3) {
            return { veri: { tur: 'acik' as const, canli: { strikeId: 's1', side: 'long', endsAt: ACILIS.endsAt, remainingMs: 15_000 - yoklama * 1000, live: true, price: 64000 + yoklama, pnlNet: 0.01, pnlPct: 0.4 } } };
          }
          return { veri: { tur: 'bitti' as const, sonuc: SONUC() } };
        }),
      },
    });
    teklifeKadar(k);
    k.akis.strikeSec('long');
    expect(k.akis.durum.vurus).toBe('strike-live');
    expect(k.akis.durum.klavyeNabzi).not.toBeNull();
    await k.saat.ilerleAsync(ZAMANLAR.donusumMs - 1);
    expect(k.servis.strikeAc).not.toHaveBeenCalled();
    await k.saat.ilerleAsync(1);
    expect(k.servis.strikeAc).toHaveBeenCalledWith('long');
    expect(k.akis.durum.strikeAcilisi?.strikeId).toBe('s1');
    // Yoklama saniyede 1: açılıştan ~2 sn sonra üçüncü yoklama sonucu getirir.
    await k.saat.ilerleAsync(2100);
    expect(k.akis.durum.vurus).toBe('strike-result');
    expect(k.servis.strikeDurumu).toHaveBeenCalledTimes(3);
    const sonucAni = k.anlar.find(a => a.v === 'strike-result')!.an;
    expect(k.akis.durum.strikeSonucu?.gold).toBe(25);
    expect(k.servis.goldYukle).toHaveBeenCalled(); // gold'u sunucu yazdı, bakiye yeniden OKUNUR
    expect(k.akis.durum.klavyeIsisi).toBeCloseTo(0.5); // pnlPct 0.4 / 0.8
    await k.saat.ilerleAsync(10_000);
    birKare(an(k, 'leaderboard', sonucAni), ZAMANLAR.sonuctanTabloyaMs);
    birKare(an(k, 'connect', sonucAni), ZAMANLAR.sonuctanTabloyaMs + ZAMANLAR.tablodanBaglantiyaMs);
    expect(k.akis.durum.klavyeIsisi).toBe(0); // 1.600 ms sonra iner
  });

  it('bağlı cüzdan: leaderboard → arcade-call (connect atlanır)', async () => {
    const k = kur({ servis: { cuzdanBagliMi: jest.fn(() => true) } });
    teklifeKadar(k);
    k.akis.strikeSec('short');
    await k.saat.ilerleAsync(20_000);
    expect(k.anlar.map(a => a.v)).toContain('arcade-call');
    expect(k.anlar.map(a => a.v)).not.toContain('connect');
  });

  it('fiyat yok (409 PRICE_OFFLINE): teklife dönülür, neden yazılır, sonuç uydurulmaz', async () => {
    const k = kur({ servis: { strikeAc: jest.fn(async () => ({ hata: { status: 409, code: 'PRICE_OFFLINE' } })) } });
    teklifeKadar(k);
    k.akis.strikeSec('long');
    await k.saat.ilerleAsync(2000);
    expect(k.akis.durum.vurus).toBe('strike-offer');
    expect(k.akis.durum.strikeNotu).toBe('fiyatYok');
    expect(k.akis.durum.strikeSonucu).toBeNull();
  });

  it('servis kapalı: tuş hiçbir şey yazmaz', () => {
    const k = kur({ servis: { strikeAcik: jest.fn(() => false) } });
    teklifeKadar(k);
    k.akis.strikeSec('long');
    expect(k.akis.durum.vurus).toBe('strike-offer');
  });

  it('ağ koptu: canlı işaret OFFLINE olur, sayı uydurulmaz', async () => {
    let n = 0;
    const k = kur({
      servis: {
        strikeDurumu: jest.fn(async () => {
          n++;
          if (n === 1) return { veri: { tur: 'acik' as const, canli: { strikeId: 's1', side: 'long', endsAt: '', remainingMs: 12_000, live: true, price: 64000, pnlNet: 0.2, pnlPct: 0.1 } } };
          return { hata: { message: 'ağ' } };
        }),
      },
    });
    teklifeKadar(k);
    k.akis.strikeSec('long');
    await k.saat.ilerleAsync(2500);
    expect(k.akis.durum.strikeCanli?.live).toBe(false);
    expect(k.akis.durum.strikeCanli?.price).toBeNull();
    expect(k.akis.durum.strikeCanli?.pnlNet).toBeNull();
  });

  it('VOID: vuruş yine leaderboard\'a akar (connect\'e yol kapanmaz)', async () => {
    const k = kur({ servis: { strikeDurumu: jest.fn(async () => ({ veri: { tur: 'bitti' as const, sonuc: SONUC({ status: 'VOID', pnlNet: null, pnlPct: null, won: null, gold: 0, field: null }) } })) } });
    teklifeKadar(k);
    k.akis.strikeSec('long');
    await k.saat.ilerleAsync(10_000);
    expect(k.anlar.map(a => a.v)).toEqual(expect.arrayContaining(['strike-result', 'leaderboard', 'connect']));
    expect(k.akis.durum.strikeSayisi).toBe(0);
  });

  it('kayıptan sonra rövanş: teklife döner', async () => {
    const k = kur({ servis: { strikeDurumu: jest.fn(async () => ({ veri: { tur: 'bitti' as const, sonuc: SONUC({ won: false, pnlNet: -0.3, gold: 0 }) } })) } });
    teklifeKadar(k);
    k.akis.strikeSec('long');
    await k.saat.ilerleAsync(1500);
    expect(k.akis.durum.vurus).toBe('strike-result');
    k.akis.rovans();
    expect(k.akis.durum.vurus).toBe('strike-offer');
    expect(k.akis.durum.strikeSonucu).toBeNull();
  });
});

describe('akış — ⓘ açıkken saat durur (KARAR 10)', () => {
  it('leaderboard → connect süresine ⓘ açık kalınan süre eklenir', async () => {
    const k = kur();
    teklifeKadar(k);
    k.akis.strikeSec('long');
    await k.saat.ilerleAsync(1000);
    const sonucAni = k.anlar.find(a => a.v === 'strike-result')!.an;
    await k.saat.ilerleAsync(2000); // leaderboard'dayız
    k.akis.bilgiDurumu(true);
    await k.saat.ilerleAsync(3000);
    k.akis.bilgiDurumu(false);
    await k.saat.ilerleAsync(10_000);
    birKare(an(k, 'connect', sonucAni), ZAMANLAR.sonuctanTabloyaMs + ZAMANLAR.tablodanBaglantiyaMs + 3000);
  });

  it('sunucu ⓘ açıkken kapatırsa sonuç GÖSTERİLMEZ; ⓘ kapanınca oynar', async () => {
    const k = kur();
    teklifeKadar(k);
    k.akis.strikeSec('long');
    k.akis.bilgiDurumu(true);
    await k.saat.ilerleAsync(3000);
    expect(k.akis.durum.vurus).toBe('strike-live');
    expect(k.akis.durum.strikeSonucu).toBeNull();
    k.akis.bilgiDurumu(false);
    expect(k.akis.durum.vurus).toBe('strike-result');
  });
});

describe('akış — cüzdan · kimlik · arcade · çıkış', () => {
  const connecteKadar = async (k: Kurulum) => {
    teklifeKadar(k);
    k.akis.strikeSec('long');
    await k.saat.ilerleAsync(10_000);
    expect(k.akis.durum.vurus).toBe('connect');
  };

  it('Not now → erteleme sunucuya, akış arcade-call; arcade ucu kapalıysa yoklama yok', async () => {
    const k = kur();
    await connecteKadar(k);
    k.akis.baglantiyiErtele();
    expect(k.servis.cuzdanErtele).toHaveBeenCalled();
    expect(k.akis.durum.vurus).toBe('arcade-call');
    await k.saat.ilerleAsync(5000);
    expect(k.servis.arcadeTur).not.toHaveBeenCalled();
  });

  it('bağla → identity → IDENTITY_MS ±1 kare → arcade-call', async () => {
    const k = kur();
    await connecteKadar(k);
    await k.akis.bagla('GOOGLE');
    expect(k.akis.durum.vurus).toBe('identity');
    const bas = k.saat.simdi();
    await k.saat.ilerleAsync(9000);
    birKare(an(k, 'arcade-call', bas), ZAMANLAR.kimlikMs);
  });

  it('bağlama hatası: neden yazılır, vuruş değişmez', async () => {
    const k = kur({ servis: { cuzdanBagla: jest.fn(async () => ({ hata: 'kimlikBaskaHesabin' as const })) } });
    await connecteKadar(k);
    await k.akis.bagla('APPLE');
    expect(k.akis.durum.vurus).toBe('connect');
    expect(k.akis.durum.cuzdanNotu).toBe('kimlikBaskaHesabin');
  });

  it('arcade: tur → giriş → kilit → uzlaşma (sunucudan) → sonuç', async () => {
    let durumSayaci = 0;
    const tur = {
      id: 'r1', market: 'BTC', openAt: new Date(Date.now() - 1000).toISOString(), lockAt: new Date(Date.now() + 2000).toISOString(),
      closeAt: new Date(Date.now() + 62_000).toISOString(), roundMs: 60_000, callLeadMs: 30_000, entryGold: 5,
      stakes: [10, 50, 100], defaultStake: 50, pools: { up: 0, down: 0 }, entries: 0, live: true, myEntryId: null as string | null,
    };
    const k = kur({
      servis: {
        arcadeAcik: jest.fn(() => true),
        arcadeTur: jest.fn(async () => ({ veri: tur })),
        arcadeGir: jest.fn(async () => ({ veri: { id: 'e1', round: 'r1', side: 'up', stake: 50, lockAt: tur.lockAt, closeAt: tur.closeAt } })),
        arcadeDurum: jest.fn(async () => {
          durumSayaci++;
          const temel = { side: 'up', stake: 50, lockAt: tur.lockAt, closeAt: tur.closeAt, live: true, lockPrice: 64000, price: 64005 };
          if (durumSayaci <= 2) return { veri: { ...temel, status: 'OPEN', remainingMs: 2000 } };
          if (durumSayaci <= 4) return { veri: { ...temel, status: 'LOCKED', remainingMs: 4000 } };
          return { veri: { ...temel, status: 'SETTLED', remainingMs: 0, outcome: 'win', profit: 12.5, winningSide: 'up', closePrice: 64010, jackpot: false } };
        }),
      },
    });
    await connecteKadar(k);
    k.akis.baglantiyiErtele();
    await k.saat.ilerleAsync(600);
    expect(k.akis.durum.arcadeTur?.id).toBe('r1');
    expect(k.akis.durum.arcadeMiktar).toBe(50);
    await k.akis.arcadeSec('up');
    expect(k.akis.durum.arcadeGirisId).toBe('e1');
    expect(k.akis.durum.klavyeFlasi?.kod).toBe('ArrowRight');
    tur.myEntryId = 'e1';
    await k.saat.ilerleAsync(5000);
    expect(k.anlar.map(a => a.v)).toEqual(expect.arrayContaining(['arcade-locked', 'arcade-result']));
    expect(k.akis.durum.arcadeGiris?.profit).toBe(12.5);
    expect(k.servis.goldYukle).toHaveBeenCalled();
  });

  it('Open the terminal: kayıt tamamlanır, varış bildirilir, iş kalmaz', () => {
    const k = kur({ baslangic: 'arcade-call', yanitliydi: true });
    k.akis.saatiBaslat();
    k.akis.terminaliAc();
    expect(k.tamamla).toHaveBeenCalledWith(true);
    expect(k.bitis).toHaveBeenCalledWith('skFunTerminal');
  });

  it('her vuruş kayda yazılır (sunucu monoton; kapı bilinmiyorsa kayıt kendisi susar)', () => {
    const k = kur();
    k.akis.saatiBaslat();
    k.saat.ilerle(4100);
    expect(k.vurusYaz.mock.calls.map(c => c[0])).toEqual(['intro', 'prompt']);
  });

  it('probe strike içine atlarsa teklife döner; arcade-locked girişsiz atlanamaz', () => {
    const a = kur({ baslangic: 'leaderboard' });
    a.akis.saatiBaslat();
    expect(a.akis.durum.vurus).toBe('strike-offer');
    const b = kur({ baslangic: 'arcade-locked' });
    b.akis.saatiBaslat();
    expect(b.akis.durum.vurus).toBe('arcade-call');
    expect(b.akis.durum.probeNotu).toMatch(/live arcade round/);
  });
});
