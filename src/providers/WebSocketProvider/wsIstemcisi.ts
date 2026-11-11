/**
 * WS İSTEMCİ ÇEKİRDEĞİ — React'siz, saatsiz, test edilebilir (A-2).
 *
 * 1.3'teki üç kusuru kapatır (ANDROID-MIMARI-NOTU §1.1, §5 B2):
 *  1. Sabit 3 sn yeniden bağlanma ve 4000'in listede olmaması: ikinci cihaz
 *     girişinde iki telefon birbirini sonsuza dek düşürüyordu (sunucu yeni
 *     bağlantıda eskisine `sessionReplaced` + close(4000) yollar). Artık
 *     `sessionReplaced`/4000 sonrası KENDİLİĞİNDEN bağlanılmaz; yalnız insan
 *     eylemi (uygulamayı öne getirmek, ağ dönüşü) yeniden bağlar.
 *  2. `reauthRequired` hiç dinlenmiyordu: sunucu 15 sn sonra 4001 ile
 *     kapatıyordu. Artık taze token alınıp `refreshAuth` gider.
 *  3. Pes etmek yok: iOS A1 kusuru (5 denemeden sonra kalıcı ÇEVRİMDIŞI)
 *     burada doğmaz; gecikme üstel büyür, 30 sn'de sabitlenir, deneme sürer.
 */
import { GidenTip, KAPANIS } from './mesajSeti';
import { wsBaglantiAdresi } from './wsAdresi';

export type SoketBenzeri = {
  readyState: number;
  send: (veri: string) => void;
  close: (kod?: number, sebep?: string) => void;
  onopen: ((e?: unknown) => void) | null;
  onclose: ((e: { code: number; reason?: string }) => void) | null;
  onerror: ((e: unknown) => void) | null;
  onmessage: ((e: { data: unknown }) => void) | null;
};

export type IstemciDurumu =
  | 'adres_yok'
  | 'kapali'
  | 'baglaniyor'
  | 'acik'
  | 'devredildi';

export type GelenMesaj = { type: string; payload?: any };
export type GidenMesaj = { type: GidenTip; payload?: unknown };

export type Bagimliliklar = {
  soketKur: (adres: string) => SoketBenzeri;
  /** `zorla` = önbelleği atla, Firebase'den taze token iste. */
  tokenAl: (zorla: boolean) => Promise<string | null>;
  zamanla: (fn: () => void, ms: number) => unknown;
  iptal: (tutamak: unknown) => void;
  rastgele: () => number;
  gunluk?: (olay: string, veri?: Record<string, unknown>) => void;
};

const ACIK = 1;
const BAGLANIYOR = 0;

export const GECIKME_TABAN_MS = 1_000;
export const GECIKME_TAVAN_MS = 30_000;

/** n. deneme için bekleme: 1, 2, 4, … 30 sn; ±%20 sarsıntı (sürü etkisi). */
export function yenidenBaglanmaGecikmesi(deneme: number, rastgele: number): number {
  const ham = Math.min(GECIKME_TAVAN_MS, GECIKME_TABAN_MS * 2 ** Math.max(0, deneme));
  const sarsinti = 0.8 + 0.4 * Math.min(1, Math.max(0, rastgele));
  return Math.round(ham * sarsinti);
}

export class WsIstemcisi {
  private soket: SoketBenzeri | null = null;
  private token: string | null = null;
  private deneme = 0;
  private bekleyen: unknown = null;
  private devredildi = false;
  private kapatildi = false;
  private _durum: IstemciDurumu;
  private readonly dinleyiciler = new Set<(m: GelenMesaj) => void>();
  private readonly durumDinleyicileri = new Set<(d: IstemciDurumu) => void>();

  constructor(
    private readonly taban: string | null,
    private readonly b: Bagimliliklar,
  ) {
    this._durum = taban ? 'kapali' : 'adres_yok';
  }

  get durum(): IstemciDurumu {
    return this._durum;
  }

  dinle(fn: (m: GelenMesaj) => void): () => void {
    this.dinleyiciler.add(fn);
    return () => this.dinleyiciler.delete(fn);
  }

  durumDinle(fn: (d: IstemciDurumu) => void): () => void {
    this.durumDinleyicileri.add(fn);
    return () => this.durumDinleyicileri.delete(fn);
  }

  /**
   * Açık mı? (X114-D4-5 LFA vuruş kutusu) — abone olunca ÖNCE bugünkü gerçek durum bildirilir,
   * sonra her değişim. Bugünkü durum atlanırsa soket zaten açıkken kurulan dinleyici «kopuk» sanır
   * ve vuruşlar sonsuza dek kuyrukta kalır. `acik` yalnız `onopen`da yazılır.
   */
  baglantiDinle(fn: (acik: boolean) => void): () => void {
    fn(this.durum === 'acik');
    return this.durumDinle(d => fn(d === 'acik'));
  }

  /** Token geldi ya da değişti. Açık sokette `refreshAuth`, yoksa bağlan. */
  tokenDegisti(token: string | null): void {
    const onceki = this.token;
    this.token = token;
    if (!token) return;
    if (this.soket?.readyState === ACIK) {
      if (token !== onceki) this.gonder({ type: 'refreshAuth', payload: { token } });
      return;
    }
    if (this.devredildi) return; // başka cihaz aldı: insan eylemi bekle
    this.baglan();
  }

  /** İnsan eylemi (öne gelme, ağ dönüşü, elle "yeniden dene"). */
  eylemleYenidenBaglan(): void {
    this.devredildi = false;
    this.deneme = 0;
    if (this.soket && this.soket.readyState <= ACIK) return;
    this.baglan();
  }

  /** Eski soketi kapatıp sıfırdan bağlanır (NetworkBarrier kurtarması). */
  zorlaYenidenBaglan(): void {
    this.devredildi = false;
    this.deneme = 0;
    this.soketiBirak(KAPANIS.normal);
    this.baglan();
  }

  gonder(mesaj: GidenMesaj): boolean {
    if (this.soket?.readyState !== ACIK) return false;
    try {
      this.soket.send(JSON.stringify(mesaj));
      return true;
    } catch {
      return false;
    }
  }

  kapat(): void {
    this.kapatildi = true;
    this.zamanlayiciyiIptal();
    this.soketiBirak(KAPANIS.normal);
    this.durumYaz(this.taban ? 'kapali' : 'adres_yok');
  }

  private baglan(): void {
    if (this.kapatildi || !this.taban || !this.token) return;
    if (this.soket && this.soket.readyState <= ACIK) return; // CONNECTING|OPEN
    this.zamanlayiciyiIptal();

    const soket = this.b.soketKur(wsBaglantiAdresi(this.taban, this.token));
    this.soket = soket;
    this.durumYaz('baglaniyor');

    soket.onopen = () => {
      if (this.soket !== soket) return;
      this.deneme = 0;
      this.durumYaz('acik');
      this.b.gunluk?.('ws.acik');
    };
    soket.onmessage = e => {
      if (this.soket !== soket) return;
      this.mesajIsle(e.data);
    };
    soket.onerror = () => {
      this.b.gunluk?.('ws.hata');
    };
    soket.onclose = e => {
      if (this.soket !== soket) return; // bilerek bırakılmış eski soket
      this.soket = null;
      this.kapanisIsle(e.code);
    };
  }

  private mesajIsle(ham: unknown): void {
    if (typeof ham !== 'string') return;
    let mesaj: unknown;
    try {
      mesaj = JSON.parse(ham);
    } catch {
      this.b.gunluk?.('ws.ayristirma_hatasi');
      return;
    }
    if (!mesaj || typeof mesaj !== 'object') return;
    const m = mesaj as GelenMesaj;
    if (typeof m.type !== 'string') return;

    if (m.type === 'sessionReplaced') {
      this.devredildi = true;
      this.b.gunluk?.('ws.devredildi');
    } else if (m.type === 'reauthRequired') {
      this.yetkiyiTazele();
    }
    this.dinleyiciler.forEach(fn => fn(m));
  }

  private yetkiyiTazele(): void {
    this.b
      .tokenAl(true)
      .then(taze => {
        if (!taze) return;
        this.token = taze;
        this.gonder({ type: 'refreshAuth', payload: { token: taze } });
      })
      .catch(() => this.b.gunluk?.('ws.token_tazelenemedi'));
  }

  private kapanisIsle(kod: number): void {
    this.b.gunluk?.('ws.kapandi', { kod });
    if (this.kapatildi) {
      this.durumYaz('kapali');
      return;
    }
    if (this.devredildi || kod === KAPANIS.devredildi) {
      this.devredildi = true;
      this.durumYaz('devredildi');
      return;
    }
    this.durumYaz('kapali');
    if (kod === KAPANIS.normal || kod === KAPANIS.kimlikYok || kod === KAPANIS.kimlikUyusmaz) {
      return; // token değişimi (tokenDegisti) ya da insan eylemi bağlar
    }
    if (kod === KAPANIS.yetkiDoldu) {
      this.tazeTokenlaBekleVeBaglan();
      return;
    }
    this.bekleVeBaglan();
  }

  private tazeTokenlaBekleVeBaglan(): void {
    this.b
      .tokenAl(true)
      .then(taze => {
        if (taze) this.token = taze;
        this.bekleVeBaglan();
      })
      .catch(() => this.bekleVeBaglan());
  }

  private bekleVeBaglan(): void {
    this.zamanlayiciyiIptal();
    const ms = yenidenBaglanmaGecikmesi(this.deneme, this.b.rastgele());
    this.deneme += 1;
    this.bekleyen = this.b.zamanla(() => {
      this.bekleyen = null;
      this.baglan();
    }, ms);
  }

  private zamanlayiciyiIptal(): void {
    if (this.bekleyen !== null) {
      this.b.iptal(this.bekleyen);
      this.bekleyen = null;
    }
  }

  private soketiBirak(kod: number): void {
    const s = this.soket;
    this.soket = null;
    if (!s) return;
    s.onopen = s.onmessage = s.onerror = null;
    s.onclose = null;
    try {
      if (s.readyState === ACIK || s.readyState === BAGLANIYOR) s.close(kod);
    } catch {
      // zaten kapanıyor
    }
  }

  private durumYaz(d: IstemciDurumu): void {
    if (this._durum === d) return;
    this._durum = d;
    this.durumDinleyicileri.forEach(fn => fn(d));
  }
}
