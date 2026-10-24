/**
 * SEFER + HUNT saf çekirdeği (A-22) — RN'siz, ağsız. iOS kaynakları:
 *   · `Components/LFAGame/Sefer/SeferCekirdegi.swift` (kırılım doğrulama,
 *     çarpan metni, dönüş saati, gönderim kapısı)
 *   · `Components/LFAGame/AvDefteri/AvDefteriCekirdegi.swift` (eşik aynaları)
 *   · `SeferView` / `HuntLedgerView`in görünüm-içi kuralları (yol anahtarı,
 *     slot satırları, hak hâli, ilk boş slot)
 *
 * ═══ HÜKÜM SUNUCUNUN ══════════════════════════════════════════════════════
 * "Döndü mü" · "slot var mı" · "pencere açık mı" · "ne kadar öder" · "hak var
 * mı" — hepsi sunucunun cevabıdır. Burası yalnız o cevabı ekranın okuyacağı
 * hâle çevirir; hiçbir P1X sayısı ÜRETMEZ.
 *
 * ═══ GERİ SAYIM YOK ═══════════════════════════════════════════════════════
 * Dönüş MUTLAK bir saattir ("BACK AT 21:40"), kalan süre değil. Bu dosyada
 * zamanlayıcı yok.
 */
import type { HuntDurumu, HuntSatiri, SeferDurumu, SeferKirilimi } from './tipler';
import { AYRAC, tamSayiMetni, type SayiDili } from '../../sayi/sayi';

// ── Sayı (iOS `TrueScale.exact`: gruplu, kesirsiz, aşağı; ayraç oyuncunun dili — KARAR 52 i) ──

const grupla = (rakamlar: string): string => rakamlar.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** Gruplu tam sayı: `250000` → EN `250,000` · TR `250.000`. */
export const tamSayi = (n: number, dil: SayiDili): string => tamSayiMetni(n, dil);

const INT64_UST = BigInt('9223372036854775807');
const INT64_ALT = BigInt('-9223372036854775808');

/**
 * Hunt mesafesi DİZE gelir. iOS `Int64(m)` gibi: tam sayı değilse ya da 64
 * bitlik aralığı aşıyorsa satır BASILMAZ (`null`) — uydurma sayı yok.
 * BigInt üstünden: 2^53'ü aşan değer yuvarlanmaz.
 */
export const mesafeMetni = (ham: string | null): string | null => {
  if (ham === null || !/^[+-]?\d+$/.test(ham)) return null;
  const v = BigInt(ham);
  if (v > INT64_UST || v < INT64_ALT) return null;
  return v < BigInt(0) ? '-' + grupla((-v).toString()) : grupla(v.toString());
};

// ── Kırılım (sunucudan gelir, burada yalnız DOĞRULANIR) ───────────────────

/** Sunucunun bölücüsü: üç yüz-tabanlı çarpan çarpıldığı için 100³. */
export const YUZ_BOLEN = 1_000_000;

/**
 * iOS `SeferKirilimDogrulama.tutarliMi`: parçalar toplamı yeniden üretiyor mu?
 * Tam sayı aritmetiği (BigInt), tek bölme (sunucudaki tek `Math.floor`);
 * 64 bit taşması iOS'taki gibi TUTARSIZ sayılır.
 */
export const kirilimTutarliMi = (k: SeferKirilimi): boolean => {
  if (k.temelSaatlikP1x <= 0 || k.saatSayisi <= 0 || k.kademeYuz <= 0 || k.seriYuz <= 0 ||
      k.siralamaYuz <= 0 || k.toplamP1x < 0) return false;
  let carpim = BigInt(k.temelSaatlikP1x);
  for (const c of [k.saatSayisi, k.kademeYuz, k.seriYuz, k.siralamaYuz]) {
    carpim *= BigInt(c);
    if (carpim > INT64_UST) return false;
  }
  return carpim / BigInt(YUZ_BOLEN) === BigInt(k.toplamP1x);
};

/**
 * Ekranın basacağı hâl (iOS `SeferKirilimDogrulama.sunum`): tutarlıysa kırılım
 * + toplam; değilse YALNIZ toplam. Toplam banka gerçeğidir (sunucu yazdı),
 * kırılım açıklamadır ve yanlış bir açıklama basılmaz.
 */
export type KirilimSunumu = { tur: 'kirilimla'; kirilim: SeferKirilimi } | { tur: 'yalnizToplam'; toplamP1x: number };
export const kirilimSunumu = (k: SeferKirilimi): KirilimSunumu =>
  kirilimTutarliMi(k) ? { tur: 'kirilimla', kirilim: k } : { tur: 'yalnizToplam', toplamP1x: k.toplamP1x };

/**
 * iOS `SeferCarpanMetni.carpan` rakamları (`200` → 2.00 · `5` → 0.05; kayan nokta yok),
 * KARAR 62 (c) çarpan yazımı: sonda ASCII `x`, önde `×` yok; ayraç dilden — EN `2.00x` · TR `2,00x`.
 */
export const carpan = (yuz: number, dil: SayiDili): string => {
  const tamKisim = Math.trunc(yuz / 100);
  const kalan = yuz % 100;
  return `${tamKisim}${AYRAC[dil].ondalik}${kalan < 10 ? '0' + kalan : kalan}x`;
};

// ── Dönüş saati (mutlak — geri sayım DEĞİL) ───────────────────────────────

/**
 * iOS `SeferDonusSaati.etiket`: aynı gün → yalnız saat ("21:40"); başka gün →
 * kısa tarih + saat. Bir kez yazılır, tıklamaz. `simdi`, dil ve saat dilimi
 * dışarıdan (sınanabilirlik); verilmezse cihazınki.
 */
export const donusEtiketi = (
  donus: Date,
  simdi: Date,
  dil?: string,
  timeZone?: string,
): string => {
  const gun = (d: Date) =>
    new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  // iOS `.short` saat kalıbı: 24 saatlik yerelde `HH:mm` (03:15), 12 saatlikte
  // `h:mm a` (3:15 PM). `timeStyle` yerine bileşenler: Hermes Intl'de kesin olan yol.
  const yirmiDort = new Intl.DateTimeFormat(dil, { hour: 'numeric' }).resolvedOptions().hour12 === false;
  const saat: Intl.DateTimeFormatOptions = { timeZone, hour: yirmiDort ? '2-digit' : 'numeric', minute: '2-digit' };
  const ayniGun = gun(donus) === gun(simdi);
  const bicim = ayniGun ? saat : { ...saat, year: '2-digit', month: 'numeric', day: 'numeric' } as const;
  return new Intl.DateTimeFormat(dil, bicim).format(donus);
};

// ── Gönderim kapısı (yalnız kazanılmış parça) ──────────────────────────────

/**
 * iOS `SeferGonderimKapisi` — sunucunun `kazanilmisMi` kuralının aynası,
 * FAIL-CLOSED: `EARNED_` ile başlamayan, boş ya da bilinmeyen iz uygun DEĞİL.
 * Karar sunucudadır; bu yalnız satırı kapatıp SEBEBİNİ yazmak içindir.
 */
export const seferEUygunMu = (acquisition: string | null | undefined): boolean =>
  typeof acquisition === 'string' && acquisition.length > 0 && acquisition.startsWith('EARNED_');

/** Uygun değilse sebep cümlesinin anahtarı; uygunsa `null`. */
export const seferRetAnahtari = (acquisition: string | null | undefined): string | null => {
  if (seferEUygunMu(acquisition)) return null;
  switch (acquisition) {
    case 'PURCHASED_CASH':
    case 'PURCHASED_GOLD':
    case 'GRANT_SUB':
      return 'sefer.reject.bought';
    default:
      return 'sefer.reject.unknown';
  }
};

/**
 * Server `para.rules.ts#PARA_BIRIMI_ITEM_KODLARI` — para birimi, `consumable`
 * bayrağından BAĞIMSIZ tüketilir (Blok 410c; iOS 55db974d `paraBirimiKodlari`).
 */
export const PARA_BIRIMI_KODLARI: readonly string[] = ['GOLD', 'H2O'];

/**
 * Server `sefer.hesap.ts#seferNesneRedi`in aynası (KARAR 125; iOS
 * `SeferGonderimKapisi.nesneRetAnahtari`). Kazanım izinden AYRI sorulur. `null` = teçhizat.
 *  · para birimi ya da `consumable` → `sefer.reject.spent` (SEFER_TUKETILIR)
 *  · bir oyuna bağlı değil → `sefer.reject.notGear` (SEFER_TECHIZAT_DEGIL)
 */
export const seferNesneRetAnahtari = (
  itemCode: string | null | undefined,
  consumable: boolean,
  gameId: string | null | undefined,
): string | null => {
  if (itemCode != null && PARA_BIRIMI_KODLARI.includes(itemCode)) return 'sefer.reject.spent';
  if (consumable) return 'sefer.reject.spent';
  if (gameId == null) return 'sefer.reject.notGear';
  return null;
};

/**
 * Aday listesi tüketilen ve teçhizat olmayan eşyayı GÖSTERMEZ (KARAR 125 d);
 * satın alınmış teçhizat ise listede kalır, devre dışı ve sebebiyle.
 */
export const seferAdayGosterilir = (
  itemCode: string | null | undefined,
  consumable: boolean,
  gameId: string | null | undefined,
): boolean => seferNesneRetAnahtari(itemCode, consumable, gameId) === null;

// ── Sefer görünüm kuralları (iOS `SeferView`) ─────────────────────────────

/** Pencere saatinden içerik anahtarına. Saat SUNUCUDAN; bu eşleme yalnız ADI bulur. */
export const yolAnahtari = (saat: number): string => {
  switch (saat) {
    case 4:
      return 'sefer.road.YAKIN_YOL';
    case 8:
      return 'sefer.road.UZUN_YOL';
    default:
      return 'sefer.road.UZAK_YOL';
  }
};

export const seferSlotuAcikMi = (d: SeferDurumu, sira: number): boolean => sira <= d.slotTavani;
export const pencereAcikMi = (d: SeferDurumu, acilisSeriGunu: number): boolean => d.seriGun >= acilisSeriGunu;
export const basamakUlasildiMi = (d: SeferDurumu, basamak: number): boolean => basamak <= d.kalibrasyonBasamagi;

// ── Hunt (iOS `AvDefteriAynasi` + `HuntLedgerView`) ────────────────────────

/**
 * Sunucu sabitlerinin aynası (iOS `AvDefteriAynasi`). Kapalı slotun ŞARTI bu
 * sayılarla yazılır; `/hunt/durum` onları taşımaz. Sözleşme testi iki yanı da
 * ölçer: Server kaynağı (`STREAK_LEVEL_2` · `REWARD_TABLE` Normal `rankEnd`) ve
 * iOS aynası.
 */
export const AV_DEFTERI_AYNASI = {
  /** `mission.progress.service.ts` → `STREAK_LEVEL_2`. */
  seriSeviye2Gun: 316,
  /** `lfa-leaderboard-reward.worker.ts` → `REWARD_TABLE` Normal `rankEnd`. */
  tahtaEsyaSiraTavani: 25,
  gunlukHakSayisi: 1,
} as const;

/** Bildirim hakkının üç hâli — üçü de konuşur. */
export const hakAnahtari = (d: HuntDurumu): 'hunt.right.none' | 'hunt.right.used' | 'hunt.right.ready' => {
  if (!d.bugunZincirVar) return 'hunt.right.none';
  return d.bugunHarcandi ? 'hunt.right.used' : 'hunt.right.ready';
};
export const hakAcikMi = (d: HuntDurumu): boolean => d.bugunZincirVar && !d.bugunHarcandi;

export type HuntSlotSatiri = { sira: number; acik: boolean; satir: HuntSatiri | null };

/**
 * Üç slotun ÜÇÜ DE çizilir; kapalı olanın ŞARTI yazılı durur. Satır yalnız
 * CANLI hedefle dolu sayılır (bırakılmış slot satırı kalır, boşalır).
 */
export const huntSlotlari = (d: HuntDurumu): HuntSlotSatiri[] =>
  [1, 2, 3].map(sira => ({
    sira,
    acik: sira <= d.slotTavani,
    satir: d.slotlar.find(s => s.slot === sira && s.hedefKodu !== null) ?? null,
  }));

/** İlk BOŞ ve AÇIK slot — yönerge yalnız orada yazılır (iOS: aynı paragraf iki kez basılıyordu). */
export const ilkBosSlotSirasi = (satirlar: HuntSlotSatiri[]): number | null =>
  satirlar.find(s => s.acik && s.satir === null)?.sira ?? null;

export const huntSlotAdi = (sira: number): string =>
  sira === 1 ? 'hunt.slot.base' : sira === 2 ? 'hunt.slot.streak' : 'hunt.slot.board';

/** Kapalı slotun şartı: [anahtar, eşik]. Eşik ÇEKİRDEKTEN, cümle tablodan. */
export const huntSlotSarti = (sira: number): [string, number] =>
  sira === 2
    ? ['hunt.slot.streak.opens', AV_DEFTERI_AYNASI.seriSeviye2Gun]
    : ['hunt.slot.board.opens', AV_DEFTERI_AYNASI.tahtaEsyaSiraTavani];

/** Açık slotun rozeti: birinci `OPEN`, ötekiler `EARNED`. Kapalı slotta rozet YOK. */
export const huntSlotRozeti = (s: HuntSlotSatiri): string | null =>
  s.acik ? (s.sira === 1 ? 'hunt.slot.open' : 'hunt.slot.earned') : null;
