/**
 * TRAIN · iki plan tablosu + P06 karnesi (R-5) — iOS `SKIkiPlanTablosu` (`SKP06Parcalari`, pilot `.kg`) ve
 * `SKIkiPlanKarnesi` (`SKP06Karnesi`, pilot kare 4). Web ikizi `IkiPlanTablosu.tsx` (W-5).
 *
 * Tablo: etiket | HEPSİ ŞİMDİ | PARÇALI. Hücreler çağıranın biçimlediği dizelerdir (`sunum.ts`); tablo hesap yapmaz
 * (KARAR 61). Kare 3 koşan satırları oyuncunun PICK rozetiyle çizer; kare 4 (karne) üst satırları, bir çizgi, alt
 * satırları ve CAMPAIGN LOW–HIGH tam satırını AYNI ızgarada çizer (sütunlar hizalı), tabloda PICK rozeti yok (pilot :595:
 * yalnız altındaki YOUR PICK satırı). Rol → renk tek tabloda (`HUCRE_ROLU`; karşılaştırma planı menekşe, X167).
 * Izgara: etiket sütunu esnek, iki değer sütunu eşit ve sağa yaslı — iki bölümde de aynı oran, sütunlar hizalı kalır.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkRozet } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { t } from '../../dil';
import { cumleMetni, cumleSatiriCoz } from '../../karne/OgretmenCumlesi';
import type { KalipKarnesiProps } from '../../karne/kalipKarnesi';
import { HUCRE_ROLU, PLANLAR, p06Karnesi, planAdi, type Hucre, type HucreRolu, type PlanAnahtari, type TabloSatiri } from './sunum';

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol) => r(rol, '');
};

const Satir: React.FC<{ sol: React.ReactNode; simdi: React.ReactNode; parcali: React.ReactNode; testID?: string }> = ({ sol, simdi, parcali, testID }) => (
  <View testID={testID} style={styles.satir}>
    <View style={styles.etiket}>{sol}</View>
    <View style={styles.deger}>{simdi}</View>
    <View style={styles.deger}>{parcali}</View>
  </View>
);

/** Tam satır (karne): etiket + iki sütuna yayılan değer; rol yoksa `veri` (P06 CAMPAIGN LOW–HIGH). */
export type TamSatir = { etiket: string; deger: string; rol?: HucreRolu };

/**
 * R-14 (iOS `SKIkiPlanTablosu` G8 emsali: başlık çağırandan, P06 çizimi aynen): `basliklar` · `secimSutunu` ·
 * `secimRozeti` · `basliktanSonraCizgi` · `ekTamSatirlar` İSTEĞE BAĞLI; verilmezse P06'nın tablosu bayt bayt aynı.
 */
export const IkiPlanTablosu: React.FC<{
  satirlar: readonly TabloSatiri[];
  secim?: PlanAnahtari | null;
  ek?: readonly TabloSatiri[];
  tamSatir?: TamSatir | null;
  ekTamSatirlar?: readonly TamSatir[];
  basliklar?: readonly { ad: string; rol: HucreRolu }[];
  secimSutunu?: number | null;
  secimRozeti?: string;
  basliktanSonraCizgi?: boolean;
  testID?: string;
}> = ({
  satirlar, secim = null, ek = [], tamSatir = null, ekTamSatirlar = [], basliklar, secimSutunu, secimRozeti, basliktanSonraCizgi = false,
  testID = 'ikiplan-tablo',
}) => {
  const renk = useRenk();
  const etiket = (m: string) => <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{m}</SkYazi>;
  const hucre = (h: Hucre) => <SkYazi rol="satirMetni" renk={renk(HUCRE_ROLU[h.rol])} mono tekSatir>{h.metin}</SkYazi>;
  const satir = (s: TabloSatiri, i: number) => (
    <Satir key={`${s.etiket}·${i}`} testID={`${testID}-satir`} sol={etiket(s.etiket)} simdi={hucre(s.simdi)} parcali={hucre(s.parcali)} />
  );
  const [simdiP, parcaliP] = PLANLAR;
  const [b0, b1] = basliklar ?? [{ ad: planAdi(simdiP) ?? '', rol: 'simdi' as HucreRolu }, { ad: planAdi(parcaliP) ?? '', rol: 'parcali' as HucreRolu }];
  const sutun = secimSutunu !== undefined ? secimSutunu : secim === simdiP ? 0 : secim === parcaliP ? 1 : null;
  const rozet = <SkRozet metin={secimRozeti ?? t('sk.train.ikiplan.secimin')} rol="vurgu" />;
  const cizgi = (ad: string) => <View testID={`${testID}-${ad}`} style={[styles.cizgi, { backgroundColor: renk('cizgi') }]} />;
  const tam = (s: TamSatir, i: number) => (
    <View key={`tam·${i}`} testID={`${testID}-tam`} style={styles.satir}>
      <View style={styles.etiket}>{etiket(s.etiket)}</View>
      <View style={styles.tam}>
        <SkYazi rol="satirMetni" renk={renk(HUCRE_ROLU[s.rol ?? 'veri'])} mono tekSatir>{s.deger}</SkYazi>
      </View>
    </View>
  );
  return (
    <View testID={testID} style={styles.tablo}>
      <Satir
        sol={null}
        simdi={<SkYazi rol="rozet" renk={renk(HUCRE_ROLU[b0.rol])} tekSatir>{b0.ad}</SkYazi>}
        parcali={<SkYazi rol="rozet" renk={renk(HUCRE_ROLU[b1.rol])} tekSatir>{b1.ad}</SkYazi>}
      />
      {sutun !== null ? (
        <Satir testID={`${testID}-secim`} sol={null} simdi={sutun === 0 ? rozet : null} parcali={sutun === 1 ? rozet : null} />
      ) : null}
      {basliktanSonraCizgi ? cizgi('baslik-cizgi') : null}
      {satirlar.map(satir)}
      {ek.length > 0 ? cizgi('cizgi') : null}
      {ek.map(satir)}
      {tamSatir ? tam(tamSatir, 0) : null}
      {ekTamSatirlar.map((s, i) => tam(s, i + 1))}
    </View>
  );
};

/**
 * Kare 4 (iOS `SKIkiPlanKarnesi`): ÖNDE etiketi + rozet · plan adı (rolü) + fark · tutar/bitiş · tablo · YOUR PICK ·
 * karne notu (sunucunun `not[]`u, dersin şablonuyla; şablon yoksa satır yok). Öğretmen cümlesi ortak karnenin
 * (`TrainKarne` › `OgretmenCumlesi`). Her sayı sunucunun karnesinden (`sunum.p06Karnesi`); `plan` yoksa bölüm çizilmez.
 */
export const P06Karnesi: React.FC<KalipKarnesiProps> = ({ ders, karne }) => {
  const renk = useRenk();
  const oran = ders.sabitler?.FEE?.deger;
  const k = p06Karnesi(karne, typeof oran === 'number' && Number.isFinite(oran) ? oran : null);
  if (!k) return null;
  const notlar = (Array.isArray(karne.not) ? karne.not : []).flatMap(h => {
    const s = cumleSatiriCoz(h);
    const m = s ? cumleMetni(s, ders.sonucCumleleri ?? {}) : null;
    return m ? [m] : [];
  });
  return (
    <View testID="p06-karne" style={styles.karne}>
      <View style={styles.yatay}>
        <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{k.ondeEtiketi}</SkYazi></View>
        <SkRozet metin={k.rozet} rol="soluk" />
      </View>
      <View style={styles.yatay}>
        {k.onde ? <SkYazi testID="p06-karne-onde" rol="buyukDeger" renk={renk(HUCRE_ROLU[k.onde.rol])} tekSatir>{k.onde.metin}</SkYazi> : null}
        <SkYazi testID="p06-karne-fark" rol="buyukDeger" renk={renk('metin')} mono tekSatir>{k.fark}</SkYazi>
      </View>
      <SkYazi rol="satirMetni" renk={renk('soluk')} mono tekSatir>{k.alt}</SkYazi>
      <View style={styles.tabloUstu}>
        <IkiPlanTablosu testID="p06-karne-tablo" satirlar={k.ust} ek={k.alt2} tamSatir={{ etiket: k.dipTepeEtiketi, deger: k.dipTepe }} />
      </View>
      <View style={styles.yatay}>
        <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.ikiplan.secimin')}</SkYazi></View>
        <SkRozet testID="p06-karne-secim" metin={k.secim} rol="vurgu" />
      </View>
      {notlar.map((m, i) => (
        <SkYazi key={i} testID="p06-karne-not" rol="satirMetni" renk={renk('soluk')}>{m}</SkYazi>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  tablo: { gap: 6 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  etiket: { flex: 1.15, alignItems: 'flex-start' },
  deger: { flex: 1, alignItems: 'flex-end' },
  tam: { flex: 2, alignItems: 'flex-end' },
  cizgi: { height: 1 },
  karne: { gap: 6 },
  yatay: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  tabloUstu: { paddingTop: 4 },
});
