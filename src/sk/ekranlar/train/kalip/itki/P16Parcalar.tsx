/**
 * TRAIN · kalıp `itki` P16 parçaları (R-16) — iOS `SKP16Parcalari` (`SKP16SembolSekmeleri` · `SKP16Uclusu` · `SKP16BuMumGovdesi`
 * · `SKP16SonItkiler`) ve `SKP16Karnesi` (kare 4–5). Çizim yalnız; her değer `sunum.ts`ten (sunucunun sayıları).
 * Sekme ve ızgara sessiz (pilot). Karne bölümü sefer açıkken önizlemeyi BİR KEZ okur (piyasa yolları; Server biten seferde
 * CAMPAIGN_CLOSED verir → «—»), okunamazsa «—» kalır (uydurma yok).
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkParaCipi, SkRozet } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { t } from '../../dil';
import { kisaAd } from '../../defter/sunum';
import { onizlemeOku as onizlemeIstegi } from '../../servis';
import { SkSekmeler } from '../../parcalar/SkSekmeler';
import { KarakterSatiri } from '../../karne/OgretmenCumlesi';
import type { KalipKarnesiProps } from '../../karne/kalipKarnesi';
import type { ItkiOlcu, ItkiOnizlemeDto, P16IzlemeSatiri } from '../../sozlesme/sunucu';
import type { Sefer } from '../../tipler';
import { onizlemeEtiketle } from '../../tipler/itki';
import {
  BOS, bekleme, itkiRolu, kare4, kare5, mumHucresi, ok, olcuSatirlari, saat, sekme, sekmeRolu, sekmeSozu, uclu, yolKisa,
  type Hucre, type Itki, type Kart, type KSatir,
} from './sunum';

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

/** Pilot `.sym-tabs` (P03 ile aynı rol, R-F `SkSekmeler`): üst kısa ad, alt durum sözü; grafiğin sembolü vurgu kenarı. */
export const P16SembolSekmeleri: React.FC<{
  semboller: readonly string[]; kartlar: readonly Kart[]; olculer: Readonly<Record<string, ItkiOlcu>>; m: number; gosterilen: string | null; sec: (s: string) => void;
}> = ({ semboller, kartlar, olculer, m, gosterilen, sec }) => (
  <SkSekmeler
    testID="p16-sekmeler"
    gosterilen={gosterilen}
    sec={sec}
    sekmeler={semboller.map(s => {
      const k = sekme(s, kartlar, olculer[s] ?? null, m);
      return { anahtar: s, ust: s, alt: sekmeSozu(k), altRol: sekmeRolu(k) };
    })}
  />
);

/** Pilot :124-128: RANGE UNIT (veri) · PRICE · AVG VOLUME (veri), büyük değer — sunucunun `p16Izleme` satırından; yoksa «—». */
export const P16Uclusu: React.FC<{ satir: P16IzlemeSatiri | null }> = ({ satir }) => {
  const renk = useRenk();
  return (
    <View testID="p16-uclu" style={styles.sira}>
      {uclu(satir).map(k => (
        <View key={k.etiket} style={styles.kolon}>
          <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{k.etiket}</SkYazi>
          <SkYazi rol="buyukDeger" renk={renk(k.deger === null ? 'soluk' : k.rol)} mono tekSatir>{k.deger ?? BOS}</SkYazi>
        </View>
      ))}
    </View>
  );
};

const OlcuSatiri: React.FC<{ etiket: string; deger: string; tik?: boolean; testID?: string }> = ({ etiket, deger, tik, testID }) => {
  const renk = useRenk();
  return (
    <View testID={testID} style={styles.satir}>
      <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{etiket}</SkYazi></View>
      <SkYazi rol="satirMetni" renk={renk(deger === BOS ? 'soluk' : 'metin')} mono tekSatir>{deger}</SkYazi>
      {/* Şart tuttu → veri ✓ (pilot :713-715; iOS SF `checkmark`). */}
      {tik ? <SkYazi testID={testID ? `${testID}-tik` : undefined} rol="satirMetni" renk={renk('veri')} tekSatir>✓</SkYazi> : null}
    </View>
  );
};

/** Pilot :131-142 «This candle»: üç ölçü satırı (✓ eşikle) + not + SON İTKİLER. */
export const P16BuMumGovdesi: React.FC<{ olcu: ItkiOlcu | null; sabitler: Readonly<Record<string, { deger: unknown } | undefined>>; sonItkiler: readonly Itki[] }> = ({
  olcu, sabitler, sonItkiler,
}) => {
  const renk = useRenk();
  const sayi = (a: string): number | null => {
    const v = sabitler[a]?.deger;
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  };
  const s = olcuSatirlari(olcu, sayi('RANGE_K'), sayi('VOL_K'), sayi('BODY_MIN'));
  return (
    <View testID="p16-bu-mum" style={styles.dikey6}>
      <OlcuSatiri testID="p16-sart-aralik" etiket={t('sk.train.p16.sart.aralik')} deger={s.aralik} tik={s.aralikTik} />
      <OlcuSatiri testID="p16-sart-hacim" etiket={t('sk.train.p16.sart.hacim')} deger={s.hacim} tik={s.hacimTik} />
      <OlcuSatiri testID="p16-sart-govde" etiket={t('sk.train.p16.sart.govde')} deger={s.govde} tik={s.govdeTik} />
      <SkYazi rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p16.olcuNotu')}</SkYazi>
      <P16SonItkiler itkiler={sonItkiler} />
    </View>
  );
};

/** Pilot `.defter.d3` (:719-725): SON İTKİLER · YOL · MUM — «hh:mm BTC ↑» · yol kısa sözü · karar mumu (sunucunun `j`'si). */
export const P16SonItkiler: React.FC<{ itkiler: readonly Itki[] }> = ({ itkiler }) => {
  const renk = useRenk();
  return (
    <View testID="p16-son-itkiler" style={styles.dikey4}>
      <View style={styles.satir}>
        <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p16.sonItkiler')}</SkYazi></View>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p16.tablo.yol')}</SkYazi>
        <View style={styles.mum}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p16.tablo.mum')}</SkYazi></View>
      </View>
      {itkiler.length === 0 ? <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p16.itkiYok')}</SkYazi> : null}
      {itkiler.map(i => (
        <View key={`${i.sembol}·${i.mumMs}`} testID="p16-son-itki" style={styles.satir}>
          <View style={styles.esnek}>
            <SkYazi rol="satir" renk={renk('metin')} mono tekSatir>{`${saat(i.mumMs)} ${kisaAd(i.sembol)} ${ok(i.yon)}`}</SkYazi>
          </View>
          <SkYazi rol="satir" renk={renk(itkiRolu(i))} tekSatir>{yolKisa(i.yol)}</SkYazi>
          <View style={styles.mum}><SkYazi rol="satir" renk={renk('soluk')} mono tekSatir>{mumHucresi(i)}</SkYazi></View>
        </View>
      ))}
    </View>
  );
};

// ── Karne (kare 4–5) ───────────────────────────────────────────────────────

/** Pilot `.defter` ızgarası: ilk hücre solda esnek, kalanlar sağa dayalı (P03 `TabloSatiri` oranı). */
const TabloSatiri: React.FC<{ hucreler: readonly Hucre[]; baslik?: boolean; testID?: string }> = ({ hucreler, baslik, testID }) => {
  const renk = useRenk();
  return (
    <View testID={testID} style={styles.satir}>
      {hucreler.map((h, i) => (
        <SkYazi
          key={i}
          rol={baslik || i === 0 ? 'etiket' : 'satirMetni'}
          renk={renk(baslik ? 'soluk' : h.rol)}
          mono={!baslik && i > 0}
          tekSatir
          style={i === 0 ? styles.ilkHucre : styles.hucre}
        >
          {h.metin}
        </SkYazi>
      ))}
    </View>
  );
};
const KotasyonSatiri: React.FC<{ s: KSatir; testID?: string }> = ({ s, testID }) => {
  const renk = useRenk();
  if (s.genis) {
    // Pilot `.genis` (:828): değer etiketin altında tam satır (TR «HAYIR · …» tek satıra sığmaz).
    return (
      <View testID={testID} style={styles.dikey2}>
        <SkYazi rol="satirMetni" renk={renk('soluk')} tekSatir>{s.etiket}</SkYazi>
        <SkYazi rol="satirMetni" renk={renk(s.deger.rol)}>{s.deger.metin}</SkYazi>
      </View>
    );
  }
  return (
    <View testID={testID} style={styles.satir}>
      <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{s.etiket}</SkYazi></View>
      <SkYazi rol="satirMetni" renk={renk(s.deger.rol)} mono tekSatir>{s.deger.metin}</SkYazi>
    </View>
  );
};
const Baslik: React.FC<{ metin: string; rozet: string; testID?: string }> = ({ metin, rozet, testID }) => {
  const renk = useRenk();
  return (
    <View style={styles.satir}>
      <View style={styles.esnek}><SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{metin}</SkYazi></View>
      <SkRozet testID={testID} metin={rozet} rol="soluk" />
    </View>
  );
};

/** Sunucunun en son tur yeri (`gorunurDurum.turYeri`, VOID olsa da kalır) — iOS `SKKarne.p16TurYeri`. */
export const sonTurYeri = (sefer: Pick<Sefer, 'turlar'>): { turNo: number; yer: number } | null => {
  for (const x of [...sefer.turlar].reverse()) {
    const y = (x.gorunurDurum as { turYeri?: unknown } | null)?.turYeri as { turNo?: unknown; yer?: unknown } | null | undefined;
    if (y && typeof y.turNo === 'number' && typeof y.yer === 'number') return { turNo: y.turNo, yer: y.yer };
  }
  return null;
};
/** VOID itki turlarının sunucunun `sonuc.void`u — iOS `SKKarne.p16VoidSebepleri` (okuma, sayı yok). */
export const voidSebepleri = (sefer: Pick<Sefer, 'turlar'>): string[] =>
  sefer.turlar.flatMap(x => (x.kalip === 'itki' && x.durum === 'VOID' && typeof x.sonuc?.void === 'string' ? [x.sonuc.void] : []));

/** Kare 4 «Your calls» + «Market paths» · kare 5 «Impulse round» + «Round card» + bekleme satırı (iOS `SKP16Karnesi`). */
export const P16Karnesi: React.FC<KalipKarnesiProps & { onizlemeOku?: typeof onizlemeIstegi }> = ({ ders, sefer, karne, onizlemeOku = onizlemeIstegi }) => {
  const renk = useRenk();
  const acik = sefer.durum === 'ACIK';
  const [piyasa, setPiyasa] = React.useState<ItkiOnizlemeDto | null>(null);
  React.useEffect(() => {
    setPiyasa(null);
    if (!acik) return;
    let iptal = false;
    onizlemeOku(sefer.id, v => {
      const e = onizlemeEtiketle('P16', v);
      return e ? e.veri : null;
    }).then(s => { if (!iptal && !s.hata) setPiyasa(s.veri); }).catch(() => undefined);
    return () => { iptal = true; };
  }, [acik, sefer.id, onizlemeOku]);
  const tur = ders.sabitler?.ROUND?.deger;
  const turBoyu = typeof tur === 'number' && Number.isInteger(tur) && tur >= 1 ? tur : null;
  const p = piyasa && piyasa.piyasaYollari
    ? { ...piyasa.piyasaYollari, piyasaPayi: piyasa.piyasaPayi, piyasaToplam: piyasa.piyasaToplam } as Record<string, unknown>
    : null;
  const k4 = kare4(karne, acik ? p : null, sonTurYeri(sefer), turBoyu, voidSebepleri(sefer));
  const k5 = kare5(karne);
  const b = bekleme(acik, karne);
  return (
    <View testID="p16-karne" style={styles.dikey8}>
      <View style={styles.dikey4}>
        <Baslik metin={k4.cagriBaslik} rozet={k4.turRozeti} testID="p16-karne-tur" />
        <TabloSatiri baslik hucreler={k4.secimSutunlari.map(m => ({ metin: m, rol: 'soluk' }))} />
        {k4.secimSatirlari.map((s, i) => <TabloSatiri key={i} testID="p16-karne-secim" hucreler={s} />)}
        {k4.ozet.map((s, i) => <KotasyonSatiri key={i} testID="p16-karne-ozet" s={s} />)}
        {k4.dipnotlar.map(d => <SkYazi key={d} testID="p16-karne-dipnot" rol="satirMetni" renk={renk('soluk')}>{d}</SkYazi>)}
      </View>
      <View style={styles.dikey4}>
        <Baslik metin={k4.piyasaBaslik} rozet={k4.piyasaRozeti} testID="p16-karne-piyasa-rozet" />
        <TabloSatiri baslik hucreler={k4.piyasaSutunlari.map(m => ({ metin: m, rol: 'soluk' }))} />
        {k4.piyasaSatirlari.map((s, i) => <TabloSatiri key={i} testID="p16-karne-piyasa" hucreler={s} />)}
      </View>
      <View style={[styles.cizgi, { backgroundColor: renk('cizgi') }]} />
      <View style={styles.dikey4}>
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{k5.baslik}</SkYazi>
        <View testID="p16-karne-uclu" style={[styles.sira, styles.altBosluk]}>
          {k5.uclu.map(s => (
            <View key={s.etiket} style={styles.kolon}>
              <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{s.etiket}</SkYazi>
              <SkYazi rol="buyukDeger" renk={renk(s.deger.rol)} mono tekSatir>{s.deger.metin}</SkYazi>
            </View>
          ))}
        </View>
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{k5.turKarnesiBaslik}</SkYazi>
        {k5.karne.map((s, i) => <KotasyonSatiri key={i} testID="p16-karne-tur-satiri" s={s} />)}
        {/* KARAR 148: ödül kazanılan ve kaybedilen turda aynı — yalnız sunucunun gerçek gold'u (itki parasız: ortak çip çizilmez). */}
        {typeof sefer.odul?.gold === 'number' ? (
          <View testID="p16-karne-gold" style={styles.satir}>
            <View style={styles.esnek} />
            <SkParaCipi deger={`+${sefer.odul.gold}`} birim="gold" />
          </View>
        ) : null}
        {k5.bos !== null ? <SkYazi testID="p16-karne-bos" rol="satirMetni" renk={renk('soluk')}>{k5.bos}</SkYazi> : null}
        {b ? <KarakterSatiri metin={b.metin} ikinci={b.ikinci} /> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dikey2: { gap: 2 },
  dikey4: { gap: 4 },
  dikey6: { gap: 6 },
  dikey8: { gap: 8 },
  sira: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kolon: { flex: 1, gap: 2 },
  esnek: { flex: 1 },
  mum: { width: 56, alignItems: 'flex-end' },
  ilkHucre: { flex: 1.4, flexShrink: 1 },
  hucre: { flex: 1, flexShrink: 1, textAlign: 'right' },
  cizgi: { height: 1 },
  altBosluk: { paddingBottom: 4 },
});
