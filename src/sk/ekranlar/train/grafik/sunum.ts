/**
 * TRAIN GRAFİĞİ · saf sunum (R-B · Blok 573) — iOS `SKTrainGrafikSunum` (TRAIN-GRAFIK-SAF), `SKTrainIsaretSunum`
 * (TRAIN-ISARET-SAF), `SKTrainSembolGecisi`, `SKOlcekKapsami` (OLCEK-KAPSAM-SAF), `SKTrainDikeyKatmani.olc`,
 * `TradingChart.Hacim.renk`, `IstekGeriCekilme`, `SKTerminalHatasi.sinifla` (grafiğin yükleme notu) birebir.
 *
 * RN'siz, React'siz: `__tests__/grafik.test.tsx` bu işlevleri iOS nöbetlerinin elle yazılmış tablolarına
 * (`sk_train_grafik_544_guard.py` D · `olcek_kapsam_544b_guard.py` VAKALAR) `git show` ile çivili koşar.
 * Hesap yok (KARAR 61): yalnız biçim, kırpma, kıyas ve yerleşim.
 */

// ── Sabitler (iOS kaynağıyla çivili — test sayıları `SKTrainGrafigi*.swift` + `TradingChart.swift`ten okur) ──

/** Pilot `_canli.js` / P03 `drawChart`: kapanmış 39 + oluşan 1 (`SKTrainGrafigi.mumSayisi`). */
export const MUM_SAYISI = 40;
/** `frame(height: normalize(240))`. */
export const GRAFIK_YUKSEKLIGI = 240;
/** LWC zaman ekseni satırı + pay (`zamanEkseniPayi = normalizeHeight(32)`); bant/nokta/işaret bunun üstünde. */
export const ZAMAN_EKSENI_PAYI = 32;
/** Canlı tik ≤ 4 Hz (`SKFiyatGrafigi.tikAraligi = 0.25`). */
export const TIK_ARALIGI_MS = 250;
/** İşaret ▲/▼: fitil ucunun ötesi (`SKTrainIsaretKatmani.pay = 8`) · çizgi etiketi yüksekliği (`etiketYuksekligi = 18`). */
export const ISARET_PAYI = 8;
export const CIZGI_ETIKETI = 18;
/** Değme noktası ve karar noktası çapı (`.frame(width: 7, height: 7)`). */
export const NOKTA_CAPI = 7;
/** Dikey zaman çizgisi: 1 pt, kesik [3, 3]. */
export const DIKEY_KALINLIK = 1;
export const DIKEY_KESIK = [3, 3] as const;
/** OFFLINE: son görülen veri bu kadar görünür (`SKGrafikCanlilikKatmani.solukGorunurluk`). */
export const SOLUK_GORUNURLUK = 0.6;
/** OFFLINE satırının zemin kapsülü (`Color.rdlZemin.opacity(0.92)`). */
export const SATIR_ZEMINI = 0.92;
/** Hacim şeridi (`hacimSeridiniKur`): bindirme ölçeği alt %20 · ana ölçek alttan %25 boş · üst %10. */
export const HACIM_OLCEGI = { ust: 0.8, alt: 0 } as const;
export const ANA_OLCEK_HACIMLI = { ust: 0.1, alt: 0.25 } as const;
/** `TradingChart.Hacim.renk`: ortalamanın üstü %90 · altı/eşit ya da ortalama yok %45. */
export const HACIM_YUKSEK_ALFA = 0.9;
export const HACIM_DUSUK_ALFA = 0.45;

// ── Mum + tik (TRAIN-GRAFIK-SAF) ──────────────────────────────────────────

export type Mum = {
  acilis: number;
  open: number;
  high: number;
  low: number;
  close: number;
  hacim: number;
  kapanis: number;
};

export type Tik =
  | { tur: 'guncelle'; mum: Mum }
  | { tur: 'yeniMum'; mum: Mum }
  | { tur: 'yok' };

export type Konum = { y: number; yukseklik: number };

/** Gerçek gözlem: fiyat + an (ms). Terminalin `GercekNokta`sıyla aynı şekil. */
export type Gozlem = { fiyat: number; zaman: number };

/**
 * KARAR 97 «son görülen» (X150): zamanı KESİN bilinen en yeni GERÇEK gözlem — fiyat ve anı birlikte doğru.
 * Kaynaklar: canlı tik (ortak `beslemeSaati`: fiyat + tik anı; yeniden kurulumda yaşar) ve sunucu geçmişinin son
 * KAPANMIŞ mumu (close + closeTime). Oluşan mumun close'u kullanılmaz: anı bilinmez (Server önbelleği aralık/2 eski
 * olabilir) — eski kod onu «şimdi» damgasıyla yazıyordu, OFFLINE'da geçmiş yeniden gelince satır «6 sn önce» dedi,
 * gerçek son tik daha eskiydi (573 emülatörü). İkisinden zamanı yeni olan; ikisi de yoksa `null`.
 *
 * `yanit` SUNUCU YANITININ mumlarıdır (birleşik grafik dizisi değil) ve SON mumu hiç kaynak değildir (iOS 578 ölçümü):
 * önbellek anında Binance yanıtının son mumu her zaman oluşan mumdur; sınır geçince closeTime'ı geçmişe düşer ama
 * close'u hâlâ önbellek anının fiyatıdır («kapanmış» sanılıp «19s ago» dedi, fiyat 40 sn önceki). Sondan bir önceki
 * mum önbellek anında da kapanmıştı → close + closeTime kesin. Birleşik dizide tikten açılmış yerel mum ve yerel
 * kapanışla birleşmiş mum bulunur; onların close'u kapanış anında görülmemiş olabilir.
 */
export const sonGorulen = (
  tik: Gozlem | null,
  yanit: readonly Mum[],
  simdiMs: number,
): Gozlem | null => {
  let kapali: Mum | null = null;
  for (let i = yanit.length - 2; i >= 0; i--) {
    if (yanit[i].kapanis * 1000 <= simdiMs) {
      kapali = yanit[i];
      break;
    }
  }
  const g = kapali
    ? { fiyat: kapali.close, zaman: kapali.kapanis * 1000 }
    : null;
  if (!tik) return g;
  if (!g) return tik;
  return tik.zaman >= g.zaman ? tik : g;
};

/**
 * Yeniden istenen geçmişi elde olanla birleştirir (RN 573 · iOS 578 `SKTrainGrafikSunum.gecmisBirlestir` eşi).
 * Sunucunun klines önbelleği aralığın yarısı kadar eski olabilir (Server `klines.route`: «Redis TTL = aralık/2»).
 * Canlı tik yeni aralığın mumunu açıp geçmişi yeniden isteyince bayat yanıt o mumu silerdi; sonraki tik mumu yeniden
 * açar, yine ister — önbellek düşene dek (15m'de ≤ 7,5 dk) saniyede ~4 istek ve donmuş grafik (573 emülatörü).
 * Kural: yanıtın son mumundan YENİ yerel mumlar (yalnız canlı tikten doğmuş olabilirler) sona eklenir, pencere `n`.
 * Bayat yanıtın SON mumu önbellek anında oluşuyordu (iOS 578 bulgusu): aynı açılışlı yerel mumla birleşir — open
 * yanıtın, high en büyük, low en küçük, close YERELİN, hacim en büyük, kapanış anı yanıtın; yoksa kapanan mumun kapanışı
 * 7,5 dk'ya kadar eski fiyata geri sıçrardı. Yanıt güncelse (ek yok) aynen alınır — kapanan mum sunucunun kesin değeri.
 */
export const gecmisBirlestir = (
  yerel: Mum[],
  yeni: Mum[],
  n: number,
): Mum[] => {
  const sonYeni = yeni[yeni.length - 1];
  if (!sonYeni) return yeni;
  const ek = yerel.filter(m => m.acilis > sonYeni.acilis);
  if (!ek.length) return yeni;
  const birlesik = yeni.slice();
  for (let i = yerel.length - 1; i >= 0; i--) {
    const y = yerel[i];
    if (y.acilis !== sonYeni.acilis) continue;
    birlesik[birlesik.length - 1] = {
      ...sonYeni,
      high: Math.max(sonYeni.high, y.high),
      low: Math.min(sonYeni.low, y.low),
      close: y.close,
      hacim: Math.max(sonYeni.hacim, y.hacim),
    };
    break;
  }
  birlesik.push(...ek);
  return birlesik.length > n ? birlesik.slice(birlesik.length - n) : birlesik;
};

/** «15m» → 900 · «5m» → 300 · «1h» → 3600 · «1d» · «1w». Ay («1M») ve bozuk biçim → `null`. */
export const aralikSaniye = (a: string): number | null => {
  if (a.length < 2) return null;
  const birim = a[a.length - 1];
  const govde = a.slice(0, -1);
  // Swift `Int(String)`: yalnız isteğe bağlı işaret + rakam.
  if (!/^[+-]?\d+$/.test(govde)) return null;
  const n = Number(govde);
  if (!(n > 0)) return null;
  switch (birim) {
    case 'm':
      return n * 60;
    case 'h':
      return n * 3600;
    case 'd':
      return n * 86_400;
    case 'w':
      return n * 604_800;
    default:
      return null;
  }
};

/** Dersin `IV` sabiti → `/market/klines` aralığı; geçersizse `null` (istek kurulmaz). */
export const aralik = (deger: string | null | undefined): string | null =>
  typeof deger === 'string' && aralikSaniye(deger) !== null ? deger : null;

/** Server mumu (ms) → grafik mumu (s). Sonlu olmayan ya da fitili gövdeyi kapsamayan mum düşer. */
export const mum = (m: {
  openTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  closeTime: number;
}): Mum | null => {
  const v = [m.openTime, m.open, m.high, m.low, m.close, m.volume, m.closeTime];
  if (!v.every(x => typeof x === 'number' && Number.isFinite(x))) return null;
  if (
    !(m.volume >= 0) ||
    !(m.low > 0) ||
    !(m.high >= Math.max(m.open, m.close)) ||
    !(m.low <= Math.min(m.open, m.close))
  )
    return null;
  return {
    acilis: m.openTime / 1000,
    open: m.open,
    high: m.high,
    low: m.low,
    close: m.close,
    hacim: m.volume,
    kapanis: m.closeTime / 1000,
  };
};

/** Canlı tik: oluşan mumun aralığındaysa onu günceller, sonraki aralıktaysa yeni mum açar; geçmiş yok / eski tik → yok. */
export const tik = (
  son: Mum | null,
  fiyat: number,
  simdi: number,
  aralikSn: number,
): Tik => {
  if (
    !son ||
    !Number.isFinite(fiyat) ||
    !(fiyat > 0) ||
    !(aralikSn > 0) ||
    !(simdi >= son.acilis)
  )
    return { tur: 'yok' };
  if (simdi < son.acilis + aralikSn) {
    return {
      tur: 'guncelle',
      mum: {
        ...son,
        high: Math.max(son.high, fiyat),
        low: Math.min(son.low, fiyat),
        close: fiyat,
      },
    };
  }
  const bas = Math.floor(simdi / aralikSn) * aralikSn;
  return {
    tur: 'yeniMum',
    mum: {
      acilis: bas,
      open: fiyat,
      high: fiyat,
      low: fiyat,
      close: fiyat,
      hacim: 0,
      kapanis: bas + aralikSn - 0.001,
    },
  };
};

/** İki kenarın y'si → üst y + yükseklik (sıra fark etmez; en az 1). */
export const konum = (y1: number, y2: number): Konum => ({
  y: Math.min(y1, y2),
  yukseklik: Math.max(1, Math.abs(y1 - y2)),
});

/** Grafik alanına kırp; tümüyle dışarıdaysa `null`. */
export const kirp = (k: Konum, h: number): Konum | null => {
  const ust = Math.max(0, k.y);
  const alt = Math.min(h, k.y + k.yukseklik);
  if (!(h > 0) || !(alt > ust)) return null;
  return { y: ust, yukseklik: alt - ust };
};

export type Yon = 'ust' | 'alt';

/** Bant tümüyle alanın dışında mı, hangi yanda (pilot `up=bot<pad` · `dn=top>H-pad`). */
export const ekranDisi = (k: Konum, h: number): Yon | null => {
  if (!(h > 0)) return null;
  if (k.y + k.yukseklik <= 0) return 'ust';
  if (k.y >= h) return 'alt';
  return null;
};

/** Log fiyat ekseninde iki ölçülmüş uçtan aradaki fiyatın y'si (iOS K1 toplu ölçüm). */
export const logAra = (
  p: number,
  lo: number,
  yLo: number,
  hi: number,
  yHi: number,
): number | null => {
  if (
    !Number.isFinite(p) ||
    !(p > 0) ||
    !(lo > 0) ||
    !(hi > 0) ||
    !Number.isFinite(yLo) ||
    !Number.isFinite(yHi)
  )
    return null;
  if (hi === lo) return p === lo ? yLo : null;
  return (
    yLo +
    ((Math.log(p) - Math.log(lo)) / (Math.log(hi) - Math.log(lo))) * (yHi - yLo)
  );
};

/** `logAra`nın tersi — P04 sürükle-çiz: dokunuşun y'si → fiyat (motorun son ölçeğinden, köprüsüz). */
export const logFiyat = (
  y: number,
  lo: number,
  yLo: number,
  hi: number,
  yHi: number,
): number | null => {
  if (
    !Number.isFinite(y) ||
    !(lo > 0) ||
    !(hi > 0) ||
    !Number.isFinite(yLo) ||
    !Number.isFinite(yHi)
  )
    return null;
  if (hi === lo || yHi === yLo) return null;
  return Math.exp(
    Math.log(lo) + ((y - yLo) / (yHi - yLo)) * (Math.log(hi) - Math.log(lo)),
  );
};

/** Mum renkleri: yükselen veri · düşen zarar; OFFLINE ikisi de soluk (KARAR 97). */
export const renkler = (
  cevrimdisi: boolean,
  veri: string,
  zarar: string,
  soluk: string,
) =>
  cevrimdisi
    ? { yukselen: soluk, dusen: soluk }
    : { yukselen: veri, dusen: zarar };

// ── İşaret ▲/▼ + bant başlangıcı (TRAIN-ISARET-SAF) ───────────────────────

export type IsaretMumu = { acilis: number; high: number; low: number };

/** Açılışı `zamanSn` olan mumun fitil ucu (yukarı → high, aşağı → low); mum yoksa `null`. */
export const isaretFiyati = (
  zamanSn: number,
  yukari: boolean,
  mumlar: readonly IsaretMumu[],
): number | null => {
  const m = mumlar.find(x => x.acilis === zamanSn);
  return m ? (yukari ? m.high : m.low) : null;
};

export type BaslangicMumlari = { ilk: number; onceki: number | null };

/** Son `son` mumun ilki ve ondan önceki (açılış sn); mum yetmezse `null`. */
export const baslangicMumlari = (
  son: number,
  acilislar: readonly number[],
): BaslangicMumlari | null => {
  if (!(son > 0) || acilislar.length < son) return null;
  const i = acilislar.length - son;
  return { ilk: acilislar[i], onceki: i > 0 ? acilislar[i - 1] : null };
};

/** Sunucunun bar zamanını taşıyan mum ve öncekisi — eşitlikle (hesap yok); görünmüyorsa `null`. */
export const barMumlari = (
  bar: number,
  acilislar: readonly number[],
): BaslangicMumlari | null => {
  const i = acilislar.indexOf(bar);
  if (i < 0) return null;
  return { ilk: acilislar[i], onceki: i > 0 ? acilislar[i - 1] : null };
};

/** İşaretin y'si: fitil ucunun `pay` ötesi; bir fiyat çizgisinin etiketine binerse dışına itilir. */
export const isaretY = (
  uc: number,
  yukari: boolean,
  pay: number,
  cizgiler: readonly number[],
  etiket: number,
): number => {
  let y = yukari ? uc - pay : uc + pay;
  const yari = etiket / 2 + pay / 2;
  for (let n = 0; n < cizgiler.length; n++) {
    const c = cizgiler.find(z => Math.abs(z - y) < yari);
    if (c === undefined) break;
    y = yukari ? c - yari : c + yari;
  }
  return y;
};

/** Yüklenen anahtar şimdiki değilse mum YOK (sembol geçişinde eski seri yeni sembole yazılmaz). */
export const sembolGecisi = <T>(
  m: readonly T[],
  yukluAnahtar: string,
  anahtar: string,
): readonly T[] => (yukluAnahtar === anahtar ? m : []);

// ── Dikey zaman çizgisi (`SKTrainDikeyKatmani.olc`) ───────────────────────

/** An → mum açılışı + mum içi kesir (LWC yalnız açılışta konum verir; kesir komşu mumla yerleşir). */
export const dikeyAcilis = (
  zamanSn: number,
  aralikSn: number,
): { acilis: number; kesir: number } | null => {
  if (!(aralikSn > 0)) return null;
  const acilis = Math.floor(zamanSn / aralikSn) * aralikSn;
  return { acilis, kesir: (zamanSn - acilis) / aralikSn };
};

export const dikeyX = (x0: number, x1: number | null, kesir: number): number =>
  x1 === null ? x0 : x0 + (x1 - x0) * kesir;

// ── Ölçek kapsamı (OLCEK-KAPSAM-SAF) ──────────────────────────────────────

/** Çizgilerin aralığı; sonlu ve pozitif fiyat yoksa `null` (log ölçek 0/eksi taşımaz). */
export const olcekAraligi = (
  fiyatlar: readonly number[],
): { alt: number; ust: number } | null => {
  const g = fiyatlar.filter(f => Number.isFinite(f) && f > 0);
  if (!g.length) return null;
  return { alt: Math.min(...g), ust: Math.max(...g) };
};

// ── Hacim rengi (`TradingChart.Hacim.renk`) ───────────────────────────────

/** Yalnız sunucunun ortalamasıyla KIYAS (hesap değil). */
export const hacimYuksek = (hacim: number, ortalama: number | null): boolean =>
  ortalama !== null && hacim > ortalama;

// ── İstek geri çekilmesi (`IstekGeriCekilme` + `WSGeriCekilme`) ──────────

export type IstekSonucu = 'dolu' | 'bos' | 'hata' | 'sinirli' | 'kalici';

/** `WSGeriCekilme.taban` / `tavan` (sn). */
export const GERI_CEKILME = { taban: 1, tavan: 30 } as const;

/** `WSGeriCekilme.gecikme(deneme:tavan:)`: tabanın 2^(deneme−1) katı (üs ≤ 20), tavanda durur. */
const wsGecikme = (deneme: number, tavan: number): number =>
  Math.min(
    tavan,
    GERI_CEKILME.taban * 2 ** Math.min(Math.max(1, deneme) - 1, 20),
  );

/** Sonraki denemeye kadar (sn): sınırlıda tavan; yarısı sabit, yarısı rastgele (eşzamanlı sel olmasın). */
export const gecikme = (
  deneme: number,
  sinirli: boolean,
  rastgele: number,
): number => {
  const d = sinirli
    ? GERI_CEKILME.tavan
    : wsGecikme(deneme, GERI_CEKILME.tavan);
  const r = Number.isFinite(rastgele) ? Math.min(Math.max(rastgele, 0), 1) : 0;
  return d / 2 + (d / 2) * r;
};

/** `dolu`/`kalici` döngüyü bitirir; `bos`/`hata`/`sinirli` geri çekilip yeniden sorar. */
export const yenidenSorulur = (s: IstekSonucu): boolean =>
  s === 'bos' || s === 'hata' || s === 'sinirli';

// ── Yükleme notu (`SKTerminalHatasi.sinifla` → `metinAnahtari`, grafiğin okuduğu dallar) ──

export type GrafikNotu =
  | 'hesapGerekli'
  | 'kaynakYok'
  | 'modulKapali'
  | 'sinirli'
  | 'istekReddi'
  | 'ulasilamadi';

/** RN piyasa istemcisinin hatası (`PiyasaIstekHatasi {tur, durum}`) → iOS'un grafik notu. */
export const notSinifla = (e: unknown): GrafikNotu => {
  const h = e as { tur?: unknown; durum?: unknown } | null | undefined;
  if (h?.tur === 'hesapGerekli') return 'hesapGerekli';
  const d = typeof h?.durum === 'number' ? h.durum : null;
  if (d === null) return 'ulasilamadi';
  if (d === 401) return 'hesapGerekli';
  if (d === 503) return 'kaynakYok';
  if (d === 404) return 'modulKapali';
  if (d === 429) return 'sinirli';
  if (d >= 400 && d <= 499) return 'istekReddi';
  return 'ulasilamadi';
};

/** iOS `SKTerminalHatasi.metinAnahtari` (yeni anahtar yok). */
export const NOT_ANAHTARI: Record<GrafikNotu, string> = {
  hesapGerekli: 'sk.paket.hata.hesap',
  kaynakYok: 'sk.terminal.hata.kaynak',
  modulKapali: 'sk.terminal.kapali',
  sinirli: 'errors.backend.rateLimited',
  istekReddi: 'errors.http.badRequest',
  ulasilamadi: 'sk.terminal.hata.ag',
};

/** Hata → döngü sonucu: 429 sınırlı; hesap ve 4xx kalıcı (yeniden sormak seli büyütür); gerisi hata. */
export const notSonucu = (n: GrafikNotu): IstekSonucu => {
  if (n === 'sinirli') return 'sinirli';
  return n === 'hesapGerekli' || n === 'istekReddi' ? 'kalici' : 'hata';
};
