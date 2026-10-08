/**
 * Android'de henüz ekranı olmayan bir yolun DÜRÜST BOŞ KÖKÜ (sk-kabuk2;
 * iOS `SKM3KokIskeleti` + `SKYuzeyKarti` + `SKYuzeyDurumu`).
 *
 * Kökün içi: ekranın adı (çipin/satırın KENDİ dil anahtarı — ikinci ad doğmaz),
 * ⓘ (iOS kökünün kimliği; katalogda yoksa çizilmez) ve TEK SATIR durum.
 * Plan §0.3: *"her şey gerçek … bağlantı yoksa OFFLINE"* — bu kökün Android'de
 * bir servisi YOK, yani veri gelmiyor ve bunun dürüst adı OFFLINE'dır. Örnek
 * kart, sahte havuz, "yakında" nesri YOK. Ekran doğunca `yol.ts`te `bos` →
 * `rota` olur ve bu kök o yoldan kendiliğinden çekilir.
 *
 * İki yerde çizilir:
 *   · DÜNYA İÇİNDE (ray çipi, iOS `SKRayKoku`): üst çubuk + pil + ray yerinde,
 *     çip seçili; başlığı ray taşır, kök kendi başlık çubuğunu çizmez.
 *   · İTİLEN (çekmece satırı): `SkBosKokEkrani`, geri tuşu + kendi başlığı.
 *
 * ⚠ KİLOMETRE TAŞI OYUNCUYA ÇİZİLMEZ: `bos` gerekçesi yalnız kodda yaşar.
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import i18next from 'i18next';
import { SkYazi } from './SkYazi';
import { OLCU, rdl } from './tema';
import { skT } from './dil';
import { his } from './his';
import { useSkKaydirma } from './kaydirma';
import { yolAdi, type SkDunyaAdi, type SkYol } from './sozlesme';
import { bosKok } from './yol';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';

/** iOS `SKM3KokDurumu` — üçüncü hâl (veri var) iskelet değil, ekranın kendisidir. */
export type SkBosKokDurumu = 'offline' | 'bos' | 'kapali';

const DURUM_METNI: Record<SkBosKokDurumu, [string, string]> = {
  offline: ['sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED'],
  bos: ['sk.m3.durum.bos', 'EMPTY · NO ENTRIES YET'],
  kapali: ['sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER'],
};

type KartProps = {
  baslik: string;
  dilAnahtari: string;
  bilgi?: string;
  durum?: SkBosKokDurumu;
};

/** iOS `SKYuzeyKarti { SKYuzeyDurumu }` — başlık + ⓘ, gövde tek satır. */
export const SkBosKokKarti: React.FC<KartProps> = ({ baslik, dilAnahtari, bilgi, durum = 'offline' }) => {
  const r = rdl();
  const [anahtar, yedek] = DURUM_METNI[durum];
  return (
    <View style={[styles.kart, { backgroundColor: r.kart, borderColor: r.cizgi }]}>
      <View style={styles.baslikSatiri}>
        <SkYazi rol="kartBasligi" renk={r.metin} tekSatir>{skT(dilAnahtari, baslik)}</SkYazi>
        {bilgi ? <SkBilgiDugmesi kimlik={bilgi} /> : null}
      </View>
      <SkYazi testID="sk-bos-kok-durum" rol="satirMetni" renk={r.soluk} tekSatir>{skT(anahtar, yedek)}</SkYazi>
    </View>
  );
};

type Props = {
  yol: SkYol;
  /** Dünya içinde çizilirken kaydırma kanalı o dünyanınki (üst cam içerikle kayar). */
  dunya?: SkDunyaAdi;
  altPay?: number;
  /**
   * Sunucu kapısı kapalı (iOS `SKCipKapisi` · KARAR 61): yol Android'de ekranlı olsa
   * da bu sunucuda AÇIK DEĞİL → aynı kök `kapali` hâliyle ("NOT OPEN ON THIS SERVER").
   * Kapı varışta okunur (ör. `ekranlar/gorev/rotalar.ts` › `dailyQuests`).
   */
  durum?: SkBosKokDurumu;
};

/** Yolun boş kökü: kart + kaydırma bağlamı. Tanımı yoksa (ve kapı kapalı değilse) hiçbir şey çizmez (test sayar). */
export const SkBosKok: React.FC<Props> = ({ yol, dunya, altPay = 0, durum }) => {
  const r = rdl();
  const tanim = bosKok(yol);
  const ad = yolAdi(yol);
  const kaydirma = useSkKaydirma(dunya ?? 'terminal');
  if ((!tanim && durum !== 'kapali') || !ad) return null;
  return (
    <ScrollView
      testID={`sk-bos-kok-${yol}`}
      {...(dunya ? kaydirma : null)}
      style={{ backgroundColor: r.zemin }}
      contentContainerStyle={[styles.govde, { paddingBottom: 12 + altPay }]}
    >
      <SkBosKokKarti baslik={ad.ad} dilAnahtari={ad.dilAnahtari} bilgi={tanim?.bilgi} durum={durum} />
    </ScrollView>
  );
};

/** Çekmece satırından İTİLEN boş kök — geri tuşu + kendi başlığı (iOS `pageTitle`). */
export const SkBosKokEkrani: React.FC = () => {
  const r = rdl();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const p = useRoute().params as { yol?: SkYol; durum?: SkBosKokDurumu } | undefined;
  const yol = p?.yol;
  const ad = yol ? yolAdi(yol) : undefined;
  return (
    <View style={[styles.ekran, { backgroundColor: r.zemin, paddingTop: insets.top }]}>
      <View style={[styles.baslikCubugu, { borderBottomColor: r.cizgi }]}>
        <Pressable
          testID="sk-bos-kok-geri"
          accessibilityRole="button"
          // iOS'ta sistemin geri tuşu (OS çevirir); burada uygulamanın mevcut EN/TR anahtarı.
          accessibilityLabel={i18next.t('tradeCards.goBack')}
          hitSlop={8}
          onPress={() => {
            // iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView "his:[YOK] — GERİ").
            navigation.goBack();
          }}
          style={styles.geri}
        >
          <SkYazi rol="bolum" renk={r.metin}>‹</SkYazi>
        </Pressable>
        {ad ? (
          <SkYazi rol="bolum" renk={r.metin} tekSatir style={styles.baslik}>{skT(ad.dilAnahtari, ad.ad)}</SkYazi>
        ) : null}
      </View>
      {yol ? <SkBosKok yol={yol} durum={p?.durum} /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  govde: { padding: 12 },
  kart: { gap: 8, padding: OLCU.kartIcBosluk, borderRadius: OLCU.kartKosesi, borderWidth: 1 },
  baslikSatiri: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ekran: { flex: 1 },
  baslikCubugu: { height: OLCU.hedef, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8, borderBottomWidth: 1 },
  geri: { width: OLCU.hedef - 12, height: OLCU.hedef, justifyContent: 'center' },
  baslik: { flex: 1 },
});
