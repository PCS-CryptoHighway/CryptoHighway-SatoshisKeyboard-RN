/**
 * Ray satırı (A-10; iOS `SKRaySatiri`). Plan §0.3: solda pil (radiogroup),
 * pilin ⓘ'si, ince ayraç, o pil tarafının çipleri. Pil rayı değiştirir ve o
 * rayın KÖKÜNE gider (M0 `rails.js` SEMBOL `pill click`).
 * Ölçüler M0 `modePill`/`rail pill`: üstten çizgi · yatay 12 · dikey 4 ·
 * öğe arası 2 · pil çerçeveli, seçenek yatay 8 dikey 2 · ⓘ 16 · ayraç 1×16.
 *
 * ═══ D7 (ANDROID-MIMARI-NOTU §2.1 A-10; sk-kabuk2 daralttı) ═══
 * Yalnız `henuzYok` çipler ÇİZİLMEZ — "yakında" yazılmaz. `yol` çipi HER ZAMAN
 * çizilir (eksiltme yasak): Android'de ekranı yoksa dürüst boş köke gider
 * (`yol.ts` › `bos`). Sayım sözleşmede kalır (ⓘ LIVE VALUES: "STOPS ON THIS
 * RAIL" bütün ray, "ALREADY BUILT" Android'de GERÇEK ekranı olanlar).
 *
 * ═══ ÇİPİN ÜÇ VARIŞI (iOS `SKRaySatiri.cipGit`, M3 · I4-A) ═══
 *   · `kok`  — köke dön, açık çip düşer;
 *   · `yol` + iOS `SKRayKoku.icindeAcilir` + Android'de boş kök — çip DÜNYA
 *     İÇİNDE açılır: üst çubuk + pil + ray yerinde, çip seçili;
 *   · `yol` (öteki) — ekran İTİLİR. RN'de gerçek ekranı olan CH çipleri bugün
 *     itilir (iOS onları da içeride açar) → A-12 (DURUM'da bilinen fark).
 *
 * ═══ SUNUCU KAPISI KAPALI ÇİP (iOS `SKRaySatiri.cipDugmesi` · I4-K2) ═══
 * Çip YERİNDE durur (eksiltme yasak), `solukIkincil` çizilir ve basılabilir
 * kalır — SESSİZ DEĞİL: basınca gitmez, nedenini söyler (`kapaliSoyle`:
 * uyarı haptiği + tost "Closed on the server right now"; iOS `.showInAppToast`
 * → RN `SheetAPI` notice). Kapılar `kapi.ts`.
 *
 * ═══ PRO PİYASA PİLİ (iOS M1-E · E-2) ═══
 * Pil seçili COIN'in piyasalarını gösterir: BTC · ETH/PAXG · SOL/KEY. Coin
 * tekrar basışla döner; pil yalnız piyasayı seçer, kök değişmez.
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SkYazi } from './SkYazi';
import { OLCU, rdl } from './tema';
import { skT } from './dil';
import { his } from './his';
import { useSkDurum } from './durum';
import { kabukMetin } from './kabukMetin';
import { kapiKapali, useKapaliKapilar } from './kapi';
import { SheetAPI } from '../../store/sheetStore';
import {
  PRO_COINLER, cipDilAnahtari, dunyaPili, icindeAcilir, pilDilAnahtari, proCoinBul, ray,
  type SkCip, type SkDunyaAdi,
} from './sozlesme';
import { bosKok, yolEkraniVarMi, yolYurut } from './yol';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import type { SkCanliDeger } from '../bilgi/SkBilgiSayfasi';

/**
 * Satırın GERÇEK yüksekliği: dokunma hedefi + üst çizgi. Sabit ile çizim ayrışırsa
 * cam içeriğin üstüne biner (X76 R1: 30 sanılan satır 53 dp çiziliyordu, içeriğin
 * ilk 23 dp'si camın altında kalıyordu). Görsel pil ve çip ölçüsü değişmedi.
 */
export const RAY_YUKSEKLIGI = OLCU.hedef + 1;

/** Çip Android'de çizilir mi (D7: yalnız `henuzYok` düşer). */
export const cipCizilirMi = (cip: SkCip): boolean => cip.hedef.tur !== 'henuzYok';

/** Çip dünya İÇİNDE mi açılır: iOS kümesinde VE Android varışı boş kök. */
export const cipIcerideAcilir = (cip: SkCip): boolean =>
  cip.hedef.tur === 'yol' && icindeAcilir(cip.hedef.yol) && bosKok(cip.hedef.yol) !== undefined;

/** Çipin Android'de bugün GERÇEK bir varışı var mı (kök ya da ekranı olan yol). */
const cipEkraniVar = (cip: SkCip): boolean =>
  cip.hedef.tur === 'kok' || (cip.hedef.tur === 'yol' && yolEkraniVarMi(cip.hedef.yol));

/**
 * Pil ⓘ'sinin LIVE VALUES bölümü — iOS `SKRayBilgisi.canli`. Üç sayı da
 * ÖLÇÜMDÜR; hiçbiri metne yazılmadı.
 */
export const rayCanliDegerleri = (d: SkDunyaAdi, pilDegeri: string): SkCanliDeger[] => {
  const cipler = ray(d, pilDegeri);
  // Pro'da pil piyasanın coin'ine göre (iOS M1-E · E-2).
  const proCoin = d === 'pro' ? proCoinBul(pilDegeri) ?? pilDegeri : '';
  const secenekler = dunyaPili(d, proCoin).secenekler;
  const etiket = secenekler.find(s => s.anahtar === pilDegeri)?.etiket ?? pilDegeri;
  const liste: SkCanliDeger[] = [
    { etiket: skT('sk.bilgi.canli.secili', 'SELECTED'), deger: etiket },
    { etiket: skT('sk.bilgi.canli.durak', 'STOPS ON THIS RAIL'), deger: String(cipler.length) },
    { etiket: skT('sk.bilgi.canli.acik', 'ALREADY BUILT'), deger: String(cipler.filter(cipEkraniVar).length) },
  ];
  if (d === 'pro') {
    // Tekrar basış COIN'i döndürür (iOS Y4d): sıradaki coin, piyasa değil.
    const ix = Math.max(0, PRO_COINLER.indexOf(proCoin));
    liste.push({
      etiket: skT('sk.bilgi.canli.sonraki', 'NEXT ON PRESS'),
      deger: PRO_COINLER[(ix + 1) % PRO_COINLER.length],
    });
  }
  return liste;
};

type Props = {
  dunya: SkDunyaAdi;
  /** Ekranda duran çipin adı — kökteysek rayın ilk çipi. */
  etkinCip: string | null;
  /** Kök çipi: yığın köke döner. */
  kokeDon: () => void;
};

export const SkRaySatiri: React.FC<Props> = ({ dunya: d, etkinCip, kokeDon }) => {
  const r = rdl();
  const navigation = useNavigation();
  const pilDegeri = useSkDurum(s => s.pilDegeri(d));
  const proCoin = useSkDurum(s => s.proCoin);
  const pilSec = useSkDurum(s => s.pilSec);
  const cipSec = useSkDurum(s => s.cipSec);
  const pil = dunyaPili(d, proCoin);
  const cipler = ray(d, pilDegeri);
  const kapalilar = useKapaliKapilar();

  const cipGit = (cip: SkCip) => {
    if (cip.hedef.tur === 'kok') {
      cipSec(d, undefined);
      kokeDon();
    } else if (cipIcerideAcilir(cip)) {
      cipSec(d, cip.ad);
      kokeDon();
    } else if (cip.hedef.tur === 'yol') {
      yolYurut(cip.hedef.yol, navigation as never);
    }
  };
  /** Kapısı kapalı çipin cevabı — çipin adı + "şu an sunucuda kapalı" (iOS `kapaliSoyle`). */
  const kapaliSoyle = (cip: SkCip) => {
    his('uyari');
    SheetAPI.open(
      'notice',
      { title: skT(cipDilAnahtari(cip), cip.ad), message: kabukMetin('kabuk.kapi.ipucu'), autoDismissMs: 4000 },
      { allowBackdropClose: true },
    );
  };
  /** Pil dokunuşu: rayı değiştirir ve o rayın köküne gider. Pro'da yalnız piyasayı seçer. */
  const secim = (anahtar: string) => {
    if (anahtar === pilDegeri) return;
    his('light');
    pilSec(d, anahtar);
    if (d === 'pro') return;
    const ilk = ray(d, anahtar)[0];
    if (ilk) cipGit(ilk);
  };

  return (
    <View testID={`sk-ray-${d}`} style={[styles.satir, { borderTopColor: r.cizgi }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.icerik}>
        <View accessibilityRole="radiogroup" accessibilityLabel={skT('sk.rail.mode', 'Mode')} style={styles.pil}>
          <View pointerEvents="none" style={[styles.pilCerceve, { borderColor: r.cizgi }]} />
          {pil.secenekler.map(s => {
            const secili = s.anahtar === pilDegeri;
            return (
              <Pressable
                key={s.anahtar}
                testID={`sk-pil-${d}-${s.anahtar}`}
                accessibilityRole="radio"
                accessibilityState={{ selected: secili, checked: secili }}
                onPress={() => secim(s.anahtar)}
                style={styles.hedef}
              >
                <View style={[styles.secenek, secili && { backgroundColor: r.brandCyan }]}>
                  <SkYazi rol="rozet" renk={secili ? r.vurguUstu : r.soluk} tekSatir>
                    {skT(pilDilAnahtari(s), s.etiket)}
                  </SkYazi>
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.bilgi}>
          <SkBilgiDugmesi kimlik={pil.bilgiKimligi} canli={rayCanliDegerleri(d, pilDegeri)} />
        </View>
        <View style={[styles.ayrac, { backgroundColor: r.cizgi }]} />
        {cipler.filter(cipCizilirMi).map(cip => {
          const etkin = cip.ad === etkinCip;
          const kapali = kapiKapali(cip.hedef, kapalilar);
          return (
            <Pressable
              key={cip.ad}
              testID={`sk-cip-${cip.ad}`}
              accessibilityRole="button"
              accessibilityState={{ selected: etkin }}
              accessibilityValue={{ text: kapali ? kabukMetin('kabuk.kapi.ipucu') : undefined }}
              onPress={() => { if (kapali) kapaliSoyle(cip); else { his('light'); cipGit(cip); } }}
              style={styles.hedef}
            >
              <View style={[styles.cip, etkin && { backgroundColor: r.vurgu10 }]}>
                <SkYazi rol="satirMetni" renk={etkin ? r.vurgu : kapali ? r.solukIkincil : r.soluk} tekSatir>
                  {skT(cipDilAnahtari(cip), cip.ad)}
                </SkYazi>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  satir: { borderTopWidth: 1 },
  icerik: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 12, height: OLCU.hedef },
  /** Dokunma alanı 44 dp; pil çerçevesi ve çip zemini içeride eski ölçüsünde çizilir (R7). */
  hedef: { minWidth: OLCU.hedef, height: OLCU.hedef, alignItems: 'center', justifyContent: 'center' },
  pil: { flexDirection: 'row', alignItems: 'center', height: OLCU.hedef, paddingHorizontal: 3 },
  pilCerceve: { position: 'absolute', left: 0, right: 0, top: 11, bottom: 11, borderWidth: 1, borderRadius: OLCU.dugmeKosesi },
  secenek: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: OLCU.cipKosesi },
  bilgi: { paddingHorizontal: 4, height: OLCU.hedef, justifyContent: 'center' },
  ayrac: { width: 1, height: 16, marginRight: 4 },
  cip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: OLCU.cipKosesi },
});
