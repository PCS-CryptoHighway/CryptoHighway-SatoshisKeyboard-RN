/**
 * A-15 · Ayar ekranlarının ortak parçaları — RENK ve YAZI yalnız `useTema()`.
 *
 * Rol kuralı (plan §0.3): aynı rol = aynı görünüm. İtilen ekranın başlık
 * çubuğu SK kabuğunun itilen boş kökününkiyle (`SkBosKokEkrani`) aynı gramer:
 * 44 pt, `‹` + `bolum` başlık, alt çizgi. Bölüm başlığı iOS
 * `SettingsSectionTitle` (büyük harf · `.bolum` · soluk). Uyarılar sistem
 * kutusu DEĞİL, kart (iOS `rdl_alert_guard` dersi: markasız sistem kutusu
 * tabandan artmaz; izin primer'ı da kart).
 */
import React, { type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, Switch, View, type TextProps, type StyleProp, type TextStyle } from 'react-native';
import { Text } from '../../harf/Metin';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import i18next from 'i18next';
import { useTema, temaStili, type SkYaziRolu } from '../../tema';
import type { Rdl } from '../../tema';
import { his } from '../../kabuk/his';
import type { HisTuru } from '../../fx/fx';

type YaziProps = TextProps & {
  rol: SkYaziRolu;
  renk?: keyof Rdl | string;
  tekSatir?: boolean;
  style?: StyleProp<TextStyle>;
};

/** `useTema()` ile tepkili metin (kabuğun `SkYazi`si çağrı anını okur). */
export const Yazi: React.FC<YaziProps> = ({ rol, renk = 'metin', tekSatir, style, children, ...rest }) => {
  const t = useTema();
  const r = t.renk as unknown as Record<string, string>;
  const color = typeof r[renk] === 'string' ? r[renk] : renk;
  return (
    <Text
      {...rest}
      numberOfLines={tekSatir ? 1 : rest.numberOfLines}
      adjustsFontSizeToFit={tekSatir}
      minimumFontScale={0.7}
      style={[t.yazi[rol], { color }, style]}
    >
      {children}
    </Text>
  );
};

const useStil = temaStili(t => ({
  ekran: { flex: 1, backgroundColor: t.renk.zemin },
  baslikCubugu: {
    height: t.olcu.hedef,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: t.renk.cizgi,
  },
  geri: { width: t.olcu.hedef - 12, height: t.olcu.hedef, justifyContent: 'center' },
  baslik: { flex: 1 },
  /** Başlık çubuğu gövdenin İLK ÇOCUĞU (iOS: üst şerit içerikle kayar) ama kenardan kenara. */
  tasma: { marginHorizontal: -16, marginTop: -16 },
  govde: { padding: 16, gap: 8 },
  kart: { ...t.rol.kart, gap: 12 },
  ayrac: { height: 1, backgroundColor: t.renk.cizgi },
  bolumSatiri: { flexDirection: 'row', alignItems: 'center', paddingTop: 12, paddingBottom: 4 },
  anahtarSatiri: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  anahtarMetni: { flex: 1, gap: 2 },
  perde: { flex: 1, backgroundColor: t.renk.ortu(0.55), justifyContent: 'center', paddingHorizontal: 20 },
  uyariKarti: { ...t.rol.kart, gap: 12, borderColor: t.renk.vurguCerceve },
  dugmeSatiri: { flexDirection: 'row', gap: 8, paddingTop: 4 },
  dugme: { flex: 1, minHeight: t.olcu.hedef, alignItems: 'center', justifyContent: 'center', borderRadius: t.olcu.dugmeKosesi },
  birincil: { backgroundColor: t.renk.vurgu },
  ikincil: { borderWidth: 1, borderColor: t.renk.cizgi },
  teyit: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 24,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    // X127-3: kayıt teyidi kapsülü = çukur (iOS `NotificationsSettingsView` `rdlCukur(0.55)`).
    backgroundColor: t.renk.cukur(0.55),
  },
}));

type EkranProps = { baslik: string; testID: string; children: ReactNode; ust?: ReactNode; alt?: ReactNode };

/** İtilen ayar ekranı: başlık çubuğu + kaydırılan gövde (iOS: üst şerit içerikle kayar). */
export const AyarEkrani: React.FC<EkranProps> = ({ baslik, testID, children, ust, alt }) => {
  const s = useStil();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  return (
    <View testID={testID} style={[s.ekran, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={[s.govde, { paddingBottom: 40 + insets.bottom }]} keyboardShouldPersistTaps="handled">
        <View style={[s.baslikCubugu, s.tasma]}>
          <Pressable
            testID={`${testID}-geri`}
            accessibilityRole="button"
            accessibilityLabel={i18next.t('tradeCards.goBack')}
            hitSlop={8}
            onPress={() => {
              // iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView "his:[YOK] — GERİ").
              navigation.goBack();
            }}
            style={s.geri}
          >
            <Yazi rol="bolum">‹</Yazi>
          </Pressable>
          <Yazi rol="bolum" tekSatir style={s.baslik}>{baslik}</Yazi>
        </View>
        {children}
      </ScrollView>
      {alt}
      {ust}
    </View>
  );
};

/** iOS `SettingsSectionTitle`. Büyük harf rolün kendisinden (`bolum` → uppercase). */
export const BolumBasligi: React.FC<{ baslik: string }> = ({ baslik }) => {
  const s = useStil();
  return (
    <View style={s.bolumSatiri} accessibilityRole="header">
      <Yazi rol="bolum" renk="soluk" tekSatir>{baslik}</Yazi>
    </View>
  );
};

export const AyarKarti: React.FC<{ children: ReactNode; testID?: string }> = ({ children, testID }) => {
  const s = useStil();
  return <View testID={testID} style={s.kart}>{children}</View>;
};

export const Ayrac: React.FC = () => <View style={useStil().ayrac} />;

type AnahtarProps = {
  testID: string;
  baslik: string;
  alt?: string;
  acik: boolean;
  degisti: (v: boolean) => void;
  kilitli?: boolean;
  /** Kilitliyken tek satır durum (ör. "NOT AVAILABLE") — neden kilitli olduğu yerinde söylenir. */
  durum?: string;
  sol?: ReactNode;
  /** Açılınca haptik (iOS satırının kendisi; varsayılan light). iOS bildirim anahtarları haptiksiz → `null`. */
  hisAcik?: HisTuru | null;
};

/** Başlık + alt satır + anahtar (iOS `Toggle` satırı). */
export const AnahtarSatiri: React.FC<AnahtarProps> = ({ testID, baslik, alt, acik, degisti, kilitli, durum, sol, hisAcik = 'light' }) => {
  const t = useTema();
  const s = useStil();
  return (
    <View style={s.anahtarSatiri}>
      {sol}
      <View style={s.anahtarMetni}>
        <Yazi rol="kartBasligi">{baslik}</Yazi>
        {alt ? <Yazi rol="satirMetni" renk="soluk">{alt}</Yazi> : null}
        {kilitli && durum ? <Yazi testID={`${testID}-durum`} rol="satir" renk="soluk" tekSatir>{durum}</Yazi> : null}
      </View>
      <Switch
        testID={testID}
        accessibilityLabel={baslik}
        value={acik}
        disabled={kilitli}
        onValueChange={v => {
          if (v && hisAcik) his(hisAcik);
          degisti(v);
        }}
        trackColor={{ true: t.renk.vurgu, false: t.renk.cizgi }}
        thumbColor={t.renk.metin}
      />
    </View>
  );
};

/**
 * `his` yalnız verilirse çalar (Blok 84): iOS karşılıkları sistem `.alert`i —
 * haptiksiz; tek istisna bildirim izni primer'ının CTA'sı (`.medium`).
 */
export type UyariDugmesi = { etiket: string; birincil?: boolean; his?: HisTuru; testID: string; basildi: () => void };

/** Kart biçiminde uyarı (perde + kart + iki kapsül kapı). Perdeye dokunmak = ilk (ikincil) kapı. */
export const UyariKarti: React.FC<{
  gorunur: boolean;
  testID: string;
  baslik: string;
  govde?: string;
  dugmeler: UyariDugmesi[];
  kapat: () => void;
}> = ({ gorunur, testID, baslik, govde, dugmeler, kapat }) => {
  const s = useStil();
  return (
    <Modal visible={gorunur} transparent animationType="fade" onRequestClose={kapat} statusBarTranslucent>
      <Pressable testID={`${testID}-perde`} style={s.perde} onPress={kapat} accessibilityRole="none">
        <Pressable testID={testID} style={s.uyariKarti} onPress={() => undefined} accessibilityViewIsModal>
          <Yazi rol="kartBasligi">{baslik}</Yazi>
          {govde ? <Yazi rol="satirMetni" renk="soluk">{govde}</Yazi> : null}
          <View style={s.dugmeSatiri}>
            {dugmeler.map(d => (
              <Pressable
                key={d.testID}
                testID={d.testID}
                accessibilityRole="button"
                onPress={() => {
                  if (d.his) his(d.his);
                  d.basildi();
                }}
                style={[s.dugme, d.birincil ? s.birincil : s.ikincil]}
              >
                <Yazi rol="dugme" renk={d.birincil ? 'vurguUstu' : 'metin'} tekSatir>{d.etiket}</Yazi>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

/** iOS W8 kayıt teyidi — 2 sn görünen kapsül; dokunuş almaz. */
export const KayitTeyidi: React.FC<{ gorunur: boolean; metin: string }> = ({ gorunur, metin }) => {
  const s = useStil();
  if (!gorunur) return null;
  return (
    <View testID="ayar-kayit-teyidi" pointerEvents="none" style={s.teyit}>
      <Yazi rol="bolum" renk="vurgu">✓ {metin}</Yazi>
    </View>
  );
};

/** Tek satır durum ya da hata (iOS toast'ının ekran içi karşılığı; sessiz düşüş yok). */
export const DurumSatiri: React.FC<{ metin: string; testID: string; hata?: boolean }> = ({ metin, testID, hata }) => (
  <Yazi testID={testID} rol="satirMetni" renk={hata ? 'zarar' : 'soluk'}>{metin}</Yazi>
);
