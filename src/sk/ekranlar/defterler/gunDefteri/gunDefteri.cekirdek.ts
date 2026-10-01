/**
 * GÜN DEFTERİ (THE DAY LEDGER) — saf çekirdek (A-17; iOS
 * `Components/DayLedger/DayLedgerReading.swift` + `DayLedgerKaynak.swift`).
 *
 * React YOK, ağ YOK, saat YOK: kurallar `__tests__/sk-defterler/gunDefteri.test.tsx`
 * içinde çalıştırılarak sınanır (iOS `tools/numbers/gun_defteri_probe.swift` eşi).
 *
 * TEZ (iOS): bugün harcadığın her hak dört katmanda — GÜN · HAFTA · SEZON ·
 * KALICI. İlk üçü döner; dördüncüsünün saati YOKTUR. Defter yalnız OKUR.
 *
 * ═══ SUNUCU SUSUYORSA SATIR ÇİZİLMEZ ═══
 * Hiçbir sayı burada UYDURULMAZ. Gelmeyen alan okumayı `yok` yapar ve satır
 * GİZLENİR — elle yazılmış bir tavana ASLA düşülmez. `null` ile `0` AYRIDIR:
 * biri "sunucu susuyor", öteki "bugün hiç yapmadın".
 *
 * ═══ KOTA BİR OLAY SAYAR, PUAN DEĞİL ═══
 * ×2 penceresi tavanı OYNATMAZ (`tavanDegisirMi` → daima false).
 *
 * Satır tablosu içerik paketinin (`ContentPacks/gun-defteri/gun-defteri-icerik.json`
 * → `satirlar`) aynasıdır: kimlik · ritim · bayraklar · kotaVar BİREBİR.
 */

// ── Dört ritim (üçü döner, biri dönmez) ─────────────────────────────────

export type GunDefteriRitim = 'GUN' | 'HAFTA' | 'SEZON' | 'KALICI';

/** iOS `DayLedgerRitim.allCases` — çizim sırası: en hızlı dönen saat en üstte. */
export const RITIMLER: readonly GunDefteriRitim[] = ['GUN', 'HAFTA', 'SEZON', 'KALICI'];

/** Bu ritim döner mi. KALICI katman hiçbir saate bağlı değildir. */
export const donerMi = (r: GunDefteriRitim): boolean => r !== 'KALICI';

/** Ritim başlığı anahtarı (iOS `baslikAnahtari`). */
export const ritimBaslikAnahtari = (r: GunDefteriRitim): string =>
  ({
    GUN: 'dayLedger.rhythm.day',
    HAFTA: 'dayLedger.rhythm.week',
    SEZON: 'dayLedger.rhythm.season',
    KALICI: 'dayLedger.rhythm.permanent',
  })[r];

/** Saat cümlesi — MUTLAK an yazar, geri sayım DEĞİL (iOS `saatAnahtari`). */
export const ritimSaatAnahtari = (r: GunDefteriRitim): string =>
  ({
    GUN: 'dayLedger.clock.day',
    HAFTA: 'dayLedger.clock.week',
    SEZON: 'dayLedger.clock.season',
    KALICI: 'dayLedger.clock.permanent',
  })[r];

// ── Sunucudan gelen sayı ────────────────────────────────────────────────

/** Sunucunun `dailyQuota` kalemi (iOS `DayLedgerKota`). İstemci HESAPLAMAZ, taşır. */
export type GunDefteriKota = { metric: string; dailyCap: number; used: number; remaining: number };

/**
 * Bir satırın okunmuş hâli (iOS `DayLedgerOkuma`):
 *   · `yok`    — sunucu sayıyı GÖNDERMEDİ; satır çizilmez.
 *   · `kotali` — tavanı olan sayaç; `kullanilan` daima 0…tavan.
 *   · `duz`    — tavansız sayaç (kalıcı katman · haftalık sıra · sezon kademesi).
 */
export type GunDefteriOkuma =
  | { tur: 'yok' }
  | { tur: 'kotali'; kullanilan: number; tavan: number }
  | { tur: 'duz'; deger: number };

export const YOK: GunDefteriOkuma = { tur: 'yok' };

/** Bugünlük doldu mu — yalnız kotalı okumada anlamlıdır (iOS `dolu`). */
export const doluMu = (o: GunDefteriOkuma): boolean => o.tur === 'kotali' && o.kullanilan >= o.tavan;

export type GizlemeSebebi = 'bayrakKapali' | 'sunucuSusuyor';
export type SatirDurumu = { ciz: GunDefteriOkuma } | { gizle: GizlemeSebebi };

/** Defterin bir satırının kimliği (sayı DEĞİL — sayı sunucudan gelir). iOS `DayLedgerSatir`. */
export type GunDefteriSatir = {
  kimlik: string;
  ritim: GunDefteriRitim;
  adAnahtari: string;
  /** Bu satırı kapatan bayraklar. Boş dizi = bayraksız. */
  bayraklar: readonly string[];
  kotaVar: boolean;
};

/** Takvimdeki bir günün hâli. `kacirildi` bir CEZA değildir. */
export type TakvimGunu = 'yazildi' | 'bugun' | 'kacirildi' | 'gelecek';

// ── Kalıcı katman ───────────────────────────────────────────────────────

/** Gün kapanış cümlesindeki sırayla AYNI dört kalıcı sayaç. */
export const KALICI_SAYACLAR: readonly string[] = [
  'kalici.enUzunSeri',
  'kalici.enUzunZincir',
  'kalici.enYuksekAps',
  'kalici.muhurler',
];

// ── Afordanslar (beyaz liste) ───────────────────────────────────────────

/** Bu yüzeyde doğabilecek TEK afordanslar — hepsi okuma/gezinme. */
export const IZINLI_AFORDANSLAR: ReadonlySet<string> = new Set(['DEFTERI_AC', 'TAKVIMDE_GUN_SEC', 'SATIR_ACIKLAMASI']);

/** Bu yüzeyde ASLA doğmayacak afordanslar: kota bittiğinde tek yol yarın gelmektir. */
export const YASAK_AFORDANSLAR: ReadonlySet<string> = new Set([
  'KOTA_YENILE',
  'HEMEN_BITIR',
  'STREAK_FREEZE',
  'TELAFI_JETONU',
  'GUN_ATLA',
  'SAYAC_HIZLANDIR',
]);

/** Beyaz liste MANTIĞI: bilinmeyen ad da reddedilir. */
export const afordansGecerliMi = (ad: string): boolean => IZINLI_AFORDANSLAR.has(ad) && !YASAK_AFORDANSLAR.has(ad);

/** Defterde satılan öge sayısı — sabit 0. */
export const SATILIK_OGE_SAYISI = 0;

// ── Sayının okunuşu ─────────────────────────────────────────────────────

/** Tam sayı mı (Swift `Int` karşılığı; NaN/∞/kesir değil). */
const tamMi = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);

/**
 * Sunucu kotasını okumaya çevirir (iOS `okuma(kota:)`):
 *   · yok → `yok`
 *   · `dailyCap <= 0` → `yok`: sıfır tavan bir VAAT DEĞİLDİR ("0/0" basılmaz).
 *   · aksi hâlde `kullanilan` 0…tavan aralığına KIRPILIR ("52/50" ekrana çıkamaz).
 */
export const kotaOkumasi = (k: GunDefteriKota | null | undefined): GunDefteriOkuma => {
  if (!k || !(k.dailyCap > 0)) return YOK;
  const kirpik = Math.min(Math.max(k.used, 0), k.dailyCap);
  return { tur: 'kotali', kullanilan: kirpik, tavan: k.dailyCap };
};

/** Tavansız sayaç: yok/negatif → `yok` (uydurma sayı basılmaz). iOS `okuma(duzDeger:)`. */
export const duzOkuma = (d: number | null | undefined): GunDefteriOkuma => {
  if (!tamMi(d) || d < 0) return YOK;
  return { tur: 'duz', deger: d };
};

/** Satır çizilir mi, çizilmezse NEDEN (iOS `satirDurumu`). Önce bayrak, sonra sayı. */
export const satirDurumu = (
  satir: GunDefteriSatir,
  acikBayraklar: ReadonlySet<string>,
  okuma: GunDefteriOkuma,
): SatirDurumu => {
  for (const b of satir.bayraklar) if (!acikBayraklar.has(b)) return { gizle: 'bayrakKapali' };
  if (okuma.tur === 'yok') return { gizle: 'sunucuSusuyor' };
  return { ciz: okuma };
};

/** Ekrandaki sayı — TEK RAKAM DİLİ: kısaltma yok, yuvarlama yok. `yok` → null. */
export const sayiMetni = (o: GunDefteriOkuma): string | null => {
  if (o.tur === 'yok') return null;
  if (o.tur === 'kotali') return `${o.kullanilan}/${o.tavan}`;
  return `${o.deger}`;
};

/** VoiceOver/TalkBack cümlesinin anahtarı (iOS `a11yAnahtari`). Dolu kota AYRI cümle. */
export const a11yAnahtari = (o: GunDefteriOkuma): string | null => {
  if (o.tur === 'yok') return null;
  if (o.tur === 'kotali') {
    if (o.kullanilan === 0) return 'dayLedger.a11y.none';
    return doluMu(o) ? 'dayLedger.a11y.quotaFull' : 'dayLedger.a11y.quota';
  }
  return o.deger === 0 ? 'dayLedger.a11y.none' : 'dayLedger.a11y.plain';
};

/** Kota cümlesi gerekli mi — en az bir satır dolduysa EVET (sessiz kaybın sesi). */
export const kotaCumlesiGerekliMi = (okumalar: readonly GunDefteriOkuma[]): boolean => okumalar.some(doluMu);

/**
 * HXP TESELLİSİ YALNIZ HXP SATIRI DOLDUĞUNDA — `gun.zincir` bir HXP kotası
 * değildir. KİMLİK ÖNEKİYLE ölçülür, metrik adıyla değil.
 */
export const HXP_SATIR_ONEKI = 'gun.hxp.';
export const hxpTesellisiGerekliMi = (doluKimlikler: readonly string[]): boolean =>
  doluKimlikler.some(k => k.startsWith(HXP_SATIR_ONEKI));

/** Dolan bir satırın cümlesine giren iki sayı — cümle SABİT SAYI TAŞIMAZ. */
export const doluSayilari = (o: GunDefteriOkuma): { kullanilan: number; tavan: number } | null =>
  o.tur === 'kotali' && o.kullanilan >= o.tavan ? { kullanilan: o.kullanilan, tavan: o.tavan } : null;

// ── Tavanın ne saydığı ──────────────────────────────────────────────────

/** ×2 penceresi tavanı DEĞİŞTİRİR Mİ — hayır. */
export const tavanDegisirMi = (_carpanAktif: boolean): boolean => false;
/** Çarpan açıkken bile tavan aynı sayıdır. */
export const tavan = (temelTavan: number, _carpanAktif: boolean): number => temelTavan;

// ── Takvim ──────────────────────────────────────────────────────────────

/** Takvim hücresinin etiket anahtarı. Gelecek gün etiketsizdir. */
export const takvimEtiketAnahtari = (g: TakvimGunu): string | null =>
  ({
    yazildi: 'dayLedger.calendar.written',
    bugun: 'dayLedger.calendar.today',
    kacirildi: 'dayLedger.calendar.missedTag',
    gelecek: null,
  })[g];

/** Kaçırılan gün SUÇLANMAZ — sabit sözleşme. */
export const TAKVIM_SUCLAMASI = false;

// ── Hareket (kare bütçesi KODLA çivili) ─────────────────────────────────

/** `RDLMotion.stagger` — 0,035 sn. */
export const VARIS_ADIMI = 0.035;
/** `RDLMotion.staggerCap` — 6 kademe. */
export const VARIS_KADEME_TAVANI = 6;
/** 0,035 × 6 = 0,21 sn. Varış bu süreden UZUN olamaz. */
export const VARIS_TAVANI_SN = 0.21;

/** Kaçıncı kademede belirir. Azaltılmış harekette kademe YOK. */
export const varisKademesi = (indeks: number, azHareket: boolean): number =>
  azHareket ? 0 : Math.min(Math.max(indeks, 0), VARIS_KADEME_TAVANI);

/** Varış gecikmesi (sn). Azaltılmış hareket → 0. Tavan 0,21 sn. */
export const varisGecikmesi = (indeks: number, azHareket: boolean): number =>
  Math.min(varisKademesi(indeks, azHareket) * VARIS_ADIMI, VARIS_TAVANI_SN);

/** Bu yüzeyde sürekli (repeatForever) efekt YOKTUR. */
export const SUREKLI_EFEKT_SAYISI = 0;

// ── Gün kapanışı · boş durum ────────────────────────────────────────────

export const gunKapanisSayaclari = (): readonly string[] => KALICI_SAYACLAR;
export const GUN_KAPANIS_ANAHTARI = 'dayLedger.day.closed';
/** Boş durum — satın almaya GÖTÜRMEZ. */
export const BOS_DURUM_ANAHTARI = 'dayLedger.empty';

// ── Satır tablosu (içeriğin aynası · iOS `DayLedgerKaynak.satirlar`) ─────

const satir = (
  kimlik: string,
  ritim: GunDefteriRitim,
  bayraklar: readonly string[],
  kotaVar: boolean,
): GunDefteriSatir => ({ kimlik, ritim, adAnahtari: `dayLedger.row.${kimlik}`, bayraklar, kotaVar });

/** On iki satır, çizim SIRASIYLA: GÜN → HAFTA → SEZON → KALICI. */
export const SATIRLAR: readonly GunDefteriSatir[] = [
  satir('gun.zincir', 'GUN', [], true),
  satir('gun.hxp.giris', 'GUN', ['SEASON_ENABLED'], true),
  satir('gun.hxp.omegatsu', 'GUN', ['SEASON_ENABLED'], true),
  satir('gun.hxp.dusus', 'GUN', ['SEASON_ENABLED'], true),
  satir('gun.hxp.takas', 'GUN', ['SEASON_ENABLED'], true),
  satir('gun.hxp.arena', 'GUN', ['SEASON_ENABLED', 'FIGHTARENA_ENABLED'], true),
  satir('hafta.siralama', 'HAFTA', [], false),
  satir('sezon.serit', 'SEZON', ['SEASON_ENABLED'], false),
  satir('kalici.enUzunSeri', 'KALICI', [], false),
  satir('kalici.enUzunZincir', 'KALICI', [], false),
  satir('kalici.enYuksekAps', 'KALICI', [], false),
  satir('kalici.muhurler', 'KALICI', [], false),
];

/** HXP satırlarının sunucu metriğine karşılığı (`XP_CONFIG` adları; istemci ad UYDURMAZ). */
export const HXP_METRIGI: Readonly<Record<string, string>> = {
  'gun.hxp.giris': 'LOGIN',
  'gun.hxp.omegatsu': 'OMEGATSU_COMPLETE',
  'gun.hxp.dusus': 'LFA_DROP',
  'gun.hxp.takas': 'TRADE_COMPLETE',
  'gun.hxp.arena': 'FIGHTARENA_BOUT',
};

/** Ekrandaki satır: kimlik + okuma. `yok` okuma bu tipi HİÇ üretmez. */
export type Cizilecek = { satir: GunDefteriSatir; okuma: GunDefteriOkuma; id: string };

/**
 * Sunucudan okunan ham girdiler (iOS `DayLedgerKaynak.Girdi`). HİÇBİRİ ZORUNLU
 * DEĞİL: gelmeyen alan `null` kalır ve satır çizilmez.
 */
export type GunDefteriGirdi = {
  gunlukZincir: number | null;
  gunlukZincirHedefi: number | null;
  hxpKotalari: readonly GunDefteriKota[];
  haftalikSira: number | null;
  sezonKademesi: number | null;
  enUzunSeri: number | null;
  enUzunZincir: number | null;
  enYuksekAps: number | null;
  muhurSayisi: number | null;
  acikBayraklar: ReadonlySet<string>;
};

export const bosGirdi = (): GunDefteriGirdi => ({
  gunlukZincir: null,
  gunlukZincirHedefi: null,
  hxpKotalari: [],
  haftalikSira: null,
  sezonKademesi: null,
  enUzunSeri: null,
  enUzunZincir: null,
  enYuksekAps: null,
  muhurSayisi: null,
  acikBayraklar: new Set(),
});

/** Bir satırın okumasını girdiden türetir (iOS `DayLedgerKaynak.okuma`). */
export const satirOkumasi = (s: GunDefteriSatir, g: GunDefteriGirdi): GunDefteriOkuma => {
  switch (s.kimlik) {
    case 'gun.zincir': {
      const simdi = g.gunlukZincir;
      const hedef = g.gunlukZincirHedefi;
      if (simdi === null || hedef === null || !(hedef > 0)) return YOK;
      return kotaOkumasi({ metric: 'DAILY_CHAIN', dailyCap: hedef, used: simdi, remaining: Math.max(0, hedef - simdi) });
    }
    case 'hafta.siralama':
      return duzOkuma(g.haftalikSira);
    case 'sezon.serit':
      return duzOkuma(g.sezonKademesi);
    case 'kalici.enUzunSeri':
      return duzOkuma(g.enUzunSeri);
    case 'kalici.enUzunZincir':
      return duzOkuma(g.enUzunZincir);
    case 'kalici.enYuksekAps':
      return duzOkuma(g.enYuksekAps);
    case 'kalici.muhurler':
      return duzOkuma(g.muhurSayisi);
    default: {
      // HXP satırları: sunucunun kota tablosundan METRİK adıyla bulunur.
      // Tablo hiç gelmediyse (arşiv sezonu · eski sunucu) satır çizilmez.
      const metrik = HXP_METRIGI[s.kimlik];
      const kota = metrik ? g.hxpKotalari.find(k => k.metric === metrik) : undefined;
      return kota ? kotaOkumasi(kota) : YOK;
    }
  }
};

/** Çizilecek satırların TAMAMI, sırayla. Gizlenen satır listeye HİÇ girmez. */
export const cizilecekler = (g: GunDefteriGirdi): Cizilecek[] =>
  SATIRLAR.flatMap(s => {
    const d = satirDurumu(s, g.acikBayraklar, satirOkumasi(s, g));
    return 'ciz' in d ? [{ satir: s, okuma: d.ciz, id: s.kimlik }] : [];
  });

/** Bir ritmin satırları. Boş dönen ritim BAŞLIK DA BASMAZ. */
export const ritimCizilecekleri = (g: GunDefteriGirdi, r: GunDefteriRitim): Cizilecek[] =>
  cizilecekler(g).filter(c => c.satir.ritim === r);

// ── Girdinin kurulumu (iOS `DayLedgerView.girdi`) ───────────────────────

/** `GET /season/home` cevabının defterin okuduğu kesiti. */
export type SezonKesiti = {
  available: boolean;
  progress?: { tier: number } | null;
  dailyQuota?: readonly GunDefteriKota[] | null;
};
/** `GET /daily-challenge/status` cevabının defterin okuduğu kesiti. */
export type ZincirKesiti = { currentChain: number; targetChain: number };
/** `GET /intel/progress` cevabının defterin okuduğu kesiti. */
export type IlerlemeKesiti = {
  longestStreak: number;
  longestChainCount?: number | null;
  bestPeakAps?: number | null;
};

/**
 * Ekranın gördüğü tek gerçek. Hiçbir sayı burada hesaplanmaz.
 *   · `SEASON_ENABLED` istemcide TÜRETİLMEZ: `available` sunucunun cevabıdır.
 *   · `FIGHTARENA_ENABLED` iOS'ta da bu yüzeye bağlı DEĞİL → arena satırı gizli.
 *   · haftalık sıra ve mühür sayısı iOS'ta `nil` (PARK-SUNUCU) → satır çizilmez.
 *   · tepe efor iOS'ta `Int(bestPeakAps.rounded(.down))`.
 */
export const girdiKur = (
  sezon: SezonKesiti | undefined,
  zincir: ZincirKesiti | undefined,
  ilerleme: IlerlemeKesiti | undefined,
): GunDefteriGirdi => {
  const bayraklar = new Set<string>();
  if (sezon?.available === true) bayraklar.add('SEASON_ENABLED');
  const aps = ilerleme?.bestPeakAps;
  return {
    gunlukZincir: zincir?.currentChain ?? null,
    gunlukZincirHedefi: zincir?.targetChain ?? null,
    hxpKotalari: sezon?.dailyQuota ?? [],
    haftalikSira: null, // PARK-SUNUCU (iOS): haftalık sıra ucu bu ekrana bağlı değil
    sezonKademesi: sezon?.progress?.tier ?? null,
    enUzunSeri: ilerleme?.longestStreak ?? null,
    enUzunZincir: ilerleme?.longestChainCount ?? null,
    enYuksekAps: typeof aps === 'number' && Number.isFinite(aps) ? Math.floor(aps) : null,
    muhurSayisi: null, // PARK-SUNUCU (iOS): mühür sayımı ayrı uçtan gelir
    acikBayraklar: bayraklar,
  };
};

/**
 * Sayının rengi (iOS `sayiRengi`, içerik paketi `token_aynasi.kural`):
 * brandGold YALNIZ kalıcı katmanın kazanılmış sayısı; dolan kota SÖNER
 * (ödül rozeti değil, "bugünlük bitti").
 */
export type SayiRengiRolu = 'brandGold' | 'solukIkincil' | 'metin';
export const sayiRengiRolu = (c: Cizilecek): SayiRengiRolu => {
  if (c.satir.ritim === 'KALICI') return 'brandGold';
  if (doluMu(c.okuma)) return 'solukIkincil';
  return 'metin';
};

// ── WHAT REMAINS (KALICI katmanın şeridi · iOS `WhatRemainsSerit`) ──────

export type LedgerSayac = { kod: string; deger: string };
export type LedgerBasamak = { kod: string; ilerleme: number; ulasildi: boolean; toplandi: boolean };
export type LedgerKatalogBasamak = {
  kod: string;
  sayac: string;
  esik: number;
  adEn: string;
  satirEn: string;
  satirTr: string;
  odulGold: number;
  kanal: string;
};
export type LedgerDurum = {
  sayaclar: LedgerSayac[];
  basamaklar: LedgerBasamak[];
  /** Misafir hesapta `false` — sunucunun kararı. `null` → uygun varsayılır (iOS `?? true`). */
  odulUygun: boolean | null;
  katalog: { ad: string; mantra: string; basamaklar: LedgerKatalogBasamak[] };
};

/** Sayaçların HEPSİ sıfırsa üçüncü saat henüz işlememiştir (iOS `bosMu`; okunamayan dize = 0). */
export const ledgerBosMu = (d: LedgerDurum | undefined): boolean => {
  if (!d) return true;
  return d.sayaclar.every(s => {
    // iOS `Int(deger) ?? 0` — yalnız TAM sayı dizesi okunur.
    const n = /^[+-]?\d+$/.test(s.deger) ? Number(s.deger) : 0;
    return n === 0;
  });
};

/**
 * Bir basamak satırının hâli (iOS `basamakSatiri` dallanması, sırası BİREBİR):
 * toplandı → ulaşılmadı → misafir → toplanıyor → düğme.
 */
export type BasamakHali = 'alindi' | 'kilitli' | 'misafir' | 'aliniyor' | 'al';
export const basamakHali = (
  hal: LedgerBasamak | undefined,
  odulUygun: boolean | null | undefined,
  toplanan: string | null,
  kod: string,
): BasamakHali => {
  const ulasildi = hal?.ulasildi ?? false;
  const toplandi = hal?.toplandi ?? false;
  const uygun = odulUygun ?? true;
  if (toplandi) return 'alindi';
  if (!ulasildi) return 'kilitli';
  if (!uygun) return 'misafir';
  if (toplanan === kod) return 'aliniyor';
  return 'al';
};
