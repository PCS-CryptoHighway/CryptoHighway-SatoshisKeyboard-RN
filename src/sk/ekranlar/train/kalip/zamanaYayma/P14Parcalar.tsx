/**
 * TRAIN · kalıp `zamana-yayma` P14 parçaları (R-14) — iOS `SKP14GostergeSeridi` (`SKP14Parcalari`), `SKP14KosuYuzeyi`
 * defteri + `SKP14Kart` (`SKP14Kosu`), `SKP14Karnesi` (kare 4). Web ikizi `P14Parts.tsx` (W-14).
 * Çizim yalnız; her değer `p14Sunum.ts`ten (sunucunun sayıları, istemci biçimler). Renk rolleri: UCUZ bölge `veri`,
 * ORTA/PAHALI `soluk` (yargısız, plan S7); DÜZ menekşe, HIZLI veri (P06 rolleri, X167).
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkRozet } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { OLCU, renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { t } from '../../dil';
import { cumleMetni, cumleSatiriCoz } from '../../karne/OgretmenCumlesi';
import type { KalipKarnesiProps } from '../../karne/kalipKarnesi';
import type { P14Gosterge, P14GorunurDurum } from '../../sozlesme/sunucu';
import { IkiPlanTablosu } from './IkiPlanTablosu';
import { HUCRE_ROLU } from './sunum';
import {
  P14_PLAN_ROLU, bolgeAdi, bolgeOku, bolgeRolu, defterSayaci, gostergeDegeri, harcama, ibreYuzdesi, p14Basliklari,
  p14KarneHali, payMetni, sabitNot, satirMetni,
} from './p14Sunum';

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

/** Pilot `.kart.yogun` (kare 2–3 kartları): kart zemini, köşe ve iç boşluk — tek yerden (iOS `SKP14Kart`). */
export const P14Kart: React.FC<{ children: React.ReactNode; testID?: string }> = ({ children, testID }) => {
  const renk = useRenk();
  return <View testID={testID} style={[styles.kart, { backgroundColor: renk('kart') }]}>{children}</View>;
};

/**
 * Pilot kare 2–3 «VALUATION GAUGE»: 0–100 şerit, UCUZ bölge `ALIM_BOLGESI`'ne dek, ibre sunucunun puanında. Gösterge
 * yoksa (önizleme yok / OFFLINE) ibre çizilmez, değerler «—».
 */
export const P14GostergeSeridi: React.FC<{
  baslik: string;
  gosterge: P14Gosterge | null;
  alimBolgesi: number;
  baslangic: string | null;
  etiketler?: boolean;
  testID?: string;
}> = ({ baslik, gosterge, alimBolgesi, baslangic, etiketler = true, testID = 'p14-gosterge' }) => {
  const renk = useRenk();
  const bolge = gosterge ? bolgeOku(gosterge.bolge) : null;
  return (
    <P14Kart testID={testID}>
      <View style={styles.yatay}>
        <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{baslik}</SkYazi></View>
        <SkRozet testID={`${testID}-bolge`} metin={bolgeAdi(bolge)} rol={bolgeRolu(bolge)} />
      </View>
      <View style={styles.seritKutusu} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={[styles.serit, { backgroundColor: renk('soluk', 0.25) }]}>
          <View testID={`${testID}-ucuz`} style={[styles.ucuz, { width: `${ibreYuzdesi(alimBolgesi)}%`, backgroundColor: renk('veri', 0.55) }]} />
        </View>
        {gosterge ? (
          <View testID={`${testID}-ibre`} style={[styles.ibre, { left: `${ibreYuzdesi(gosterge.puan)}%`, backgroundColor: renk('metin') }]} />
        ) : null}
      </View>
      {etiketler ? (
        <View style={styles.yatay}>
          <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p14.serit.ucuz')}</SkYazi>
          <View style={styles.esnek} />
          <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p14.serit.orta')}</SkYazi>
          <View style={styles.esnek} />
          <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p14.serit.pahali')}</SkYazi>
        </View>
      ) : null}
      <View style={styles.yatay}>
        <View style={styles.esnek}>
          <SkYazi testID={`${testID}-deger`} rol="satirMetni" renk={renk('soluk')} mono tekSatir>{gostergeDegeri(gosterge)}</SkYazi>
        </View>
        <SkYazi testID={`${testID}-pay`} rol="satirMetni" renk={renk('soluk')} tekSatir>{payMetni(gosterge, baslangic)}</SkYazi>
      </View>
    </P14Kart>
  );
};

/** FILL LOG (pilot :137, :602-619): yeniden eskiye; numara · satır (notlu satır soluk) · DÜZ harcama · HIZLI harcama. */
export const P14Defter: React.FC<{ g: P14GorunurDurum }> = ({ g }) => {
  const renk = useRenk();
  return (
    <P14Kart testID="p14-defter">
      <View style={styles.yatay}>
        <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p14.defter.baslik')}</SkYazi></View>
        <SkYazi testID="p14-defter-sayac" rol="etiket" renk={renk('soluk')} tekSatir>{defterSayaci(g)}</SkYazi>
      </View>
      {[...g.adimlar].reverse().map(a => (
        <View key={a.k} testID="p14-defter-satir" style={[styles.yatay, styles.ustHiza]}>
          <View style={styles.no}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{String(a.k + 1)}</SkYazi></View>
          <View style={styles.esnek}>
            {/* Pilot `.defter .sat span:nth-child(2)` sarar (taşma düzeltmesi 10-26): en çok 2 satır, küçültme yok. */}
            <SkYazi rol="satirMetni" renk={renk(a.not !== null ? 'soluk' : 'metin')} mono numberOfLines={2}>
              {satirMetni(a, false)}
            </SkYazi>
          </View>
          <SkYazi rol="satirMetni" renk={renk(P14_PLAN_ROLU.flat)} mono tekSatir>{harcama(a.aP1x)}</SkYazi>
          <SkYazi rol="satirMetni" renk={renk(P14_PLAN_ROLU.paced)} mono tekSatir>{harcama(a.bP1x)}</SkYazi>
        </View>
      ))}
    </P14Kart>
  );
};

/**
 * Kare 4 (iOS `SKP14Karnesi`): ÖNDE etiketi + rozet · önde planın adı (rolü) + fark · nakit/bitiş · tablo (üst · çizgi ·
 * alt · CHEAP STEPS · VOID STEPS) · YOUR PICK · sunucunun `not[]`u (dersin şablonuyla) + sabit not. Öğretmen cümlesi
 * ortak karnenin (`TrainKarne` › `OgretmenCumlesi`). Karne yokken sefer sürüyorsa boş hâl «No campaign finished yet.».
 */
export const P14Karnesi: React.FC<KalipKarnesiProps> = ({ ders, sefer, karne }) => {
  const renk = useRenk();
  const oran = ders.sabitler?.FEE?.deger;
  const k = p14KarneHali(karne, typeof oran === 'number' && Number.isFinite(oran) ? oran : null);
  if (!k) {
    return sefer.durum === 'ACIK'
      ? <SkYazi testID="p14-karne-bos" rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p14.karne.bos')}</SkYazi>
      : null;
  }
  const notlar = (Array.isArray(karne.not) ? karne.not : []).flatMap(h => {
    const s = cumleSatiriCoz(h);
    const m = s ? cumleMetni(s, ders.sonucCumleleri ?? {}) : null;
    return m ? [m] : [];
  });
  return (
    <View testID="p14-karne" style={styles.karne}>
      <View style={styles.yatay}>
        <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{k.ondeEtiketi}</SkYazi></View>
        <SkRozet metin={k.rozet} rol="soluk" />
      </View>
      <View style={styles.yatay}>
        {k.onde ? <SkYazi testID="p14-karne-onde" rol="buyukDeger" renk={renk(HUCRE_ROLU[k.onde.rol])} tekSatir>{k.onde.metin}</SkYazi> : null}
        <SkYazi testID="p14-karne-fark" rol="buyukDeger" renk={renk('metin')} mono tekSatir>{k.fark}</SkYazi>
      </View>
      <SkYazi testID="p14-karne-alt" rol="satirMetni" renk={renk('soluk')} mono tekSatir>{k.alt}</SkYazi>
      <View style={styles.tabloUstu}>
        <IkiPlanTablosu
          testID="p14-karne-tablo"
          satirlar={k.ust}
          ek={k.alt2}
          tamSatir={{ etiket: t('sk.train.p14.karne.ucuzAdim'), deger: k.ucuzAdim, rol: 'metin' }}
          ekTamSatirlar={[{ etiket: t('sk.train.p14.karne.voidAdim'), deger: k.voidAdim, rol: 'metin' }]}
          basliklar={p14Basliklari()}
        />
      </View>
      <View style={styles.yatay}>
        <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.ikiplan.secimin')}</SkYazi></View>
        <SkRozet testID="p14-karne-secim" metin={k.secim} rol="vurgu" />
      </View>
      {[...notlar, sabitNot()].map((m, i) => (
        <SkYazi key={i} testID="p14-karne-not" rol="satirMetni" renk={renk('soluk')}>{m}</SkYazi>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  kart: { gap: 8, padding: 12, borderRadius: OLCU.cipKosesi },
  yatay: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ustHiza: { alignItems: 'flex-start' },
  esnek: { flex: 1 },
  no: { minWidth: 18 },
  seritKutusu: { height: 20, justifyContent: 'center' },
  serit: { height: 8, borderRadius: 4, overflow: 'hidden' },
  ucuz: { height: 8, borderRadius: 4 },
  ibre: { position: 'absolute', width: 2, height: 19, marginLeft: -1 },
  karne: { gap: 6 },
  tabloUstu: { paddingTop: 4 },
});
