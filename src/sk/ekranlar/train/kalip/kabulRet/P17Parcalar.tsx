/**
 * TRAIN · P17 `kabul-ret` parçaları (R-17) — iOS `SKP17OkumaSatirlari` + `SKP17DegmeSatirlari` (`SKP17Parcalari.swift`) +
 * `SKP17Karnesi` (`SKP17Karnesi.swift`, kare 4–5) eşi. Her sayı sunucunun; biçim ve söz `sunum.ts`ten (saf, iOS probe'una çivili).
 *
 *   · OKUMA SATIRLARI — OKUMAN · FİTİL PAYI · GÖVDE KAPANIŞI 1SA · 4SA · 5 GÜNDE ZİYARET (kilit ölçüleri; bölge yoksa «—»).
 *   · DEĞME SATIRLARI — bekleyende İLK DEĞMEYE UZAKLIK + ölçek + KİLİT; değmiş/sonuçlananda KENARDAN GERİ HAREKET (+ DOĞRU/
 *     YANLIŞ) + ölçek + DEĞDİ · MUM n/K; ikisinde de DÖNME EŞİĞİ · GEÇME KAPANIŞI. Ölçek oranları P04'ün (`bolge/sunum`).
 *   · KARNE — «Your reads» tablosu BÖLGE · OKUMA · FİTİL · SONUÇ · ✓/✗ + kare 4 sayıları + VOID dipnotu + «Round close»
 *     rozeti (+ yalnız sunucunun gerçek gold'u, KARAR 148) + TÜM TURLAR · kare 5 DOĞRU OKUMA (büyük) + dört satır ya da
 *     bekleme sözü (KARAR 141). Pilotun «ROUND r · n/3 CLOSED» başlığı YOK (sunucu karnesinde alan yok, istemci saymaz).
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkParaCipi, SkRozet } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { buyukHarf } from '../../../../harf/harf';
import { fiyatDolar, seciliParaDili } from '../../../../sayi/sayi';
import { t } from '../../dil';
import type { HamNesne, Sefer } from '../../tipler';
import { KarneSatiri } from '../../karne/TrainKarne';
import { KarakterSatiri, cumleMetni } from '../../karne/OgretmenCumlesi';
import { SkOlcekCubugu } from '../../parcalar/SkOlcekCubugu';
import type { KalipKarnesiProps } from '../../karne/kalipKarnesi';
import { uzaklasma, yakinlik } from '../../bolge/sunum';
import * as S from './sunum';

const dil = () => seciliParaDili();
const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

/** OKUMAN · FİTİL PAYI · GÖVDE KAPANIŞI · ZİYARET — kilitten sonra sunucunun ölçüleri; bölge yoksa dört satır «—». */
export const P17OkumaSatirlari: React.FC<{ bolge: S.Bolge | null }> = ({ bolge }) => (
  <View testID="p17-okuma" style={styles.dikey6}>
    <KarneSatiri etiket={t('sk.train.p17.okuman')} deger={bolge ? S.okumaMetni(bolge.okuma) : '—'} rol="metin" />
    <KarneSatiri etiket={t('sk.train.p17.fitilPayi')} deger={bolge ? S.fitil(bolge.ol.fitil, dil()) : '—'} rol="metin" />
    <KarneSatiri etiket={t('sk.train.p17.govdeKapanisi')} deger={bolge ? S.govde(bolge.ol.govde1, bolge.ol.govde4, dil()) : '—'} rol="metin" />
    <KarneSatiri etiket={t('sk.train.p17.ziyaret')} deger={bolge ? S.ziyaret(bolge.ol.ziyaret, dil()) : '—'} rol="metin" />
  </View>
);

/** Odak bölgenin değme bloğu (pilot `renderF3` :625-636). */
export const P17DegmeSatirlari: React.FC<{ bolge: S.Bolge; far: number | null; away: number | null }> = ({ bolge: z, far, away }) => {
  const renk = useRenk();
  const d = dil();
  const tutan = z.st === 'held';
  const n = S.mum(z.st, z.closes, z.puanMumu);
  const dogruA = S.dogruAnahtari(z.dogru);
  return (
    <View testID="p17-degme" style={styles.dikey8}>
      {z.st === 'wait' ? (
        <>
          <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p04.uzaklik')}</SkYazi>
          <SkYazi testID="p17-uzaklik" rol="buyukDeger" renk={renk('veri')} mono tekSatir>{S.uzaklik(z.uzaklikAtr, z.uzaklikFiyat, d)}</SkYazi>
          <SkOlcekCubugu testID="p17-yakinlik" oran={yakinlik(z.uzaklikAtr, far)} rol="veri" boyut="buyuk" />
          <KarneSatiri etiket={t('sk.train.p17.kilitAni')} deger={S.anVeFiyat(z.lockT, z.lockP, S.saat, d)} rol="metin" />
        </>
      ) : (
        <>
          <View style={styles.satir}>
            <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p17.geriHareket')}</SkYazi>
            <View style={styles.esnek} />
            {dogruA && z.dogru !== null ? <SkRozet testID="p17-dogru" metin={t(dogruA)} rol={S.dogruRolu(z.dogru)} /> : null}
          </View>
          <SkYazi testID="p17-geri" rol="buyukDeger" renk={renk(tutan ? 'veri' : 'amber')} mono tekSatir>{S.geriHareket(z.bestAtr, away, d)}</SkYazi>
          <SkOlcekCubugu testID="p17-uzaklasma" oran={uzaklasma(z.bestAtr, away)} rol={tutan ? 'veri' : 'amber'} boyut="buyuk" />
          <KarneSatiri etiket={t('sk.train.p04.degdi')} deger={S.anVeFiyat(z.touchT, z.touchP, S.saat, d)} rol="metin" />
          {n !== null ? <KarneSatiri etiket={t('sk.train.p16.tablo.mum')} deger={S.mumSozu(n, z.puanMumu, d)} rol="metin" /> : null}
        </>
      )}
      <KarneSatiri etiket={t('sk.train.p17.donmeEsigi')} deger={fiyatDolar(z.tutmaEsigi, d)} rol="metin" />
      <KarneSatiri etiket={t('sk.train.p17.gecmeKapanisi')} deger={fiyatDolar(z.kirilmaKapanisi, d)} rol="metin" />
    </View>
  );
};

// ── Karne (kare 4–5) ───────────────────────────────────────────────────────

const nesne = (v: unknown): HamNesne | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as HamNesne) : null);

/** iOS `SKKarne.p17Bolgeler`: kapanan turda `sonuc.bolgeKayitlari`, açık turda `gorunurDurum.bolgeler` (sefer = 1 tur). */
export const karneBolgeleri = (sefer: Pick<Sefer, 'turlar'>): unknown[] =>
  sefer.turlar.flatMap(x => {
    const k = nesne(x.sonuc)?.bolgeKayitlari;
    if (Array.isArray(k)) return k;
    const g = nesne(x.gorunurDurum)?.bolgeler;
    return Array.isArray(g) ? g : [];
  });

const cumle = (v: unknown, sablonlar: Readonly<Record<string, string>>): string | null => {
  if (!Array.isArray(v)) return null;
  const m = v.flatMap(s => {
    const o = nesne(s);
    if (!o || typeof o.anahtar !== 'string') return [];
    const x = cumleMetni(o as Parameters<typeof cumleMetni>[0], sablonlar);
    return x ? [x] : [];
  });
  return m.length > 0 ? m.join(' ') : null;
};

/** P17 karne bölümü (`KALIP_KARNELERI.P17`; iOS `SKKalipKarnesi` › `case "P17"`). */
export const P17Karnesi: React.FC<KalipKarnesiProps> = ({ ders, sefer, karne }) => {
  const renk = useRenk();
  const d = dil();
  const tur = S.turGirdisi(karne.tur);
  const dersG = S.dersGirdisi(karne.ders);
  const ham = karneBolgeleri(sefer);
  const sablonlar = ders.sonucCumleleri ?? {};
  const gold = typeof sefer.odul?.gold === 'number' ? sefer.odul.gold : null;
  const sonTur = sefer.turlar[sefer.turlar.length - 1];
  const k = S.kapanis({
    seferDurumu: sefer.durum,
    turVoid: sonTur?.durum === 'VOID',
    turCumlesi: cumle(nesne(karne.tur)?.cumle, sablonlar),
    sureSatiri: cumle([nesne(karne.tur)?.sureSatiri].filter(Boolean), sablonlar),
    seriSatiri: gold !== null ? t('sk.train.p09.seriSatiri') : null,
  });
  const tum = S.tumTurlar(dersG, d);
  const rol = (r: S.KarneRol): SkRol => r;
  return (
    <View testID="p17-karne" style={styles.dikey8}>
      {tur ? (
        <View style={styles.dikey4}>
          <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{t('sk.train.p17.okumalarin')}</SkYazi>
          <Tablo
            baslik={[t('sk.train.p04.tablo.bolge'), t('sk.train.p17.tablo.okuma'), t('sk.train.p17.tablo.fitil'), t('sk.train.p04.tablo.sonuc'), '']}
            satirlar={S.bolgeSatirlari(ham, d).map(s => [s.ad, s.okuma, s.fitil, s.sonuc, s.isaret])}
          />
          <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p17.tablo.not')}</SkYazi>
          {S.sayilar(tur, d).map(s => <KarneSatiri key={s.etiket} etiket={s.etiket} deger={s.deger.metin} rol={rol(s.deger.rol)} />)}
          {S.voidDipnotlari(ham).map(n => <SkYazi key={n} testID="p17-void" rol="satirMetni" renk={renk('soluk')}>{n}</SkYazi>)}
          <View style={[styles.satir, styles.ustBosluk]}>
            <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{t('sk.train.p09.turKapanisi')}</SkYazi>
            <View style={styles.esnek} />
            <SkRozet testID="p17-kapanis" metin={k.rozet.metin === '—' ? '—' : buyukHarf(k.rozet.metin, 'dil')} rol={rol(k.rozet.rol)} />
          </View>
          {(k.aciklama && k.aciklama.length > 0) || (k.rozet.rol === 'kazanc' && gold !== null) ? (
            <View style={styles.satir}>
              {k.aciklama ? <SkYazi testID="p17-kapanis-satiri" rol="satirMetni" renk={renk(k.rozet.rol === 'kazanc' ? 'metin' : 'soluk')} style={styles.esnek}>{k.aciklama}</SkYazi> : <View style={styles.esnek} />}
              {k.rozet.rol === 'kazanc' && gold !== null ? <SkParaCipi deger={`+${gold}`} birim="gold" /> : null}
            </View>
          ) : null}
          <KarneSatiri etiket={t('sk.train.p09.tumTurlar')} deger={tum} rol={tum === '—' ? 'soluk' : 'metin'} />
        </View>
      ) : (
        <SkYazi testID="p17-karne-bozuk" rol="satirMetni" renk={renk('soluk')}>—</SkYazi>
      )}
      <View style={[styles.cizgi, { backgroundColor: renk('cizgi') }]} />
      {dersG ? <DersBolumu d={S.ders(dersG, d)} /> : <SkYazi rol="satirMetni" renk={renk('soluk')}>—</SkYazi>}
    </View>
  );
};

const DersBolumu: React.FC<{ d: ReturnType<typeof S.ders> }> = ({ d }) => {
  const renk = useRenk();
  return (
    <View testID="p17-ders" style={styles.dikey4}>
      <SkYazi rol="etiket" renk={renk('soluk')} mono tekSatir>{d.baslik}</SkYazi>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p09.dogruOkuma')}</SkYazi>
      <SkYazi testID="p17-dogru-okuma" rol="buyukDeger" renk={renk(d.dogru.rol)} mono tekSatir style={styles.altBosluk}>{d.dogru.metin}</SkYazi>
      {d.sayilar.map(s => <KarneSatiri key={s.etiket} etiket={s.etiket} deger={s.deger.metin} rol={s.deger.rol} />)}
      {d.bos ? <KarakterSatiri metin={d.bos} /> : null}
    </View>
  );
};

/** Beş sütunlu tablo: SONUÇ kalan yeri alır, FİTİL ve ✓/✗ sağa yaslı (iOS `SKP17Tablo` `gridColumnAlignment`). */
const Tablo: React.FC<{ baslik: string[]; satirlar: S.Hucre[][] }> = ({ baslik, satirlar }) => {
  const renk = useRenk();
  const hucre = (m: string, i: number, rolu: SkRol, b: boolean) => (
    <View key={i} style={[i === 3 ? styles.sonucSutunu : styles.sutun, (i === 2 || i === 4) && styles.sag]}>
      <SkYazi rol={b ? 'etiket' : 'satirMetni'} renk={renk(rolu)} mono tekSatir>{m}</SkYazi>
    </View>
  );
  return (
    <View style={styles.dikey4}>
      <View style={styles.tabloSatiri}>{baslik.map((m, i) => hucre(m, i, 'soluk', true))}</View>
      {satirlar.map((s, j) => (
        <View key={j} testID="p17-karne-satiri" style={styles.tabloSatiri}>{s.map((c, i) => hucre(c.metin, i, c.rol, false))}</View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  dikey4: { gap: 4 },
  dikey6: { gap: 6 },
  dikey8: { gap: 8 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  sutun: { minWidth: 44 },
  /** SONUÇ kalan yeri alır; FİTİL sağa yaslı olduğundan arada boşluk (kare: «WICK RESULT» bitişikti). */
  sonucSutunu: { flex: 1, paddingLeft: 8 },
  sag: { alignItems: 'flex-end' },
  tabloSatiri: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ustBosluk: { paddingTop: 4 },
  altBosluk: { paddingBottom: 4 },
  cizgi: { height: 1 },
});
