/**
 * Çekmece = NOT DEFTERİ (A-10; iOS `SKCekmece` + `SKCekmeceIcerigi`).
 * Plan §0.3: dokuz rayın tamamı + rayda olmayan her CH yüzeyi, adıyla.
 * Genişlik 300 · zemin %40 · soldan sürükleyerek kapanır (RN `Sidebar` ile
 * aynı jest/yay) · başlık (avatar 32 + ad + bakiye şeridi) · kabuk anahtarı
 * KAYDIRMANIN ÜSTÜNDE (defteri karıştırırken kapak kaybolmaz) · satır 44.
 *
 * ⚠ ÇEKMECE RAYLARI TEKRAR YAZMAZ, sözleşmeden okur. Pro bir kez listelenir
 *   (rayı coin'e göre değişmez).
 * ⚠ D7 (sk-kabuk2 daralttı): yalnız `henuzYok` satır ÇİZİLMEZ; "SEALED"
 *   rozeti yok. Her `yol` satırı çizilir (eksiltme yasak) — Android'de ekranı
 *   yoksa dürüst boş kök İTİLİR (`SkBosKokEkrani`). Bir bölümün hiç satırı
 *   kalmazsa bölüm de çizilmez — boş başlık, bilgi yokluğunu bilgi varmış
 *   gibi gösterir.
 * ⚠ REPLAY TOUR satırı yok: RN 1.3'te coachmark turu yok (eksiltme değil, yok).
 * ⚠ SUNUCU KAPISI (iOS 9c31896f `SKCekmece.satirDugmesi` · `SKKapiDurumu`): ORDERS ·
 *   LIVE EVENTS · VIP · DAILY QUESTS satırı sunucu `available` değilse (okunmamış
 *   dahil) yerinde DURUR ama dürüst KAPALI çizilir — soluk etiket, `›` yerine
 *   `rozet` rolünde CLOSED, `disabled` (iOS `.disabled(!acik)`: basış haptik,
 *   kapanış, varış doğurmaz). Kapı tablosu ve ölçüm `kapi.ts`te.
 */
import React, { useCallback, useEffect } from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Avatar from '../../components/Avatar';
import { SkYazi } from './SkYazi';
import { OLCU, rdl, HAREKET } from './tema';
import { skT } from './dil';
import { his } from './his';
import { useSkDurum } from './durum';
import { useUstBarOzeti } from './ustBarOzeti';
import { SkBakiyeSeridi } from './SkUstBar';
import { SkKabukAnahtari } from './SkKabukAnahtari';
import {
  SOZLESME, SK_DUNYALAR, bolumDilAnahtari, cekmeceDilAnahtari, dunyaEtiketi, pilVarsayilani, ray,
  type SkCip, type SkDunyaAdi,
} from './sozlesme';
import { yolYurut } from './yol';
import { dunyaRotasi } from './SkAltNavigator';
import { kapiKapali, kapilariTazele, useKapaliKapilar } from './kapi';
import { kabukMetin } from './kabukMetin';

export const CEKMECE_GENISLIGI = 300;
const KAPANMA_ESIGI = 100;

type Satir = { cip: SkCip; dunya?: SkDunyaAdi; pil?: string };
type Bolum = { baslik: string; anahtar: string; satirlar: Satir[] };

/** Çekmecenin bölümleri — saf veri, D7 süzgeciyle (test sayar). */
export const cekmeceBolumleri = (): Bolum[] => {
  const b: Bolum[] = [];
  for (const d of SK_DUNYALAR) {
    for (const s of d.pil.secenekler) {
      if (d.ad === 'pro' && s.anahtar !== pilVarsayilani('pro')) continue;
      const baslik = d.ad === 'pro' ? 'PRO · CRYPTOHIGHWAY' : `${dunyaEtiketi(d.ad, 'fun')} · ${s.etiket}`;
      b.push({
        baslik,
        anahtar: 'sk.bolum.' + (d.ad === 'pro' ? 'pro.btc' : `${d.ad}.${s.anahtar}`),
        satirlar: ray(d.ad, s.anahtar).map(cip => ({ cip, dunya: d.ad, pil: s.anahtar })),
      });
    }
  }
  b.push({ baslik: 'MORE · SK', anahtar: 'sk.bolum.more.sk', satirlar: SOZLESME.cekmece.skFazlasi.map(cip => ({ cip })) });
  for (const x of SOZLESME.cekmece.bolumler) {
    b.push({ baslik: x.baslik, anahtar: bolumDilAnahtari(x.baslik), satirlar: x.satirlar.map(cip => ({ cip })) });
  }
  return b
    .map(x => ({ ...x, satirlar: x.satirlar.filter(satirCizilirMi) }))
    .filter(x => x.satirlar.length > 0);
};

/** D7 (sk-kabuk2): yalnız `henuzYok` satır düşer; her `yol` bir yere çıkar (boş kök dahil). */
export const satirCizilirMi = (s: Satir): boolean => s.cip.hedef.tur !== 'henuzYok';

export const SkCekmece: React.FC = () => {
  const r = rdl();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const acik = useSkDurum(s => s.cekmeceAcik);
  const kapatDurum = useSkDurum(s => s.cekmeceKapat);
  const dunyaSec = useSkDurum(s => s.dunyaSec);
  const pilSec = useSkDurum(s => s.pilSec);
  const ozet = useUstBarOzeti();
  const x = useSharedValue(-CEKMECE_GENISLIGI);
  const perde = useSharedValue(0);

  useEffect(() => {
    x.value = withSpring(acik ? 0 : -CEKMECE_GENISLIGI, HAREKET.panel);
    perde.value = withTiming(acik ? 1 : 0, { duration: HAREKET.reveal });
  }, [acik, x, perde]);

  // iOS `SKCekmece` `.onAppear { kapilar.tazele() }`: çekmece açılınca sunucu kapıları
  // (ORDERS · LIVE EVENTS · VIP · DAILY QUESTS) kendi frenleriyle yeniden okunur.
  useEffect(() => {
    if (acik) kapilariTazele();
  }, [acik]);
  const kapalilar = useKapaliKapilar();

  const kapat = useCallback(() => kapatDurum(), [kapatDurum]);

  const jest = Gesture.Pan()
    .onUpdate(e => {
      if (e.translationX < 0) x.value = e.translationX;
    })
    .onEnd(e => {
      if (-e.translationX > KAPANMA_ESIGI || e.velocityX < -500) runOnJS(kapat)();
      else x.value = withSpring(0, HAREKET.panel);
    });

  const paneStili = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const perdeStili = useAnimatedStyle(() => ({ opacity: perde.value }));

  const git = (s: Satir) => {
    his('light');
    kapat();
    // Önce kapan, sonra yürü — `SideMenuView.handleAction` zamanlaması.
    setTimeout(() => {
      if (s.cip.hedef.tur === 'yol') {
        yolYurut(s.cip.hedef.yol, navigation as never);
      } else if (s.cip.hedef.tur === 'kok' && s.dunya) {
        if (s.pil) pilSec(s.dunya, s.pil);
        dunyaSec(s.dunya);
        (navigation.navigate as (ad: string, p?: object) => void)(dunyaRotasi(s.dunya), { screen: 'SkKok' });
      }
    }, 180);
  };

  if (!acik) return null;
  return (
    <View testID="sk-cekmece" style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, styles.perde, perdeStili]}>
        <Pressable accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill} onPress={kapat} />
      </Animated.View>
      <GestureDetector gesture={jest}>
        <Animated.View style={[styles.pane, { backgroundColor: r.zemin, paddingTop: insets.top }, paneStili]}>
          <View style={styles.baslik}>
            <Avatar size={32} />
            <View style={styles.baslikMetin}>
              <SkYazi rol="bolum" renk={r.metin} tekSatir>{skT('sk.cekmece.baslik', "SATOSHI'S KEYBOARD")}</SkYazi>
              <SkBakiyeSeridi ozet={ozet} renk={r.soluk} />
            </View>
          </View>
          <View style={[styles.anahtar, { borderBottomColor: r.cizgi }]}>
            <SkKabukAnahtari kapanis={kapat} />
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.liste, { paddingBottom: 48 + insets.bottom }]}>
            {cekmeceBolumleri().map(b => (
              <View key={b.anahtar}>
                <SkYazi rol="etiket" renk={r.soluk} tekSatir style={styles.bolumBasligi}>
                  {skT(b.anahtar, b.baslik)}
                </SkYazi>
                {b.satirlar.map(s => {
                  // iOS `satirDugmesi`: `let kapali = kapilar.kapali(satir.hedef)` · `acik = hazirMi && !kapali`
                  // (`henuzYok` satır D7 ile hiç çizilmez → çizilen her satır hazır).
                  const kapali = kapiKapali(s.cip.hedef, kapalilar);
                  const satirAcik = !kapali;
                  return (
                    <Pressable
                      key={s.cip.ad}
                      testID={`sk-cekmece-${s.cip.ad}`}
                      accessibilityRole="button"
                      disabled={!satirAcik}
                      accessibilityState={{ disabled: !satirAcik }}
                      accessibilityHint={kapali ? kabukMetin('kabuk.kapi.ipucu') : undefined}
                      onPress={() => git(s)}
                      style={[styles.satir, { borderBottomColor: r.cizgi }]}
                    >
                      <SkYazi rol="satirMetni" renk={satirAcik ? r.metin : r.soluk} tekSatir style={styles.satirMetni}>
                        {skT(cekmeceDilAnahtari(s.cip), s.cip.ad)}
                      </SkYazi>
                      {satirAcik ? (
                        <SkYazi rol="satirMetni" renk={r.soluk}>›</SkYazi>
                      ) : (
                        <SkYazi rol="rozet" renk={r.soluk} tekSatir>{kabukMetin('kabuk.kapi.kapali')}</SkYazi>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </ScrollView>
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  perde: { backgroundColor: 'rgba(0,0,0,0.4)' },
  pane: { position: 'absolute', left: 0, top: 0, bottom: 0, width: Math.min(CEKMECE_GENISLIGI, Dimensions.get('window').width * 0.86) },
  baslik: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  baslikMetin: { flex: 1, gap: 2 },
  anahtar: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  liste: { paddingHorizontal: 16 },
  bolumBasligi: { paddingTop: 16, paddingBottom: 4 },
  satir: { height: OLCU.hedef, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 1 },
  satirMetni: { flex: 1 },
});
