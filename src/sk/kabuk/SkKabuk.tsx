/**
 * Üst çubuk + ray satırını bir dünyanın KÖK EKRANINA takan sarmalayıcı
 * (A-10; iOS `SKKabuk` + `SKUstCam` + `SKSaatSeridi`).
 *
 * (B) seçimi iOS'takiyle aynı: chrome dünyanın KÖKÜNDE durur; bir çip bir
 * CH ekranını ittiğinde o ekran kendi başlığıyla gelir, ray görünmez.
 * İstisna (iOS `SKRayKoku`, M3 · I4-A): DÜNYA İÇİNDE açılan çip kökün yerine
 * geçer — üst çubuk + pil + ray yerinde, çip seçili (`rayCipi`).
 *
 * ═══ CAM CHROME — İÇERİKLE KAYAR (hüküm 37) ═══
 * Üst çubuk + ray CAM (`BlurView` + `rdlCam` = M0 `.chrome` zemin %62 +
 * bulanıklık; kırpan kapta, yalnız çubuk boyunda — Blok 567; bulanıklık `icerik`
 * hedefinden, GPU'da — Blok 577 `SkCam`); içerikle 1:1
 * yukarı kayar, tepeye dönünce geri gelir — solma,
 * gizlenme YOK. Durum çubuğu şeridi SABİT, malzemesiz: %55 → 0 gradyan.
 * Ofset dünya başına paylaşılan değer (`kaydirma.ts`); kaydırması olmayan
 * kökte 0 kalır ⇒ çubuk sabit, cam yine cam (KAYIP YOK — iOS 17.6 dalı).
 * Çubuk yerinden ayrıldığı an dokunuş kapanır (görünmez çubuk dokunuş yutmaz).
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { rdl } from './tema';
import { useSkDurum } from './durum';
import { SkKaydirma } from './kaydirma';
import { SkUstBar, UST_BAR_YUKSEKLIGI } from './SkUstBar';
import { SkRaySatiri, RAY_YUKSEKLIGI } from './SkRaySatiri';
import { SkDunyaKoku } from './SkDunyaKoku';
import { SkBosKok } from './SkBosKok';
import { cipIcerideAcilir } from './SkRaySatiri';
import { useKapsulOrtuPayi } from './SkAltNavigator';
import { ray, type SkDunyaAdi } from './sozlesme';
import { kapilariTazele } from './kapi';
import { SkCamHedefi, SkCamBulaniklik, camHedefi } from './SkCam';

/** iOS `SKSaatSeridi.tepe` — gradyanın tepe alfası (Instagram kaydı, ölçüldü). */
export const SAAT_SERIDI_TEPE = 0.55;

type Props = { dunya: SkDunyaAdi; kokeDon: () => void };

const AnimatedView = Animated.View;

export const SkKabuk: React.FC<Props> = ({ dunya, kokeDon }) => {
  const r = rdl();
  const insets = useSafeAreaInsets();
  // Ray kökte görünür: sunucu kapıları kök belirişinde bir kez okunur (iOS
  // `SKKokKatmani.kokGorundu` → `SKKapiDurumu.ortak.tazele()`; her kaynak kendi freniyle).
  React.useEffect(() => { kapilariTazele(); }, []);
  const pilDegeri = useSkDurum(s => s.pilDegeri(dunya));
  const rayCipi = useSkDurum(s => s.rayCipi[dunya]);
  const ofset = SkKaydirma.ustOfset(dunya);
  const cubukBoyu = insets.top + UST_BAR_YUKSEKLIGI + RAY_YUKSEKLIGI;
  const altPay = useKapsulOrtuPayi();

  const kayma = useAnimatedStyle(() => ({
    transform: [{ translateY: -Math.min(ofset.value, cubukBoyu) }],
  }));
  const dokunus = useAnimatedProps(() => ({
    pointerEvents: ofset.value <= 0.5 ? ('auto' as const) : ('none' as const),
  }));
  const cipler = ray(dunya, pilDegeri);
  // Seçili çip bu rayda ve içeride açılıyorsa kök onun boş köküdür (iOS `SKRayKoku.icerik`).
  const acikCip = rayCipi ? cipler.find(c => c.ad === rayCipi && cipIcerideAcilir(c)) : undefined;
  const etkinCip = acikCip?.ad ?? cipler[0]?.ad ?? null;

  return (
    <View testID={`sk-kabuk-${dunya}`} style={[styles.kok, { backgroundColor: r.zemin }]}>
      <SkCamHedefi ad={camHedefi.icerik(dunya)} style={[styles.icerik, { paddingTop: cubukBoyu, backgroundColor: r.zemin }]}>
        {acikCip && acikCip.hedef.tur === 'yol' ? (
          <SkBosKok key={acikCip.ad} yol={acikCip.hedef.yol} dunya={dunya} altPay={altPay} />
        ) : (
          <SkDunyaKoku dunya={dunya} pilDegeri={pilDegeri} altPay={altPay} />
        )}
      </SkCamHedefi>
      <AnimatedView style={[styles.cam, { paddingTop: insets.top }, kayma]} animatedProps={dokunus}>
        <View testID="sk-cam-zemin" pointerEvents="none" style={styles.camZemin}>
          <SkCamBulaniklik hedef={camHedefi.icerik(dunya)} miktar={16} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: r.cam }]} />
        </View>
        <SkUstBar dunya={dunya} />
        <SkRaySatiri dunya={dunya} etkinCip={etkinCip} kokeDon={kokeDon} />
      </AnimatedView>
      <LinearGradient
        pointerEvents="none"
        colors={[r.zemin.replace('#', 'rgba(').length ? `${r.zemin}${Math.round(SAAT_SERIDI_TEPE * 255).toString(16).padStart(2, '0')}` : r.zemin, 'transparent']}
        style={[styles.saat, { height: insets.top }]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  kok: { flex: 1 },
  icerik: { flex: 1 },
  // X124-r: ray hapları bandın 7 dp altına taşar (dokunma 44, görünen 37); cam kırparsa
  // taşan dokunuş Android'de hiç gelmez. Bulanıklık ve renk katmanı kendi `absoluteFill`inde kalır.
  cam: { position: 'absolute', left: 0, right: 0, top: 0, overflow: 'visible' },
  // Blok 567: Android `BlurView` örtü rengini `drawColor` ile çizer — kırpılmamış kapta
  // bu, çubuğun değil BÜTÜN içeriğin üstüne düşer (beyaz → #666464). Cam katmanı kendi
  // kırpan kabında: yalnız çubuk + ray boyunu örter (iOS `SKCamZemin` `.background`).
  camZemin: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
  saat: { position: 'absolute', left: 0, right: 0, top: 0 },
});
