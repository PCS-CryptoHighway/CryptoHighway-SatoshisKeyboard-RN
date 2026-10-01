/**
 * Terminalin CANLI FİYAT OKUMASI (A-9; iOS `SKTerminalBesleme.swift`).
 *
 * Yapraklar (piyasa kartı, grafik başlığı, kotasyon, pozisyon kartı, klavye)
 * fiyatı BURADAN okur; kök okumaz (kök yaprak kuralı, M1-D notu §6).
 *
 * ═══ ÜÇ HÂL, TEK SAYI (§4.5) ═══════════════════════════════════════════
 *   OFFLINE     adres yok · soket kapalı/devredildi · son tik > 5 s ·
 *               bağlanma > 8 s ve tik yok
 *   CONNECTING  soket bağlanıyor/bağlı ama bu sembolden henüz tik yok (≤ 8 s)
 *   LIVE        soket bağlı + bu sembolden ≤ 5 s'lik tik
 * Terminal 5 s'yi kullanır, A-2'nin fiyat deposunun 15 s'ini DEĞİL: §4.5
 * "prototipin 15 s'i düşer, iki taraf tek sayı" — sunucu da 5 s'den eski
 * tikle para yolunu açmaz (`TAZE_MS`). Depo değişmez; terminal yalnız
 * depodan gelen her tikin ANINI ve FİYATINI kendi saatine yazar.
 *
 * OFFLINE'da son görülen fiyat "son görülen · N s" etiketiyle DURUR; hiç tik
 * gelmediyse "—" (uydurma yok, yedek fiyat yok — kaynak izi FK6JTC1W).
 */
import { useEffect, useState } from 'react';
import { fiyatDeposu } from '../../providers/Price/fiyatDeposu';
import { tabanSembol } from '../../providers/Price/sembol';
import type { IstemciDurumu } from '../../providers/WebSocketProvider/wsIstemcisi';

/** iOS `SKTerminalTazelik` — üç sayı, tek yer. */
export const TAZELIK = {
  /** Son tik bu kadardan eskiyse OFFLINE (Server `TAZE_MS`). */
  tazeMs: 5_000,
  /** Bağlanma bu kadar sürüp tik gelmediyse OFFLINE ("up to 8 s", §9 D8). */
  baglanmaMs: 8_000,
  /** Hâlin yeniden ölçülme kadansı (kare değil saniye). */
  denetimMs: 1_000,
} as const;

export type BeslemeHali = 'canli' | 'baglaniyor' | 'cevrimdisi';

/** Saf hâl hesabı (iOS `SKTerminalBesleme.durum`). */
export function beslemeHali(g: {
  adresVar: boolean;
  soket: IstemciDurumu;
  sonTikYasiMs: number | null;
  baglanmaSuresiMs: number | null;
}): BeslemeHali {
  if (!g.adresVar) return 'cevrimdisi';
  if (g.soket !== 'acik' && g.soket !== 'baglaniyor') return 'cevrimdisi';
  if (g.sonTikYasiMs !== null) return g.sonTikYasiMs > TAZELIK.tazeMs ? 'cevrimdisi' : 'canli';
  if (g.baglanmaSuresiMs !== null && g.baglanmaSuresiMs > TAZELIK.baglanmaMs) return 'cevrimdisi';
  return 'baglaniyor';
}

// ── Terminalin saati (modül tekili; iOS `SKTerminalBeslemeSaati.ortak`) ──
type Tik = { fiyat: number; zaman: number };

export const TERMINAL_SEMBOLLERI = ['BTC', 'ETH', 'SOL', 'JUP'] as const;

const sonTik = new Map<string, Tik>();
let baglanmaBaslangici: number | null = null;
let sonSoket: IstemciDurumu = 'kapali';

/**
 * Depodan gelen anı terminal saatine yazar. Kalıcı abonelik YOK (deponun
 * denetim zamanlayıcısı terminal kapalıyken de dönerdi): yapraklar açıkken
 * her commit yazılır; açılışta deponun elindeki canlı an tohumlanır.
 */
const aniYaz = (s: string, ani: { fiyat: number | null; zaman: number | null }) => {
  if (ani.fiyat === null || ani.zaman === null) return;
  const onceki = sonTik.get(s);
  if (!onceki || ani.zaman >= onceki.zaman) sonTik.set(s, { fiyat: ani.fiyat, zaman: ani.zaman });
};

export const beslemeSaati = {
  /** WS durumu değişti (kökün tek efekti çağırır). */
  soketDegisti(d: IstemciDurumu, simdi = Date.now()) {
    sonSoket = d;
    if (d === 'baglaniyor' || d === 'acik') {
      if (baglanmaBaslangici === null) baglanmaBaslangici = simdi;
    } else {
      baglanmaBaslangici = null;
    }
  },
  /** Testler ve depo dışı kaynak için: elle tik. */
  tik(sembol: string, fiyat: number, zaman = Date.now()) {
    const s = tabanSembol(sembol);
    if (s && Number.isFinite(fiyat) && fiyat > 0) sonTik.set(s, { fiyat, zaman });
  },
  son(sembol: string): Tik | null {
    return sonTik.get(tabanSembol(sembol) ?? '') ?? null;
  },
  oku(sembol: string, adresVar: boolean, simdi = Date.now()) {
    const t = this.son(sembol);
    const yas = t ? Math.max(0, simdi - t.zaman) : null;
    const hal = beslemeHali({
      adresVar,
      soket: sonSoket,
      sonTikYasiMs: yas,
      baglanmaSuresiMs: baglanmaBaslangici === null ? null : simdi - baglanmaBaslangici,
    });
    return { hal, fiyat: t?.fiyat ?? null, yasMs: yas };
  },
  /** Testler: saati sıfırla. */
  sifirla() {
    sonTik.clear();
    baglanmaBaslangici = null;
    sonSoket = 'kapali';
  },
};

export type BeslemeOkumasi = { hal: BeslemeHali; fiyat: number | null; yasMs: number | null };

/**
 * Yaprakların ortak okuması. Yeniden çizim: bu sembolden yeni tik geldiğinde
 * (depo kare başına bir kez yayınlar) ve saniyede bir hâl denetimi — LIVE
 * → OFFLINE geçişi tik gelmeden de görünür.
 */
export function useBesleme(sembol: string, adresVar: boolean): BeslemeOkumasi {
  const [okuma, setOkuma] = useState<BeslemeOkumasi>(() => beslemeSaati.oku(sembol, adresVar));
  useEffect(() => {
    const yenile = () =>
      setOkuma(onceki => {
        const yeni = beslemeSaati.oku(sembol, adresVar);
        return onceki.hal === yeni.hal && onceki.fiyat === yeni.fiyat && Math.floor((onceki.yasMs ?? -1) / 1000) === Math.floor((yeni.yasMs ?? -1) / 1000)
          ? onceki
          : yeni;
      });
    const s = tabanSembol(sembol) ?? '';
    aniYaz(s, fiyatDeposu.oku(s));
    yenile();
    const birak = fiyatDeposu.abone(sembol, ani => {
      aniYaz(s, ani);
      yenile();
    });
    const saat = setInterval(yenile, TAZELIK.denetimMs);
    return () => {
      birak();
      clearInterval(saat);
    };
  }, [sembol, adresVar]);
  return okuma;
}
