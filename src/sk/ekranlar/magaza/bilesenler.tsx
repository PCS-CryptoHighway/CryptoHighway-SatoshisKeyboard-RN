/**
 * Mağazanın ortak parçaları (A-16) — iOS `PurchaseScreen.swift`in yardımcıları
 * (`SectionLabel` · `BulletRow` · `PackItem` · `GrantCollectionStrip` ·
 * düğme dili) RN'de, renkler `useTema()`den.
 *
 * Yazı: iOS bu ekranda iki dil konuşur — `.rdlYazi(rol)` (rol tablosu, temaya
 * bağlı) ve `.font(.inter(punto, ağırlık))` (CH ekranının SABİT Inter'i;
 * iOS `Font.swift` temaya bakmaz). İkisi ayrı tutulur: `rol` verilirse tema
 * rolü, `inter` verilirse Inter kesimi (`fontWeight` VERİLMEZ — A-7 notu:
 * Android ağırlıklı istekte sistem fontuna düşer), `mono` ise sistem mono.
 */
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { Text } from '../../harf/Metin';
import { useTema, type SkYaziRolu } from '../../tema';
import { his } from '../../kabuk/his';
import type { HisTuru } from '../../fx/fx';
import { MIkon } from './ikonlar';
import { alfa, MAGAZA_KIMLIK } from './renkler';
import { mT } from './dil';

// ── Yazı ───────────────────────────────────────────────────────────────

type InterAgirlik = 'regular' | 'medium' | 'semibold' | 'bold' | 'black';
const INTER_KESIM: Record<InterAgirlik, string> = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semibold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
  black: 'Inter-Black',
};

type YaziProps = {
  renk: string;
  rol?: SkYaziRolu;
  /** iOS `.inter(punto, weight:)`. */
  inter?: [number, InterAgirlik];
  /** iOS `.system(size:, weight:, design: .monospaced)`. */
  mono?: [number, '700' | '900' | '500' | '600'];
  italik?: boolean;
  ortala?: boolean;
  satir?: number;
  testID?: string;
  style?: StyleProp<TextStyle>;
  children: React.ReactNode;
};

export const MYazi: React.FC<YaziProps> = ({ renk, rol, inter, mono, italik, ortala, satir, testID, style, children }) => {
  const t = useTema();
  const temel: TextStyle = rol
    ? t.yazi[rol]
    : inter
    ? { fontFamily: INTER_KESIM[inter[1]], fontSize: inter[0], includeFontPadding: false }
    : mono
    ? { fontFamily: 'monospace', fontWeight: mono[1], fontSize: mono[0], includeFontPadding: false }
    : t.yazi.satirMetni;
  return (
    <Text
      testID={testID}
      numberOfLines={satir}
      style={[temel, { color: renk }, italik ? styles.italik : null, ortala ? styles.ortala : null, style]}
    >
      {children}
    </Text>
  );
};

// ── Düğmeler ───────────────────────────────────────────────────────────

type DugmeProps = {
  testID?: string;
  etiket: string;
  /** Dolgu (iOS `.fill(…)`); verilmezse çerçeveli ikincil düğme. */
  dolgu?: string;
  murekkep: string;
  cerceve?: string;
  kapali?: boolean;
  bekliyor?: boolean;
  /** iOS `.opacity(starterReady ? 1 : 0.5)` — fiyatı olmayan düğme sönük. */
  sonuk?: boolean;
  ikon?: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  /** iOS çağrı yerinin haptiği (varsayılan light; ör. abonelik yönet/planlar `.action, .medium`). */
  hisTuru?: HisTuru;
};

export const MDugme: React.FC<DugmeProps> = ({
  testID, etiket, dolgu, murekkep, cerceve, kapali, bekliyor, sonuk, ikon, onPress, style, hisTuru = 'light',
}) => (
  <Pressable
    testID={testID}
    accessibilityRole="button"
    accessibilityState={{ disabled: !!kapali, busy: !!bekliyor }}
    disabled={kapali}
    onPress={() => {
      his(hisTuru);
      onPress();
    }}
    style={({ pressed }) => [
      styles.dugme,
      {
        backgroundColor: dolgu ?? 'transparent',
        borderColor: cerceve ?? 'transparent',
        borderWidth: cerceve ? 1 : 0,
        opacity: sonuk ? 0.5 : pressed ? 0.82 : 1,
        transform: [{ scale: pressed ? 0.97 : 1 }],
      },
      style,
    ]}
  >
    {bekliyor ? (
      <ActivityIndicator testID={testID ? `${testID}-bekliyor` : undefined} color={murekkep} />
    ) : (
      <View style={styles.dugmeIc}>
        {ikon ? <MIkon ad={ikon} boy={14} renk={murekkep} /> : null}
        <MYazi renk={murekkep} inter={[14, 'bold']}>{etiket}</MYazi>
      </View>
    )}
  </Pressable>
);

// ── Satırlar ───────────────────────────────────────────────────────────

/** iOS `SectionLabel` — SF Symbol + metin, soluk. */
export const MBolumEtiketi: React.FC<{ ikon: string; metin: string }> = ({ ikon, metin }) => {
  const r = useTema().renk;
  return (
    <View style={styles.bolum}>
      <MIkon ad={ikon} boy={11} renk={r.soluk} />
      <MYazi renk={r.soluk} inter={[10, 'bold']}>{metin}</MYazi>
    </View>
  );
};

/** iOS `BulletRow` — 8pt nokta + metin. */
export const MMadde: React.FC<{ metin: string; renk: string }> = ({ metin, renk }) => {
  const r = useTema().renk;
  return (
    <View style={styles.madde}>
      <View style={[styles.nokta, styles.noktaUst, { backgroundColor: renk }]} />
      <MYazi renk={alfa(r.metin, 0.8)} inter={[12, 'medium']} style={styles.esnek}>{metin}</MYazi>
    </View>
  );
};

/**
 * iOS `PackItem` — nokta + metin. Kodex katmanı (`RelicLore`) Android'de YOK:
 * lore yoksa iOS da ⓘ çizmez ve dokunuş ölüdür; burada da aynı.
 */
export const MPaketSatiri: React.FC<{ metin: string; renk: string; testID?: string }> = ({ metin, renk, testID }) => {
  const r = useTema().renk;
  return (
    <View testID={testID} style={styles.madde}>
      <View style={[styles.nokta, styles.noktaOrta, { backgroundColor: renk }]} />
      <MYazi renk={alfa(r.metin, 0.8)} inter={[12, 'medium']} style={styles.esnek}>{metin}</MYazi>
    </View>
  );
};

/** iOS `offer.fault.storeNotReady` — fiyat gelmediyse düğmenin altındaki dürüst satır. */
export const MMagazaHazirDegil: React.FC<{ testID?: string }> = ({ testID }) => {
  const r = useTema().renk;
  return (
    <MYazi testID={testID} renk={r.solukIkincil} inter={[10, 'medium']} ortala>
      {mT('offer.fault.storeNotReady')}
    </MYazi>
  );
};

// ── Hediye şeridi (iOS `GrantCollectionStrip`) ───────────────────────────

/**
 * İçerik ikonları oyuncunun KENDİ envanterine bağlıdır: sahip olunan soluk +
 * ✓, eksik olan parlak + kademe halkası; altında "N YENİ YUVA" ya da "zaten
 * sende". Envanter okunamadıysa (`sahip = null`) hepsi "yeni" sayılır — iOS'un
 * dürüst varsayılanı (sahte kıtlık değil). Pixel-art eşya görseli Android'de
 * yok → kodun kısaltması çizilir (uydurma görsel yok).
 */
export const MHediyeSeridi: React.FC<{
  kodlar: readonly string[];
  vurgu: string;
  sahip: ReadonlySet<string> | null;
  testID?: string;
}> = ({ kodlar, vurgu, sahip, testID }) => {
  const r = useTema().renk;
  const sahipMi = (k: string) => !!sahip?.has(k);
  const yeni = kodlar.filter(k => !sahipMi(k)).length;
  return (
    <View testID={testID} style={styles.serit}>
      <View style={styles.seritIkonlar}>
        {kodlar.map(k => (
          <View
            key={k}
            testID={`${testID}-${k}${sahipMi(k) ? '-sahip' : ''}`}
            style={[
              styles.esyaKutusu,
              sahipMi(k) ? styles.sahipSoluk : null,
              { backgroundColor: r.kart, borderColor: sahipMi(k) ? r.cizgi : alfa(vurgu, 0.75) },
            ]}
          >
            <MYazi renk={r.metin} mono={[6, '900']}>{k.replace(/^ITM_/, '').replace(/^REFINEMENT_/, '').slice(0, 5)}</MYazi>
            {sahipMi(k) ? (
              <View style={styles.esyaTik}>
                <MIkon ad="checkmark.circle.fill" boy={9} renk={alfa(r.metin, 0.75)} />
              </View>
            ) : null}
          </View>
        ))}
      </View>
      {yeni > 0 ? (
        <MYazi renk={alfa(vurgu, 0.9)} rol="mantra">
          {yeni === 1 ? mT('purchase.grant.fillsOne') : mT('purchase.grant.fillsMany', yeni)}
        </MYazi>
      ) : (
        <MYazi renk={r.soluk} rol="mantra">{mT('purchase.subs.ownedRenews')}</MYazi>
      )}
    </View>
  );
};

// ── Durum satırı (OFFLINE / hata) ───────────────────────────────────────

/** Sunucuya ulaşılamadı → OFFLINE (A-10 `sk.m3.durum.offline` dilinin mağaza karşılığı). */
export const MDurumSatiri: React.FC<{ metin: string; testID?: string; alarm?: boolean }> = ({ metin, testID, alarm }) => {
  const r = useTema().renk;
  return (
    <View testID={testID} style={[styles.durum, alarm ? { backgroundColor: alfa(MAGAZA_KIMLIK.statusAlarm, 0.08), borderColor: alfa(MAGAZA_KIMLIK.statusAlarm, 0.3) } : { borderColor: r.cizgi }]}>
      {alarm ? <MIkon ad="exclamationmark.triangle.fill" boy={12} renk={MAGAZA_KIMLIK.statusAlarm} /> : null}
      <MYazi renk={alarm ? alfa(r.metin, 0.85) : r.solukIkincil} inter={[11, 'semibold']} style={styles.esnek}>
        {metin}
      </MYazi>
    </View>
  );
};

const styles = StyleSheet.create({
  italik: { fontStyle: 'italic' },
  ortala: { textAlign: 'center' },
  esnek: { flex: 1 },
  dugme: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  dugmeIc: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bolum: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 4 },
  madde: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  nokta: { width: 8, height: 8, borderRadius: 4 },
  noktaUst: { marginTop: 4 },
  noktaOrta: { alignSelf: 'center' },
  sahipSoluk: { opacity: 0.4 },
  serit: { gap: 6 },
  seritIkonlar: { flexDirection: 'row', gap: 6, paddingVertical: 2 },
  esyaKutusu: { width: 22, height: 22, borderRadius: 4, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  esyaTik: { position: 'absolute', top: -3, right: -3 },
  durum: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 12, borderWidth: 1 },
});
