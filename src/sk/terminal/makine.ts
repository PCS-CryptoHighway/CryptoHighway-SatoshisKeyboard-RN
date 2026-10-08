/**
 * EMİR ve POZİSYON DURUM MAKİNELERİ (A-9) — saf, yan etkisiz, testli.
 *
 * iOS bu kuralları SwiftUI görünümlerinin içinde (`SKEmirPaneli.ac`,
 * `SKPozisyonKarti.kapat`, `SKTerminalServisi.karneGoster`) taşır; Android'de
 * aynı kurallar TEK yerde, olay → yeni durum fonksiyonu olarak yazıldı ki
 * jest her geçişi ölçebilsin. Servis (`servis.ts`) yalnız ağa çıkar ve
 * buraya olay yollar; görünümler yalnız okur.
 *
 * ═══ EMİR (NEW POSITION paneli · M1-D §2.6 · §9 D4) ══════════════════════
 *   bos ──BAS(canlı, servis açık, marj > 0)──▶ gonderiliyor
 *   gonderiliyor ──BAS──▶ gonderiliyor            (ikinci basış YUTULUR)
 *   gonderiliyor ──ACILDI(aynı anahtar)──▶ bos     (TP/SL/TRAIL temizlenir, teminat kalır — iOS C7)
 *   gonderiliyor ──REDDEDILDI──▶ bos + tek satır  (409 → "Feed offline · nothing opened")
 *   Kotasyon: anahtar = sembol|teminat. Eski anahtarla gelen cevap YOK SAYILIR
 *   (yazarken gelen gecikmiş kotasyon yeni teminatın üstüne yazılmaz).
 *   OFFLINE'da / servis kapalıyken BAS hiçbir şey yapmaz (tuş sönük; neden satırda).
 *
 * ═══ POZİSYON (OPEN POSITIONS · KARAR 10 · §9 D6/D7) ═════════════════════
 *   acik ──KAPAT(canlı)──▶ kapatiliyor ──KAPANDI──▶ (liste dışı) + KARNE
 *   kapatiliyor ──KAPAT_HATA(PRICE_OFFLINE)──▶ acik + tek satır (pozisyon AÇIK kalır)
 *   kapatiliyor ──KAPAT_HATA(POSITION_STATE_CHANGED)──▶ kayittanAliniyor
 *               ──KAYITTAN(kayıt)──▶ KARNE      (gözcü önce kapattı: aynı kayıt)
 *   acik ──TETIK──▶ tetikGonderiliyor ──TETIK_TAMAM/TETIK_HATA──▶ acik
 *   herhangi ──WS_KAPANIS(kayıt)──▶ KARNE        (TP/SL/trailing/likidasyon gözcüden)
 *   KARNE ──KARNE_DUS──▶ yalnız satır kartı       ("Down to the record ›")
 *   Aynı kayıt iki kez karneye çıkmaz (manuel cevap + WS aynı anda gelir).
 */
import type { TerminalHatasi } from './hata';
import type { KapaliIslemDTO, KotasyonDTO, PozisyonDTO, Taraf } from './sozlesme';
import { girdiSayisi } from './bicim';
import { AYRAC, type SayiDili } from '../sayi/sayi';

// ══ EMİR ══════════════════════════════════════════════════════════════
export type EmirDurumu = {
  sembol: string;
  marjMetni: string;
  tpMetni: string;
  slMetni: string;
  trailMetni: string;
  kotasyon: KotasyonDTO | null;
  /** Kotasyonun hangi girdiyle alındığı (`sembol|marj`). */
  kotasyonAnahtari: string | null;
  /** Sunucunun bu klavye için verdiği kaldıraç (kotasyondan; `null` = bilinmiyor). */
  kaldirac: number | null;
  asama: 'bos' | 'gonderiliyor';
  /** Yoldaki açılışın idempotent anahtarı. */
  clientKey: string | null;
  /** Tek satır dürüst durum (`null` = satır yok). */
  hata: TerminalHatasi | null;
};

export const EMIR_BASLANGIC: EmirDurumu = {
  sembol: 'BTC',
  marjMetni: '',
  tpMetni: '',
  slMetni: '',
  trailMetni: '',
  kotasyon: null,
  kotasyonAnahtari: null,
  kaldirac: null,
  asama: 'bos',
  clientKey: null,
  hata: null,
};

export type EmirOlayi =
  | { tur: 'SEMBOL'; sembol: string }
  | { tur: 'YAZ'; alan: 'marjMetni' | 'tpMetni' | 'slMetni' | 'trailMetni'; metin: string }
  | { tur: 'KOTASYON_GELDI'; anahtar: string; kotasyon: KotasyonDTO }
  | { tur: 'KOTASYON_DUSTU'; anahtar: string; hata: TerminalHatasi | null }
  | { tur: 'BAS'; yon: Taraf; clientKey: string; canli: boolean; servisAcik: boolean }
  | { tur: 'ACILDI'; clientKey: string }
  | { tur: 'REDDEDILDI'; clientKey: string; hata: TerminalHatasi };

/** Kotasyonu geçersiz kılan girdilerin anahtarı (iOS `kotasyonAnahtari`). */
export const kotasyonAnahtari = (d: EmirDurumu): string => `${d.sembol}|${d.marjMetni}`;

export const marj = (d: EmirDurumu): number | null => girdiSayisi(d.marjMetni);

/**
 * %10 · %25 · %50 · MAX teminatı (iOS `SKEmirPaneli.bakiyeUsd`): cüzdanın
 * `usdBalance`ı sunucunun `p1xBalance`ıdır (`wallet.wire.ts`; h.34: 100 P1X
 * = 1 $), teminat alanı USD. ÷100 olmadan teminat 100 KAT yazılırdı (RN-6
 * ölçümü). Kuruşa AŞAĞI; bakiye okunamazsa `null` (uydurma teminat yok).
 * Alan GİRDİDİR: binlik yok (K7), ondalık ayracı oyuncunun dili (KARAR 52 i;
 * iOS `girdiMetni`): EN `1000.00` · TR `1000,00` — `girdiSayisi` ikisini de okur.
 */
export const oranTeminati = (p1xBakiye: unknown, oran: number, dil: SayiDili): string | null => {
  if (p1xBakiye === null || p1xBakiye === undefined || p1xBakiye === '') return null;
  const usd = Number(p1xBakiye) / 100;
  if (!Number.isFinite(usd) || !Number.isFinite(oran)) return null;
  return (Math.floor(usd * oran * 100) / 100).toFixed(2).replace('.', AYRAC[dil].ondalik);
};

/** LONG/SHORT basılabilir mi (iOS `acik = canlı && servis açık && !meşgul`). */
export const tusAcik = (d: EmirDurumu, canli: boolean, servisAcik: boolean): boolean =>
  canli && servisAcik && d.asama === 'bos';

export function emirAzalt(d: EmirDurumu, o: EmirOlayi): EmirDurumu {
  switch (o.tur) {
    case 'SEMBOL':
      if (o.sembol === d.sembol) return d;
      return { ...d, sembol: o.sembol, kotasyon: null, kotasyonAnahtari: null };
    case 'YAZ': {
      const yeni = { ...d, [o.alan]: o.metin };
      // Teminat değişti: eski kotasyon artık bu girdinin sayısı değil.
      return o.alan === 'marjMetni' ? { ...yeni, kotasyon: null, kotasyonAnahtari: null } : yeni;
    }
    case 'KOTASYON_GELDI': {
      if (o.anahtar !== kotasyonAnahtari(d)) return d; // bayat cevap
      const m = marj(d);
      const kaldirac = o.kotasyon.leverage ?? (m && m > 0 ? o.kotasyon.size / m : d.kaldirac);
      // iOS: kotasyon gelince durum satırı temizlenir (yalnız açılış yolda değilse).
      return { ...d, kotasyon: o.kotasyon, kotasyonAnahtari: o.anahtar, kaldirac, hata: d.asama === 'bos' ? null : d.hata };
    }
    case 'KOTASYON_DUSTU':
      if (o.anahtar !== kotasyonAnahtari(d)) return d;
      return { ...d, kotasyon: null, kotasyonAnahtari: null, hata: o.hata ?? d.hata };
    case 'BAS': {
      const m = marj(d);
      if (d.asama !== 'bos') return d; // ikinci basış yutulur
      if (!m || !(m > 0)) return d;
      if (!o.canli || !o.servisAcik) return d; // tuş sönük; neden ekranda
      return { ...d, asama: 'gonderiliyor', clientKey: o.clientKey, hata: null };
    }
    case 'ACILDI':
      if (d.asama !== 'gonderiliyor' || o.clientKey !== d.clientKey) return d;
      return { ...d, asama: 'bos', clientKey: null, tpMetni: '', slMetni: '', trailMetni: '', hata: null };
    case 'REDDEDILDI':
      if (d.asama !== 'gonderiliyor' || o.clientKey !== d.clientKey) return d;
      return { ...d, asama: 'bos', clientKey: null, hata: o.hata };
  }
}

// ══ POZİSYON ══════════════════════════════════════════════════════════
export type KartAsamasi = 'acik' | 'tetikGonderiliyor' | 'kapatiliyor' | 'kayittanAliniyor';

export type KartDurumu = { asama: KartAsamasi; hata: TerminalHatasi | null; clientKey: string | null };

export type PozisyonDurumu = {
  pozisyonlar: PozisyonDTO[];
  kartlar: Record<string, KartDurumu>;
  islemler: KapaliIslemDTO[];
  /** Kapanan kaydın KARNE aşaması (kartın yerinde durur). */
  karne: KapaliIslemDTO | null;
};

export const POZISYON_BASLANGIC: PozisyonDurumu = { pozisyonlar: [], kartlar: {}, islemler: [], karne: null };

export type PozisyonOlayi =
  | { tur: 'LISTE'; pozisyonlar: PozisyonDTO[] }
  | { tur: 'KAYIT'; islemler: KapaliIslemDTO[] }
  | { tur: 'ACILDI'; pozisyon: PozisyonDTO }
  | { tur: 'TETIK'; id: string }
  | { tur: 'TETIK_TAMAM'; pozisyon: PozisyonDTO }
  | { tur: 'TETIK_HATA'; id: string; hata: TerminalHatasi }
  | { tur: 'KAPAT'; id: string; clientKey: string; canli: boolean }
  | { tur: 'KAPANDI'; id: string; kayit: KapaliIslemDTO }
  | { tur: 'KAPAT_HATA'; id: string; hata: TerminalHatasi }
  | { tur: 'KAYITTAN'; id: string; kayit: KapaliIslemDTO | null }
  | { tur: 'WS_KAPANIS'; kayit: KapaliIslemDTO }
  | { tur: 'KARNE_DUS' };

const kart = (d: PozisyonDurumu, id: string): KartDurumu => d.kartlar[id] ?? { asama: 'acik', hata: null, clientKey: null };

const kartYaz = (d: PozisyonDurumu, id: string, k: KartDurumu): PozisyonDurumu => ({ ...d, kartlar: { ...d.kartlar, [id]: k } });

const kartSil = (kartlar: Record<string, KartDurumu>, id: string) => {
  const kalan = { ...kartlar };
  delete kalan[id];
  return kalan;
};

/** Kayıt karneye çıkar: pozisyon listeden iner, kayıt satırların başına girer (tekrar yok). */
const karneyeCikar = (d: PozisyonDurumu, kayit: KapaliIslemDTO): PozisyonDurumu => ({
  pozisyonlar: d.pozisyonlar.filter(p => p.id !== kayit.id),
  kartlar: kartSil(d.kartlar, kayit.id),
  islemler: d.islemler.some(t => t.id === kayit.id) ? d.islemler : [kayit, ...d.islemler],
  karne: kayit,
});

/** CLOSE basılabilir mi (iOS `acik: d == .canli && !mesgul`). */
export const kapatAcik = (d: PozisyonDurumu, id: string, canli: boolean): boolean =>
  canli && kart(d, id).asama === 'acik';

export function pozisyonAzalt(d: PozisyonDurumu, o: PozisyonOlayi): PozisyonDurumu {
  switch (o.tur) {
    case 'LISTE': {
      // Sunucunun tek listesi doğrudur; yolda olan kartın aşaması korunur.
      const kartlar: Record<string, KartDurumu> = {};
      for (const p of o.pozisyonlar) if (d.kartlar[p.id]) kartlar[p.id] = d.kartlar[p.id];
      return { ...d, pozisyonlar: o.pozisyonlar, kartlar };
    }
    case 'KAYIT':
      return { ...d, islemler: o.islemler };
    case 'ACILDI':
      return {
        ...d,
        pozisyonlar: d.pozisyonlar.some(p => p.id === o.pozisyon.id) ? d.pozisyonlar : [o.pozisyon, ...d.pozisyonlar],
        karne: null, // yeni pozisyon: eski karne aşaması biter (iOS `ac` → sonKarne = nil)
      };
    case 'TETIK': {
      const k = kart(d, o.id);
      if (k.asama !== 'acik') return d;
      return kartYaz(d, o.id, { ...k, asama: 'tetikGonderiliyor', hata: null });
    }
    case 'TETIK_TAMAM':
      return {
        ...kartYaz(d, o.pozisyon.id, { asama: 'acik', hata: null, clientKey: null }),
        pozisyonlar: d.pozisyonlar.map(p => (p.id === o.pozisyon.id ? o.pozisyon : p)),
      };
    case 'TETIK_HATA': {
      if (!d.pozisyonlar.some(p => p.id === o.id)) return d;
      return kartYaz(d, o.id, { asama: 'acik', hata: o.hata, clientKey: null });
    }
    case 'KAPAT': {
      const k = kart(d, o.id);
      if (k.asama !== 'acik' || !o.canli) return d; // meşgulken ve OFFLINE'da basış yutulur
      if (!d.pozisyonlar.some(p => p.id === o.id && p.rulesVersion === 'SK_1')) return d;
      return kartYaz(d, o.id, { asama: 'kapatiliyor', hata: null, clientKey: o.clientKey });
    }
    case 'KAPANDI':
      return karneyeCikar(d, o.kayit);
    case 'KAPAT_HATA': {
      if (!d.kartlar[o.id]) return d;
      if (o.hata.tur === 'durumDegisti') return kartYaz(d, o.id, { ...kart(d, o.id), asama: 'kayittanAliniyor', hata: null });
      // PRICE_OFFLINE ve gerisi: pozisyon AÇIK kalır, neden kartta.
      return kartYaz(d, o.id, { asama: 'acik', hata: o.hata, clientKey: null });
    }
    case 'KAYITTAN':
      if (o.kayit) return karneyeCikar(d, o.kayit);
      // Kayıt bulunamadı: pozisyon yine de kapalı (sunucu öyle dedi) — listeden iner.
      return { ...d, pozisyonlar: d.pozisyonlar.filter(p => p.id !== o.id), kartlar: kartSil(d.kartlar, o.id) };
    case 'WS_KAPANIS':
      if (d.karne?.id === o.kayit.id) return d; // manuel cevap zaten koydu
      return karneyeCikar(d, o.kayit);
    case 'KARNE_DUS':
      return d.karne ? { ...d, karne: null } : d;
  }
}
