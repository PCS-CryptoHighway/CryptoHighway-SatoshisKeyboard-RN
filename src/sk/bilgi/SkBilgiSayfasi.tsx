/**
 * ⓘ sayfası (A-10; iOS `SKBilgiSayfasi`) — beş bölüm:
 * WHAT IT IS · HOW IT WORKS · IN THIS GAME · TRADE-OFFS · LIVE VALUES.
 * İlk dördü M0 `build/parts/info.js` sırası (karar); beşincisi M1-B3'ün eklediği.
 *
 * Ev: RN'in kendi `SheetHost`u (`@gorhom/bottom-sheet`, `AppNavigator`da
 * global) — ANDROID-MIMARI-NOTU §8 A-10 "ⓘ sheet'i (`SheetHost`)". İkinci bir
 * panel altyapısı yazılmaz; `custom` tipiyle açılır, zemin `rdlZemin`,
 * boy içeriğe göre (kısa sayfa uzun panel açmaz; iOS'ta iki kez ölçülen kusur).
 *
 * ⚠ HİÇBİR DEĞER BURADA ÜRETİLMEZ: LIVE VALUES'u açan yer doldurur; dizi
 *   boşsa bölüm çizilmez. `urun` alanı tipte yok, ekrana düşemez.
 */
import React from 'react';
import { Dimensions, ScrollView, StyleSheet, View, Pressable } from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSheetStore } from '../../store/sheetStore';
import { SkYazi } from '../kabuk/SkYazi';
import { OLCU, rdl } from '../kabuk/tema';
import { skT } from '../kabuk/dil';
import { his } from '../kabuk/his';
import { SkBilgiKatalog, type SkBilgiSayfa } from './SkBilgiKatalog';
import { SkIzBolumu, panelSayfasiDegistir } from '../uyanis/iz/SkIzBolumu';
import { useSeciliDil } from '../../localization/i18n';

export type SkCanliDeger = { etiket: string; deger: string };
export type SkBilgiIstegi = { kimlik: string; canli: SkCanliDeger[] };

/**
 * ⓘ panelinin tek ölçü kaynağı (iki katalog da buradan açar). iOS `panelBoyu`
 * eşi: `min(ölçülen gövde, ekranın %72'si)`. Sabit nokta yok: verilirse kısa
 * sayfa da ona kadar sürüklenir.
 */
export const bilgiPaneliSecenekleri = () => ({
  enableDynamicSizing: true,
  maxDynamicContentSize: Dimensions.get('window').height * 0.72,
  allowBackdropClose: true,
  wrapWithBase: false,
  backgroundStyle: { backgroundColor: rdl().zemin, borderTopLeftRadius: 0, borderTopRightRadius: 0 },
});

/** Sayfayı açar. Katalogda yoksa AÇMAZ (uydurma sayfa doğmaz). */
export const bilgiSayfasiAc = (istek: SkBilgiIstegi): boolean => {
  const sayfa = SkBilgiKatalog.sayfa(istek.kimlik);
  if (!sayfa) return false;
  useSheetStore.getState().open(
    'custom',
    {
      render: id => (
        <SkBilgiGovdesi id={id} kimlik={istek.kimlik} sayfa={sayfa} coz={() => SkBilgiKatalog.sayfa(istek.kimlik)} canli={istek.canli} />
      ),
    },
    bilgiPaneliSecenekleri(),
  );
  return true;
};

/**
 * `kimlik` (A-8): sayfanın SOURCE TRACE bölümü (kaynak izi kodları) için.
 * `kapat` (A-8): sayfa genel panelde değil bir sheet'in kendi katmanında
 * açıldıysa (cüzdan sheet'i) kapatan o katmandır.
 */
type GovdeProps = {
  id: string;
  kimlik?: string;
  sayfa: SkBilgiSayfa;
  /**
   * X122b: sayfayı ÇİZİM anında seçili dilde verir. Sheet kökün dil anahtarının
   * dışında yaşar (`AppNavigator` › `SheetHost`); açılışta yakalanan `sayfa`
   * dil değişince eski dilde kalıyor, başlıklar (`skT`) yeni dile geçiyordu.
   */
  coz?: () => SkBilgiSayfa | undefined;
  canli: SkCanliDeger[];
  kapat?: () => void;
};

export const SkBilgiGovdesi: React.FC<GovdeProps> = ({ id, kimlik, sayfa: acilistaki, coz, canli, kapat: disKapat }) => {
  // X122b: dile abone; başlık ve gövde aynı anda, aynı dilde çizilir.
  useSeciliDil();
  const sayfa = coz?.() ?? acilistaki;
  const r = rdl();
  const kapat = disKapat ?? (() => useSheetStore.getState().close(id));
  // Boyu ve kaydırmayı `SheetHost` yalnız kendi kaydırıcısından alır; düz
  // `ScrollView` ile panel hiç açılmaz. Cüzdan katmanı `Modal`: orada sheet yok.
  const Kaydirici = disKapat ? ScrollView : BottomSheetScrollView;
  // Panel ekranın dibine iner: üç düğmeli gezinmede DONE çubuğun altında kalırdı.
  const altBosluk = useSafeAreaInsets().bottom;
  const baslik = (metin: string, anahtar: string, ust = 16) => (
    <SkYazi rol="etiket" renk={r.soluk} tekSatir style={{ marginTop: ust }}>
      {skT(anahtar, metin)}
    </SkYazi>
  );
  const madde = (metin: string, renk: string, i: number) => (
    <View key={i} style={styles.madde}>
      <SkYazi rol="satirMetni" renk={r.bilgi}>›</SkYazi>
      <SkYazi rol="satirMetni" renk={renk} style={styles.maddeMetni}>{metin}</SkYazi>
    </View>
  );
  return (
    <Kaydirici testID="sk-bilgi-sayfasi" bounces={false} contentContainerStyle={[styles.govde, !disKapat && { paddingBottom: 24 + altBosluk }]}>
      {baslik('WHAT IT IS', 'sk.bilgi.ne', 0)}
      <SkYazi rol="kartBasligi" renk={r.vurgu} tekSatir style={styles.baslik}>{sayfa.baslik}</SkYazi>
      <SkYazi rol="satirMetni" renk={r.metin} style={styles.govdeMetni}>{sayfa.nedir}</SkYazi>
      {sayfa.nasil && sayfa.nasil.length > 0 && (
        <>
          {baslik('HOW IT WORKS', 'sk.bilgi.nasil')}
          {sayfa.nasil.map((s, i) => madde(s, r.metin, i))}
        </>
      )}
      {!!sayfa.prototip && (
        <>
          {baslik('IN THIS GAME', 'sk.bilgi.oyunda')}
          <SkYazi rol="satirMetni" renk={r.metin} style={styles.govdeMetni}>{sayfa.prototip}</SkYazi>
        </>
      )}
      {sayfa.dengeler && sayfa.dengeler.length > 0 && (
        <>
          {baslik('TRADE-OFFS', 'sk.bilgi.dengeler')}
          {sayfa.dengeler.map((s, i) => madde(s, r.soluk, i))}
        </>
      )}
      {canli.length > 0 && (
        <>
          {baslik('LIVE VALUES', 'sk.bilgi.canli')}
          {canli.map(d => (
            <View key={d.etiket} style={[styles.canli, { borderBottomColor: r.cizgi }]}>
              <SkYazi rol="etiket" renk={r.soluk} tekSatir>{d.etiket}</SkYazi>
              <SkYazi rol="satirMetni" renk={r.metin} mono tekSatir>{d.deger}</SkYazi>
            </View>
          ))}
        </>
      )}
      {kimlik && (
        <SkIzBolumu
          sayfa={kimlik}
          sayfaAc={disKapat ? undefined : p => panelSayfasiDegistir(id, () => bilgiSayfasiAc({ kimlik: p, canli: [] }))}
        />
      )}
      <Pressable
        testID="sk-bilgi-kapat"
        accessibilityRole="button"
        onPress={() => { his('light'); kapat(); }}
        style={[styles.kapat, { backgroundColor: r.brandCyan }]}
      >
        <SkYazi rol="dugme" renk={r.vurguUstu} tekSatir>{skT('sk.bilgi.kapat', 'DONE')}</SkYazi>
      </Pressable>
    </Kaydirici>
  );
};

const styles = StyleSheet.create({
  govde: { paddingHorizontal: 16, paddingBottom: 24, paddingTop: 12 },
  baslik: { marginTop: 2 },
  govdeMetni: { marginTop: 4 },
  madde: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 4 },
  maddeMetni: { flex: 1 },
  canli: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 28, borderBottomWidth: 1 },
  kapat: { marginTop: 16, minHeight: OLCU.hedef, borderRadius: OLCU.dugmeKosesi, alignItems: 'center', justifyContent: 'center' },
});
