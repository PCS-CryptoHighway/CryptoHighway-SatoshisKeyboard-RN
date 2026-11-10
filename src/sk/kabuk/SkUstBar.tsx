/**
 * Üst çubuk (A-10; iOS `SKUstBar`). Plan §0.3: çekmece · avatar · GUIDE · $ ·
 * gold · H2O · streak · sohbet · zil. Ölçüler M0 `chrome.js` SEMBOL `topbar`:
 * yükseklik 48 · aralık 4 · sağ şerit YATAY KAYDIRILABİLİR, çapa baştan.
 * Her uç düğme 44 pt hedef taşır; kenar payı YOK (iOS'ta ölçüldü: pay iki kez
 * ödenirdi). Sohbet Ranked terminalinde susar (M0 `chat = screen!=='ranked-terminal'`).
 * Çekmeceyi açan TEK yer ☰'dir (iOS nöbet Y5).
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import Avatar from '../../components/Avatar';
import { SkYazi } from './SkYazi';
import { SkIkon } from './SkIkon';
import { OLCU, rdl } from './tema';
import { skT, skTf } from './dil';
import { his } from './his';
import { useSkDurum } from './durum';
import { useUstBarOzeti, type SkUstBarOzeti } from './ustBarOzeti';
import { yolYurut } from './yol';
import { SifirYasasi } from '../sifir/sifir';
import { ZeroLaw } from '../ekranlar/ilerleme/kurallar';
import { SkRehberCipi } from '../deneme/SkRehberCipi';
import type { SkDunyaAdi } from './sozlesme';

export const UST_BAR_YUKSEKLIGI = 48;

type Props = { dunya: SkDunyaAdi };

export const SkUstBar: React.FC<Props> = ({ dunya }) => {
  const r = rdl();
  const navigation = useNavigation();
  const ozet = useUstBarOzeti();
  const mod = useSkDurum(s => s.mod);
  const cekmeceAc = useSkDurum(s => s.cekmeceAc);
  const sohbetVar = !(dunya === 'terminal' && mod === 'ranked');
  const git = (yol: string) => yolYurut(yol, navigation as never);

  const canlilikSesi = ozet.bagli
    ? ozet.cevrimici > 0
      ? skTf('activity.live.online', '%d ONLINE', ozet.cevrimici)
      : skT('activity.live.linking', 'LINKING')
    : skT('activity.live.reconnecting', 'RECONNECTING');

  return (
    <View testID="sk-ust-bar" style={styles.cubuk}>
      <Pressable
        testID="sk-cekmece-ac"
        accessibilityRole="button"
        accessibilityLabel={skT('sk.bar.menu', 'Menu')}
        onPress={() => { his(); cekmeceAc(); }}
        style={styles.hedef}
      >
        <SkIkon ad="line.3.horizontal" boy={16} renk={r.soluk} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={skT('sk.bar.me', 'Me')}
        onPress={() => { his(); git('profile'); }}
        style={styles.hedef}
      >
        <Avatar size={24} />
      </Pressable>
      <View
        accessibilityLabel={canlilikSesi}
        style={[styles.nokta, { backgroundColor: ozet.bagli ? r.brandCyan : r.brandAmber }]}
      />
      <View style={styles.seritKabi}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.serit}>
          {/* Blok 268: sunucu denemesi koşarken aynı yerde TRIAL saati; aksi hâlde GUIDE (bugünkü gibi). */}
          <SkRehberCipi deneme={ozet.deneme} onPress={() => { his(); git('tutorials'); }} />
          <Deger metin={ozet.para} renk={r.vurgu} onPress={() => git('wallet')} />
          <Deger metin={ozet.gold} etiket={skT('sk.birim.gold', 'gold')} renk={r.metin} onPress={() => git('wallet')} />
          {/* X114 D1 (iOS X97 #17): okunmamış H2O'da düğme yok — boş etiketli düğme ve fazladan aralık çizilmez. */}
          {ozet.h2o !== null ? (
            <Deger testID="sk-ust-bar-h2o" metin={ozet.h2o} etiket={skT('sk.birim.h2o', 'H2O')} renk={r.veri} onPress={() => git('wallet')} />
          ) : null}
          <Pressable
            testID="sk-ust-bar-seri"
            // iOS `ZeroLaw.daysVoice` (SKUstBar.swift:346): "12 day streak" · "Henüz günlük Streak yok, ilk gün".
            // Okunamayan seri (`null`) sayı da söz de basmaz; ses iOS gibi "CONNECTING…".
            accessibilityLabel={ozet.seri === null ? skT('sk.m3.durum.soruluyor', 'CONNECTING…') : ZeroLaw.daysVoice(ozet.seri)}
            // sk-rn-sk-streak (iOS 9a1a34fe `SKUstBar` 🔥 → `SKYol.skStreak`): SK dünyasında 🔥 SK'nin kendi
            // Streak sayfasını açar (M0 `streak`); CH Streak Protocol Pro rayı STREAK çipinde kalır.
            onPress={() => { his(); git('skStreak'); }}
            style={styles.seri}
          >
            <SkIkon ad="flame.fill" boy={12} renk={r.brandRed} />
            {/* iOS §9 D7 (M1-E · E-2): seri > 0'da "Day" sözcüğü DÜŞER (🔥 12); sesi `daysVoice` söyler. */}
            {ozet.seri !== null && ozet.seri > 0 ? (
              <SkYazi rol="satirMetni" renk={r.metin} mono>{String(ozet.seri)}</SkYazi>
            ) : ozet.seri === 0 ? (
              <SkYazi rol="satirMetni" renk={r.metin}>{SifirYasasi.dayOne}</SkYazi>
            ) : null}
          </Pressable>
        </ScrollView>
        <LinearGradient
          pointerEvents="none"
          colors={['transparent', r.zemin]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.solma}
        />
      </View>
      {sohbetVar && (
        <Pressable
          testID="sk-sohbet"
          accessibilityRole="button"
          accessibilityLabel={skT('sk.bar.chat', 'Chat')}
          onPress={() => { his(); git('worldChat'); }}
          style={styles.hedef}
        >
          <SkIkon ad="bubble.left" boy={16} renk={r.soluk} />
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={skT('sk.bar.notifications', 'Notifications')}
        onPress={() => { his(); git('notifications'); }}
        style={styles.hedef}
      >
        <SkIkon ad="bell.fill" boy={16} renk={r.soluk} />
        {ozet.okunmamis > 0 && (
          <View style={[styles.rozet, { backgroundColor: r.brandRed }]}>
            <SkYazi rol="rozet" renk={r.vurguUstu} mono tekSatir>{String(Math.min(ozet.okunmamis, 99))}</SkYazi>
          </View>
        )}
      </Pressable>
    </View>
  );
};

/** ⚠ DEĞER VE BİRİM AYRI METİNLERDİR: "gold" çevrilebilir, sayı değildir. */
const Deger: React.FC<{ metin: string; etiket?: string; renk: string; onPress: () => void; testID?: string }> = ({ metin, etiket, renk, onPress, testID }) => (
  <Pressable testID={testID} onPress={() => { his(); onPress(); }} style={styles.deger}>
    <SkYazi rol="satirMetni" renk={renk} mono>{metin}</SkYazi>
    {etiket ? <SkYazi rol="satirMetni" renk={renk}>{etiket}</SkYazi> : null}
  </Pressable>
);

/** Bakiye şeridi — çubuk ve çekmece aynı şeyi iki kez yazmasın (iOS `SKBakiyeSeridi`). */
export const SkBakiyeSeridi: React.FC<{ ozet: SkUstBarOzeti; renk: string }> = ({ ozet, renk }) => (
  <View style={styles.bakiye}>
    <SkYazi rol="satirMetni" renk={renk} mono>{ozet.para}</SkYazi>
    <SkYazi rol="satirMetni" renk={renk}>·</SkYazi>
    <SkYazi rol="satirMetni" renk={renk} mono>{ozet.gold}</SkYazi>
    <SkYazi rol="satirMetni" renk={renk}>{skT('sk.birim.gold', 'gold')}</SkYazi>
    {/* X114 D1: iOS `SKBakiyeSeridi` gibi okunmamış H2O şeritte de yok. */}
    {ozet.h2o !== null ? (
      <>
        <SkYazi rol="satirMetni" renk={renk}>·</SkYazi>
        <SkYazi testID="sk-bakiye-h2o" rol="satirMetni" renk={renk} mono>{ozet.h2o}</SkYazi>
        <SkYazi rol="satirMetni" renk={renk}>{skT('sk.birim.h2o', 'H2O')}</SkYazi>
      </>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  cubuk: { height: UST_BAR_YUKSEKLIGI, flexDirection: 'row', alignItems: 'center' },
  hedef: { width: OLCU.hedef, height: OLCU.hedef, alignItems: 'center', justifyContent: 'center' },
  nokta: { width: 5, height: 5, borderRadius: 2.5, marginRight: 8 },
  seritKabi: { flex: 1, minWidth: 0 },
  serit: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  solma: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 24 },
  // R7: bakiye ve seri dokunma alanı en az 44 dp (görsel yazı ölçüsü aynı).
  deger: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2, minWidth: OLCU.hedef, height: OLCU.hedef },
  seri: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, minWidth: OLCU.hedef, height: OLCU.hedef },
  rozet: {
    position: 'absolute', top: 5, right: 6, minWidth: 14, height: 14, borderRadius: 7,
    paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center',
  },
  bakiye: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
