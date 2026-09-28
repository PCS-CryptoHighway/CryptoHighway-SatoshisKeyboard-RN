/**
 * Ray satırı (A-10; iOS `SKRaySatiri`). Plan §0.3: solda pil (radiogroup),
 * pilin ⓘ'si, ince ayraç, o pil tarafının çipleri. Pil rayı değiştirir ve o
 * rayın KÖKÜNE gider (M0 `rails.js` SEMBOL `pill click`).
 * Ölçüler M0 `modePill`/`rail pill`: üstten çizgi · yatay 12 · dikey 4 ·
 * öğe arası 2 · pil çerçeveli, seçenek yatay 8 dikey 2 · ⓘ 16 · ayraç 1×16.
 *
 * ═══ D7 (ANDROID-MIMARI-NOTU §2.1 A-10) ═══
 * `henuzYok` çipler ve RN'de ekranı OLMAYAN `yol` çipleri ÇİZİLMEZ — "yakında"
 * yazılmaz. Sayım sözleşmede kalır (ⓘ LIVE VALUES onu okur: "STOPS ON THIS
 * RAIL" bütün ray, "ALREADY BUILT" bugün gidilebilenler).
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SkYazi } from './SkYazi';
import { OLCU, rdl } from './tema';
import { skT } from './dil';
import { his } from './his';
import { useSkDurum } from './durum';
import { cipDilAnahtari, dunya, pilDilAnahtari, ray, type SkCip, type SkDunyaAdi } from './sozlesme';
import { yolHazirMi, yolYurut } from './yol';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import type { SkCanliDeger } from '../bilgi/SkBilgiSayfasi';

export const RAY_YUKSEKLIGI = 4 + 22 + 4;

/** Çip bugün Android'de çizilir mi (D7). */
export const cipCizilirMi = (cip: SkCip): boolean =>
  cip.hedef.tur === 'kok' || (cip.hedef.tur === 'yol' && yolHazirMi(cip.hedef.yol));

/**
 * Pil ⓘ'sinin LIVE VALUES bölümü — iOS `SKRayBilgisi.canli`. Üç sayı da
 * ÖLÇÜMDÜR; hiçbiri metne yazılmadı.
 */
export const rayCanliDegerleri = (d: SkDunyaAdi, pilDegeri: string): SkCanliDeger[] => {
  const cipler = ray(d, pilDegeri);
  const secenekler = dunya(d).pil.secenekler;
  const etiket = secenekler.find(s => s.anahtar === pilDegeri)?.etiket ?? pilDegeri;
  const liste: SkCanliDeger[] = [
    { etiket: skT('sk.bilgi.canli.secili', 'SELECTED'), deger: etiket },
    { etiket: skT('sk.bilgi.canli.durak', 'STOPS ON THIS RAIL'), deger: String(cipler.length) },
    { etiket: skT('sk.bilgi.canli.acik', 'ALREADY BUILT'), deger: String(cipler.filter(cipCizilirMi).length) },
  ];
  if (d === 'pro') {
    const ix = secenekler.findIndex(s => s.anahtar === pilDegeri);
    if (ix >= 0) {
      liste.push({
        etiket: skT('sk.bilgi.canli.sonraki', 'NEXT ON PRESS'),
        deger: secenekler[(ix + 1) % secenekler.length].etiket,
      });
    }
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
  const pilSec = useSkDurum(s => s.pilSec);
  const tanim = dunya(d);
  const cipler = ray(d, pilDegeri);

  const cipGit = (cip: SkCip) => {
    if (cip.hedef.tur === 'kok') kokeDon();
    else if (cip.hedef.tur === 'yol') yolYurut(cip.hedef.yol, navigation as never);
  };
  /** Pil dokunuşu: rayı değiştirir ve o rayın köküne gider. Pro'da coin seçer. */
  const secim = (anahtar: string) => {
    if (anahtar === pilDegeri) return;
    his('light');
    pilSec(d, anahtar);
    const ilk = ray(d, anahtar)[0];
    if (ilk) cipGit(ilk);
  };

  return (
    <View testID={`sk-ray-${d}`} style={[styles.satir, { borderTopColor: r.cizgi }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.icerik}>
        <View accessibilityRole="radiogroup" accessibilityLabel={skT('sk.rail.mode', 'Mode')} style={[styles.pil, { borderColor: r.cizgi }]}>
          {tanim.pil.secenekler.map(s => {
            const secili = s.anahtar === pilDegeri;
            return (
              <Pressable
                key={s.anahtar}
                testID={`sk-pil-${d}-${s.anahtar}`}
                accessibilityRole="radio"
                accessibilityState={{ selected: secili, checked: secili }}
                onPress={() => secim(s.anahtar)}
                style={[styles.secenek, secili && { backgroundColor: r.brandCyan }]}
              >
                <SkYazi rol="rozet" renk={secili ? r.vurguUstu : r.soluk} tekSatir>
                  {skT(pilDilAnahtari(s), s.etiket)}
                </SkYazi>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.bilgi}>
          <SkBilgiDugmesi kimlik={tanim.pil.bilgiKimligi} canli={rayCanliDegerleri(d, pilDegeri)} />
        </View>
        <View style={[styles.ayrac, { backgroundColor: r.cizgi }]} />
        {cipler.filter(cipCizilirMi).map(cip => {
          const etkin = cip.ad === etkinCip;
          return (
            <Pressable
              key={cip.ad}
              testID={`sk-cip-${cip.ad}`}
              accessibilityRole="button"
              accessibilityState={{ selected: etkin }}
              onPress={() => { his('light'); cipGit(cip); }}
              style={[styles.cip, etkin && { backgroundColor: r.vurgu10 }]}
            >
              <SkYazi rol="satirMetni" renk={etkin ? r.vurgu : r.soluk} tekSatir>
                {skT(cipDilAnahtari(cip), cip.ad)}
              </SkYazi>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  satir: { borderTopWidth: 1 },
  icerik: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 12, paddingVertical: 4 },
  pil: { flexDirection: 'row', alignItems: 'center', padding: 2, borderWidth: 1, borderRadius: OLCU.dugmeKosesi },
  secenek: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: OLCU.cipKosesi },
  bilgi: { paddingHorizontal: 4, height: OLCU.hedef, justifyContent: 'center' },
  ayrac: { width: 1, height: 16, marginRight: 4 },
  cip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: OLCU.cipKosesi },
});
