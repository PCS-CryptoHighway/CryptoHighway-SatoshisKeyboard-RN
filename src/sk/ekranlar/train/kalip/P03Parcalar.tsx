/**
 * TRAIN · P03 parçaları (R-3) — iOS `SKP03Parcalari.swift` (Brif 549) + `SKKalipKarnesi` P03 bölümü (`SKP03Karnesi`), iOS 8c359da5.
 *
 * P03 «Kırılım: gerçek mi, sahte mi?» dersinin izleme yüzeyi (pilot `P03-T014` :17-38 · :701-732 `renderK2` · :843-854 kare 5):
 *  · SEMBOL SEKMELERİ (`SkSekmeler`, R-F) — «BREAK ↑» · «SCORING n/5» · «OUTSIDE ↑» · «↑0.12 ↓0.30».
 *  · İZLEME IZGARASI — sembol başına satır + «ROUND · next break · n/5».
 *  · BEKLEME GÖVDESİ — «Waiting for a break» + soluk süre rozeti · ÜSTE ↑ / ALTA ↓ · ızgara; `p03Izleme` null → OFFLINE tek satır.
 *  · FİYAT ÜÇLÜSÜ · HACİM SATIRI · TUR SONU ÜÇLÜSÜ · P03 karne bölümü.
 *
 * HESAP YOK (§3.11 · KARAR 61 · KARAR 146): aralık, fiyat, uzaklık (yüzde + fiyat), hâl, puanlanan mum, olay mumu sunucunun
 * `p03Izleme`sinden; üçlü ve defter sunucunun `cagriKarnesi`nden. İstemci yalnız biçimler ve rolü seçer. Saf katman React'sız
 * (`p03Sunum` bölümü); test iOS nöbet fikstürü `sk_p03_parcalari_549_fikstur.json`in kendi tablolarını birebir koşar.
 * SES: yok (pilotta sekme/ızgara sessiz; plan §3.3). Çubuk geçişi `SkOlcekCubugu`nun kendi kuralı.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkRozet, SkYuzeyDurumu } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../ekran/tema';
import { fiyatBasamagi, fiyatDolar, sayiMetni, seciliParaDili, yuzdeSabit, type SayiDili } from '../../../sayi/sayi';
import { t, tf } from '../dil';
import { para, pnl, pnlRolu } from '../bicim';
import { gecen, kisaAd } from '../defter/sunum';
import { SkSekmeler } from '../parcalar/SkSekmeler';
import { KarneSatiri } from '../karne/TrainKarne';
import type { KalipKarnesiProps } from '../karne/kalipKarnesi';
import type { P03IzlemeSatiri } from '../sozlesme/sunucu';
import type { HamNesne } from '../tipler';

// ═══ Saf sunum (iOS `SKP03Sunum`, P03-SAF:BAS…SON) ═══════════════════════════

/** Sunucunun `p03Izleme` satırı (iOS `SKP03Sunum.Satir`). */
export type P03Satir = {
  sembol: string;
  ust: number;
  alt: number;
  /** Sunucunun canlı fiyatı — uzaklığın dolar hanesi bu fiyatın hanesidir (pilot `px`). */
  fiyat: number;
  yukariYuzde: number;
  yukariFiyat: number;
  asagiYuzde: number;
  asagiFiyat: number;
  /** `izliyor` · `kirilim` · `puanlaniyor` · `disarida`; bilinmeyen izliyor gibi çizilir (iOS `default`). */
  hal: string;
  disariYon: number | null;
  puanlanan: number | null;
  puanMumu: number;
  olayMumuMs: number | null;
};
/** Seferin bitmemiş çağrısı (sunucunun `karar.yon` · `gorunurDurum.secim`). */
export type P03Tur = { sembol: string; yon: number | null; secim: string | null };
export type P03Rol = 'soluk' | 'amber' | 'veri' | 'metin' | 'zarar';

export const satir = (s: P03IzlemeSatiri): P03Satir => ({
  sembol: s.sembol, ust: s.ust, alt: s.alt, fiyat: s.fiyat, yukariYuzde: s.yukariUzaklik.yuzde, yukariFiyat: s.yukariUzaklik.fiyat,
  asagiYuzde: s.asagiUzaklik.yuzde, asagiFiyat: s.asagiUzaklik.fiyat, hal: s.hal, disariYon: s.disariYon, puanlanan: s.puanlanan,
  puanMumu: s.puanMumu, olayMumuMs: s.olayMumuMs,
});

/** «BTCUSDT» → «BTC» (pilot `base`): yalnız sondaki USDT düşer. Tek ev `defter/sunum.kisaAd`. */
export const kisa = kisaAd;

/** Yön oku (pilot `dirL`): 1 → ↑ · −1 → ↓ · yok → "". */
export const ok = (yon: number | null | undefined): string => (yon === 1 ? '↑' : yon === -1 ? '↓' : '');

/** İşaretsiz yüzde (pilot `CK.yuzde`): EN `0.12%` · TR `%0,12`. */
export const yuzde = (p: number, hane: number, dil: SayiDili): string => (Number.isFinite(p) ? yuzdeSabit(Math.abs(p), dil, hane) : '—');

const tam = (n: number, dil: SayiDili): string => sayiMetni(n, dil, { min: 0, max: 0 });
/** «n/m» — puanlanan mum yoksa «—/m». */
export const sayac = (n: number | null, m: number, dil: SayiDili): string => `${n === null ? '—' : tam(n, dil)}/${tam(m, dil)}`;

export type Sekme =
  | { tur: 'kirilim'; ok: string }
  | { tur: 'puan'; sayac: string }
  | { tur: 'disarida'; ok: string }
  | { tur: 'uzaklik'; metin: string };

/** Sekme sözü (pilot :702-710). */
export const sekme = (s: P03Satir, tur: P03Tur | null, dil: SayiDili): Sekme => {
  switch (s.hal) {
    case 'kirilim': return { tur: 'kirilim', ok: ok(tur?.yon) };
    case 'puanlaniyor': return { tur: 'puan', sayac: sayac(s.puanlanan, s.puanMumu, dil) };
    case 'disarida': return { tur: 'disarida', ok: ok(s.disariYon) };
    default: {
      const iki = (x: number) => sayiMetni(x, dil, { min: 2, max: 2 });
      return { tur: 'uzaklik', metin: `↑${iki(s.yukariYuzde)} ↓${iki(s.asagiYuzde)}` };
    }
  }
};
/** Karar/puan/dışarıda amber · izliyor veri. */
export const sekmeRolu = (s: Sekme): P03Rol => (s.tur === 'uzaklik' ? 'veri' : 'amber');

export type Izleme =
  | { tur: 'izliyor'; deger: string }
  | { tur: 'kirilim'; ok: string }
  | { tur: 'puanlaniyor'; ok: string; secim: string | null; sayac: string }
  | { tur: 'disarida'; ok: string };

/** İzleme ızgarasının satırı (pilot :724-730). */
export const izleme = (s: P03Satir, tur: P03Tur | null, dil: SayiDili): Izleme => {
  switch (s.hal) {
    case 'kirilim': return { tur: 'kirilim', ok: ok(tur?.yon) };
    case 'puanlaniyor': return { tur: 'puanlaniyor', ok: ok(tur?.yon), secim: tur?.secim ?? null, sayac: sayac(s.puanlanan, s.puanMumu, dil) };
    case 'disarida': return { tur: 'disarida', ok: ok(s.disariYon) };
    default: return { tur: 'izliyor', deger: `↑${yuzde(s.yukariYuzde, 2, dil)} ↓${yuzde(s.asagiYuzde, 2, dil)}` };
  }
};
/** (söz, değer) rolleri — izliyor soluk/veri · kırılım amber · puanlanıyor amber/metin · dışarıda amber/veri. */
export const izlemeRolu = (i: Izleme): { soz: P03Rol; deger: P03Rol } => {
  switch (i.tur) {
    case 'izliyor': return { soz: 'soluk', deger: 'veri' };
    case 'kirilim': return { soz: 'amber', deger: 'amber' };
    case 'puanlaniyor': return { soz: 'amber', deger: 'metin' };
    case 'disarida': return { soz: 'amber', deger: 'veri' };
  }
};

/** Sıradaki kırılımın turdaki yeri: (sayılan mod ROUND) + 1 «n/ROUND» (pilot `next=(idx%ROUND)+1`); ROUND yoksa «—». */
export const siradaki = (sayilan: number, turBoyu: number | null, dil: SayiDili): string => {
  if (turBoyu === null || !(turBoyu > 0)) return '—';
  return sayac((Math.max(0, sayilan) % turBoyu) + 1, turBoyu, dil);
};

/**
 * Sınıra uzaklık: içerideyse «0.123% · $164.00»; sınırın ötesindeyse yalnız yüzde (çağıran «outside by» sözüyle sarar).
 * Dolar farkının hanesi SEMBOLÜN fiyatının hanesidir (`fiyatBasamagi(referans)`): TR «$164,00», «$164,000» değil.
 */
export const uzaklik = (p: number, f: number, referans: number, dil: SayiDili): { disarida: boolean; metin: string } => {
  if (p < 0) return { disarida: true, metin: yuzde(p, 3, dil) };
  const b = fiyatBasamagi(referans);
  return { disarida: false, metin: `${yuzde(p, 3, dil)} · $${sayiMetni(Math.abs(f), dil, { min: b, max: b })}` };
};

/** Kalan saniye (yukarı yuvarlı) ÷ `CALL_S`, 0…1. Bitiş ya da sabit yoksa `null` (boş çubuk; uydurma oran yok). */
export const sayacOrani = (kalanSn: number | null, cagriSn: number | null): number | null => {
  if (kalanSn === null || cagriSn === null || !Number.isFinite(kalanSn) || !Number.isFinite(cagriSn) || !(cagriSn > 0)) return null;
  return Math.min(1, Math.max(0, Math.ceil(Math.max(0, kalanSn)) / cagriSn));
};

/** KARAR 145 iki renk: karar bekleniyor amber ● · piyasa bekleniyor soluk. */
export const bekliyorRolu = (kararBekliyor: boolean): P03Rol => (kararBekliyor ? 'amber' : 'soluk');
/** Karar bekleniyor: tur BEKLIYOR VE sunucu seçim yazmamış (BEKLE kapanışı / süresi dolmuş YOK piyasayı bekler → soluk). */
export const kararBekliyorMu = (bekliyor: boolean, secim: string | null): boolean => bekliyor && secim === null;

/** Bekleme başı (ms): son çağrının bitişi (karar anı, yoksa son karar anı); çağrı yoksa seferin açılışı. */
export const beklemeBasiMs = (cagriBitisleri: readonly number[], seferAcildiMs: number | null): number | null => {
  const adaylar = [...cagriBitisleri.filter(Number.isFinite), ...(seferAcildiMs === null ? [] : [seferAcildiMs])];
  return adaylar.length ? Math.max(...adaylar) : null;
};
export const beklemeMetni = (basMs: number | null, simdiMs: number): string | null => {
  if (basMs === null || !Number.isFinite(basMs) || !Number.isFinite(simdiMs)) return null;
  return gecen(Math.max(0, simdiMs - basMs) / 1000);
};

/** Grafiğin sembolü: karar bekleyen çağrı › oyuncunun seçtiği sekme › puanlanan sembol › ilk sembol. */
export const grafikSembolu = (cagri: string | null, secili: string | null, satirlar: readonly P03Satir[], semboller: readonly string[]): string | null => {
  if (cagri !== null) return cagri;
  if (secili !== null && semboller.includes(secili)) return secili;
  const p = satirlar.find(s => s.hal === 'puanlaniyor');
  if (p) return p.sembol;
  return semboller[0] ?? null;
};

/** Kırılan seviye ayrı çizgi mi (pilot :589 `|level−hi|>1e-9 && |level−lo|>1e-9`). */
export const seviyeAyri = (seviye: number | null, ust: number | null, alt: number | null): boolean => {
  if (seviye === null || !Number.isFinite(seviye)) return false;
  return (ust === null || Math.abs(seviye - ust) > 1e-9) && (alt === null || Math.abs(seviye - alt) > 1e-9);
};

/** Olay mumu işareti (pilot :607-611): sunucunun `olayMumuMs`i + yön → (mum açılışı sn, yukarı mı). Birim çevirisi. */
export const isaret = (olayMumuMs: number | null, yon: number | null): { zamanSn: number; yukari: boolean } | null => {
  if (olayMumuMs === null || !Number.isFinite(olayMumuMs) || yon === null || yon === 0) return null;
  return { zamanSn: olayMumuMs / 1000, yukari: yon > 0 };
};

export type Uclu = { kirilim: string; tuttu: string; geriDondu: string };
/**
 * Sunucunun karnesi `kirilim` · `tuttu` · `geriDondu`; kırılım 0 ya da alan yoksa üçü de «—». X29: sefer sürerken ve cümle
 * henüz yokken ara sayı gösterilmez.
 */
export const uclu = (o: { kirilim: number | null; tuttu: number | null; geriDondu: number | null; seferAcik: boolean; cumleVar: boolean; dil: SayiDili }): Uclu => {
  const s = (x: number | null) => (x !== null && Number.isFinite(x) ? tam(x, o.dil) : '—');
  const n = o.kirilim;
  if ((o.seferAcik && !o.cumleVar) || n === null || !Number.isFinite(n) || !(n > 0)) return { kirilim: '—', tuttu: '—', geriDondu: '—' };
  return { kirilim: s(n), tuttu: s(o.tuttu), geriDondu: s(o.geriDondu) };
};
/** Üçlünün rolleri: BREAKS metin · HELD veri · FELL BACK zarar. */
export const UCLU_ROLLERI: Readonly<{ kirilim: P03Rol; tuttu: P03Rol; geriDondu: P03Rol }> = { kirilim: 'metin', tuttu: 'veri', geriDondu: 'zarar' };

// ═══ Sözler (iOS `SKP03Sunum` uzantısı) ═══════════════════════════════════════

/** Server `CAGRI_SECIMLERI` + `YOK`. */
export const SECIMLER = ['GIR', 'BEKLE', 'GEC', 'YOK'] as const;
/** Seçim kodunun sözü (ızgara · karne tablosu): YOK → «NO CHOICE». */
export const secimSozu = (s: string | null): string | null => {
  switch (s) {
    case 'GIR': return t('sk.train.p03.gir');
    case 'BEKLE': return t('sk.train.p03.bekle');
    case 'GEC': return t('sk.train.p03.gec');
    case 'YOK': return t('sk.train.p03.secilmedi');
    default: return null;
  }
};
/** Puanlanan kartın seçim satırı (iOS `SKKalipCagri.secimMetni`): YOK → «NO CHOICE · NOT COUNTED»; bilinmeyen kod aynen. */
export const secimMetni = (s: string): string => (s === 'YOK' ? t('sk.train.p03.secimYok') : secimSozu(s) ?? s);

export const sekmeSozu = (s: Sekme): string => {
  switch (s.tur) {
    case 'kirilim': return tf('sk.train.p03.sekme.kirilim', s.ok);
    case 'puan': return tf('sk.train.p03.sekme.puan', s.sayac);
    case 'disarida': return tf('sk.train.p03.sekme.disarida', s.ok);
    case 'uzaklik': return s.metin;
  }
};

/** İzleme satırının (söz, değer) metni (iOS `SKP03IzlemeIzgarasi.metin`). Seçim alanı boşken «—» (542 K5). */
export const izlemeMetni = (i: Izleme): [string, string] => {
  switch (i.tur) {
    case 'izliyor': return [t('sk.train.p03.izle.izliyor'), i.deger];
    case 'kirilim': return [tf('sk.train.p03.sekme.kirilim', i.ok), ''];
    case 'puanlaniyor': return [tf('sk.train.p03.izle.puanlaniyor', [i.ok, secimSozu(i.secim) ?? '—'].filter(x => x !== '').join(' ')), i.sayac];
    case 'disarida': return [t('sk.train.p03.izle.disarida'), i.ok];
  }
};

// ═══ Görünümler ═══════════════════════════════════════════════════════════════

const dil = (): SayiDili => seciliParaDili();
const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol | P03Rol, alfa?: number) => r(rol as SkRol, '', alfa);
};

/** Pilot `.sym-tabs` (P03-T014:17-20) — R-F `SkSekmeler` (tek ev): üst kısa ad, alt durum sözü; sessiz. */
export const P03SembolSekmeleri: React.FC<{ satirlar: readonly P03Satir[]; turlar: readonly P03Tur[]; gosterilen: string | null; sec: (s: string) => void }> = ({
  satirlar, turlar, gosterilen, sec,
}) => (
  <SkSekmeler
    testID="p03-sekmeler"
    gosterilen={gosterilen}
    sec={sec}
    sekmeler={satirlar.map(s => {
      const k = sekme(s, turlar.find(x => x.sembol === s.sembol) ?? null, dil());
      return { anahtar: s.sembol, ust: kisa(s.sembol), alt: sekmeSozu(k), altRol: sekmeRolu(k) };
    })}
  />
);

/** Pilot `.izle` (P03-T014:36-37): sembol · söz · değer + «ROUND · next break · n/5». */
export const P03IzlemeIzgarasi: React.FC<{ satirlar: readonly P03Satir[]; turlar: readonly P03Tur[]; sayilan: number; turBoyu: number | null }> = ({
  satirlar, turlar, sayilan, turBoyu,
}) => {
  const renk = useRenk();
  return (
    <View testID="p03-izgara" style={styles.dikey4}>
      {satirlar.map(s => {
        const i = izleme(s, turlar.find(x => x.sembol === s.sembol) ?? null, dil());
        const rol = izlemeRolu(i);
        const [soz, deger] = izlemeMetni(i);
        return (
          <View key={s.sembol} testID={`p03-izle-${i.tur}`} style={styles.izleSatiri}>
            <SkYazi rol="etiket" renk={renk('soluk')} tekSatir style={styles.izleSembol}>{kisa(s.sembol)}</SkYazi>
            <SkYazi rol="satirMetni" renk={renk(rol.soz)} tekSatir style={styles.kucul}>{soz}</SkYazi>
            <View style={styles.esnek} />
            <SkYazi rol="satirMetni" renk={renk(rol.deger)} mono tekSatir>{deger}</SkYazi>
          </View>
        );
      })}
      <View style={styles.izleSatiri}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir style={styles.izleSembol}>{t('sk.train.etiket.tur')}</SkYazi>
        <SkYazi rol="satirMetni" renk={renk('soluk')} tekSatir style={styles.kucul}>{t('sk.train.p03.izle.siradaki')}</SkYazi>
        <View style={styles.esnek} />
        <SkYazi testID="p03-siradaki" rol="satirMetni" renk={renk('metin')} mono tekSatir>{siradaki(sayilan, turBoyu, dil())}</SkYazi>
      </View>
    </View>
  );
};

/** Geçen süre rozeti — saniyede bir (iOS `CountdownSchedule(deadline: nil)`); başı yoksa çizilmez. */
const BeklemeRozeti: React.FC<{ basMs: number | null }> = ({ basMs }) => {
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    if (basMs === null) return;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [basMs]);
  const m = beklemeMetni(basMs, simdi);
  return m === null ? null : <SkRozet testID="p03-bekleme-suresi" metin={m} rol={bekliyorRolu(false)} />;
};

/** Pilot `data-mod="waiting"` (P03-T014:96-104); `p03Izleme` null → OFFLINE tek satır (katalogdaki MARKET_OFFLINE). */
export const P03BeklemeGovdesi: React.FC<{
  satirlar: readonly P03Satir[] | null; turlar: readonly P03Tur[]; gosterilen: string | null; beklemeBasiMs: number | null; sayilan: number; turBoyu: number | null;
}> = ({ satirlar, turlar, gosterilen, beklemeBasiMs: bas, sayilan, turBoyu }) => {
  const renk = useRenk();
  const s = satirlar?.find(x => x.sembol === gosterilen) ?? null;
  return (
    <View testID="p03-bekleme" style={styles.dikey8}>
      <View style={styles.satir}>
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir style={styles.kucul}>{t('sk.train.p03.bekleniyor')}</SkYazi>
        <View style={styles.esnek} />
        <BeklemeRozeti basMs={bas} />
      </View>
      {satirlar ? (
        <>
          {s ? (
            <>
              <UzaklikSatiri etiket={t('sk.train.p03.uste')} yuzde={s.yukariYuzde} fiyat={s.yukariFiyat} referans={s.fiyat} />
              <UzaklikSatiri etiket={t('sk.train.p03.alta')} yuzde={s.asagiYuzde} fiyat={s.asagiFiyat} referans={s.fiyat} />
            </>
          ) : null}
          <P03IzlemeIzgarasi satirlar={satirlar} turlar={turlar} sayilan={sayilan} turBoyu={turBoyu} />
        </>
      ) : <SkYuzeyDurumu testID="p03-offline" metin={t('sk.train.hata.MARKET_OFFLINE')} renk={renk('soluk')} />}
    </View>
  );
};

const UzaklikSatiri: React.FC<{ etiket: string; yuzde: number; fiyat: number; referans: number }> = ({ etiket, yuzde: p, fiyat, referans }) => {
  const u = uzaklik(p, fiyat, referans, dil());
  return <KarneSatiri etiket={etiket} deger={u.disarida ? tf('sk.train.p03.disaridaFark', u.metin) : u.metin} rol={u.disarida ? 'amber' : 'veri'} />;
};

const Kolon: React.FC<{ etiket: string; deger: string | null; rol: SkRol | P03Rol; testID?: string }> = ({ etiket, deger, rol, testID }) => {
  const renk = useRenk();
  return (
    <View testID={testID} style={styles.kolon}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{etiket}</SkYazi>
      <SkYazi rol="buyukDeger" renk={renk(deger === null || deger === '—' ? 'soluk' : rol)} mono tekSatir>{deger ?? '—'}</SkYazi>
    </View>
  );
};

/** Pilot kare 2 `.uc` (:118-124): RANGE HIGH (veri) · PRICE · RANGE LOW (veri) — grafiğin sembolünün sunucu satırından. */
export const P03FiyatUclusu: React.FC<{ satir: P03Satir | null }> = ({ satir: s }) => (
  <View testID="p03-fiyat-uclusu" style={styles.sira}>
    <Kolon etiket={t('sk.train.p03.aralikTepe')} deger={s ? fiyatDolar(s.ust, dil()) : null} rol="veri" />
    <Kolon etiket={t('PRICE')} deger={s ? fiyatDolar(s.fiyat, dil()) : null} rol="metin" />
    <Kolon etiket={t('sk.train.p03.aralikDip')} deger={s ? fiyatDolar(s.alt, dil()) : null} rol="veri" />
  </View>
);

/** Pilot :124 «VOLUME ……… AVG 20 = 4,419.06 SOL» — ortalama sunucunun `karar.ortHacim`i; yoksa «—». */
export const P03HacimSatiri: React.FC<{ sembol: string; ortHacim: number | null; mumSayisi: number | null }> = ({ sembol, ortHacim, mumSayisi }) => {
  const renk = useRenk();
  const deger = ortHacim === null || mumSayisi === null
    ? '—'
    : tf('sk.train.p03.ortHacimDeger', tam(mumSayisi, dil()), `${sayiMetni(ortHacim, dil(), { min: 0, max: 2 })} ${kisa(sembol)}`);
  return (
    <View testID="p03-hacim" style={styles.satir}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p03.hacim')}</SkYazi>
      <View style={styles.esnek} />
      <SkYazi rol="etiket" renk={renk('soluk')} mono tekSatir>{deger}</SkYazi>
    </View>
  );
};

/** Pilot kare 5 `.uc` (P03-T014:166-170): BREAKS · HELD · FELL BACK, büyük değer. */
export const P03Uclusu: React.FC<{ uclu: Uclu }> = ({ uclu: u }) => (
  <View testID="p03-uclu" style={styles.sira}>
    <Kolon etiket={t('sk.train.p03.uclu.kirilim')} deger={u.kirilim} rol={UCLU_ROLLERI.kirilim} />
    <Kolon etiket={t('sk.train.p03.tuttu')} deger={u.tuttu} rol={UCLU_ROLLERI.tuttu} />
    <Kolon etiket={t('sk.train.p03.geriDondu')} deger={u.geriDondu} rol={UCLU_ROLLERI.geriDondu} />
  </View>
);

// ── P03 karne bölümü (iOS `SKP03Karnesi`; pilot P03-T014:179–192/774) ──

const n = (k: HamNesne | null | undefined, ad: string): number | null => {
  const v = k?.[ad];
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
};
const nesne = (k: HamNesne | null | undefined, ad: string): HamNesne | null => {
  const v = k?.[ad];
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as HamNesne) : null;
};
const sayiYaz = (x: number | null): string => (x === null ? '—' : tam(x, dil()));
const pnlYaz = (p: number | null): string => (p === null ? '—' : pnl(p));
const pnlRol = (p: number | null): SkRol => (p === null ? 'soluk' : pnlRolu(p));
const ucretYaz = (p: number | null): string => tf('sk.train.etiket.ucret', p === null ? '—' : para(p));

/** Pilot `.dft` ızgarası: ilk hücre solda esnek, kalanlar sağa dayalı eşit sütun (iOS `SKKarneTabloSatiri`). */
const TabloSatiri: React.FC<{ hucreler: string[]; roller?: Array<SkRol | P03Rol>; baslik?: boolean }> = ({ hucreler, roller = [], baslik }) => {
  const renk = useRenk();
  return (
    <View style={styles.satir}>
      {hucreler.map((h, i) => (
        <SkYazi
          key={i}
          rol={baslik || i === 0 ? 'etiket' : 'satirMetni'}
          renk={renk(baslik ? 'soluk' : roller[i] ?? 'metin')}
          mono={!baslik && i > 0}
          tekSatir
          style={i === 0 ? styles.ilkHucre : styles.hucre}
        >
          {h}
        </SkYazi>
      ))}
    </View>
  );
};

export const P03Karnesi: React.FC<KalipKarnesiProps> = ({ sefer, karne: k }) => {
  const renk = useRenk();
  const s = nesne(k, 'secimler');
  const islem = SECIMLER.some(id => (n(nesne(s, id), 'islem') ?? 0) > 0);
  const cumle = k.cumle;
  const u = uclu({
    kirilim: n(k, 'kirilim'), tuttu: n(k, 'tuttu'), geriDondu: n(k, 'geriDondu'),
    seferAcik: sefer.durum === 'ACIK', cumleVar: Array.isArray(cumle) && cumle.length > 0, dil: dil(),
  });
  const e = nesne(k, 'bekleEngel');
  const b = nesne(k, 'birakilan');
  const v = nesne(k, 'void');
  const en = n(e, 'n') ?? 0;
  const bn = n(b, 'n') ?? 0;
  const vn = n(v, 'n') ?? 0;
  const vu = n(v, 'ucretP1x') ?? 0;
  const karsi = n(b, 'karsiOlguNetP1x');
  return (
    <View testID="p03-karne" style={styles.dikey4}>
      <View style={styles.ucluAlt}><P03Uclusu uclu={u} /></View>
      <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{t('sk.train.p03.defter')}</SkYazi>
      <TabloSatiri baslik hucreler={[t('sk.train.p03.tablo.secim'), 'N', t('sk.train.p03.tablo.tuttu'), t('sk.train.p03.tablo.geriDondu'), t('sk.train.p03.tablo.net')]} />
      {SECIMLER.map(id => {
        const r = nesne(s, id);
        const var_ = (n(r, 'n') ?? 0) > 0;
        const net = n(r, 'netP1x');
        return (
          <TabloSatiri
            key={id}
            hucreler={[secimSozu(id)!, var_ ? sayiYaz(n(r, 'n')) : '—', var_ ? sayiYaz(n(r, 'tuttu')) : '—', var_ ? sayiYaz(n(r, 'geriDondu')) : '—', pnlYaz(net)]}
            roller={['metin', 'metin', 'veri', 'zarar', pnlRol(net)]}
          />
        );
      })}
      <KarneSatiri etiket={ucretYaz(islem ? n(k, 'ucretP1x') : null)} rol="metin" />
      <KarneSatiri
        etiket={t('sk.train.p03.brutNet')}
        deger={islem ? `${pnlYaz(n(k, 'brutP1x'))} → ${pnlYaz(n(k, 'netP1x'))}` : '—'}
        rol={islem ? pnlRol(n(k, 'netP1x')) : 'soluk'}
      />
      <View style={[styles.dikey4, styles.ustBosluk]}>
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{t('sk.train.p03.almadiginDefter')}</SkYazi>
        <KarneSatiri etiket={t('sk.train.p03.bekleEngel')} deger={en > 0 ? sayiYaz(en) : '—'} rol="metin" />
        <KarneSatiri etiket={t('sk.train.p03.bekleEngelGeri')} deger={en > 0 ? `${sayiYaz(n(e, 'geriDondu'))}/${sayiYaz(en)}` : '—'} rol="metin" />
        <KarneSatiri
          etiket={t('sk.train.p03.gecenGirseydin')}
          deger={bn > 0 ? `${pnlYaz(karsi)} (${sayiYaz(bn)})` : '—'}
          rol={bn > 0 ? pnlRol(karsi) : 'soluk'}
        />
        <KarneSatiri etiket={t('sk.train.durum.void')} deger={vn > 0 ? `${sayiYaz(vn)}${vu > 0 ? ` · ${ucretYaz(vu)}` : ''}` : '—'} rol="soluk" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dikey4: { gap: 4 },
  dikey8: { gap: 8 },
  sira: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  izleSatiri: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  izleSembol: { width: 48 },
  kolon: { flex: 1, gap: 2 },
  esnek: { flex: 1 },
  kucul: { flexShrink: 1 },
  ilkHucre: { flex: 1.4, flexShrink: 1 },
  hucre: { flex: 1, flexShrink: 1, textAlign: 'right' },
  ucluAlt: { paddingBottom: 4 },
  ustBosluk: { paddingTop: 4 },
});
