/**
 * ORDER HUB PARÇALARI — iOS `OrderHubView.swift`in özel görünümleri (A-20):
 * `OrderHeroBanner` · `OrderHomecomingBanner` · `CrestHall` ·
 * `OrderConvergenceUrgencyCard` · `OrderJoinPromise` · `OrderDarkPromise`
 * + `checkVictory` töreni.
 *
 * Her parça yalnız sunucunun verdiğini çizer; veri yoksa parça hiç doğmaz.
 * Hareketler tek atış (`hareket.tsx`).
 *
 * ⚠ SES: iOS hero'da doktrin leitmotif'i (oturumda bir kez) ve eşleşmede
 * `win` çalar. RN'de ses katmanı yok (A-5'in ses kararı bekliyor) → Android
 * bugün yalnız haptik. Bu bir eksik, DURUM'da açık maddedir.
 */
import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HAREKET, golgeTarifi, useTema } from '../../../tema';
import { his } from '../../../kabuk/his';
import { lonca } from '../dil';
import { DOKTRINLER, KIMLIK_AKSANI, alfa, doktrin } from '../kimlik';
import { LoncaIkon } from '../ikon';
import { Yazi, inter, mono } from '../ortak';
import { kisaSayi } from '../bicim';
import { oranMetni, seciliParaDili } from '../../../sayi/sayi';
import { Belir, Bloom, RadyalLeke, YildizAlani, useBelirme } from './hareket';

// ── Hero ──────────────────────────────────────────────────────────────────

export const HERO_YUKSEKLIGI = 176;

/** iOS `OrderHeroBanner.greetedThisSession` — selam oturumda bir kez (spam yok). */
let heroSelamlandi = false;

export const OrderHero: React.FC<{
  benimOrder: string | null;
  aksan: string;
  uyeler: number | null;
  doktrinSatiri: string | null;
  halkAdi: string | null;
}> = ({ benimOrder, aksan, uyeler, doktrinSatiri, halkAdi }) => {
  const t = useTema();
  // iOS OrderHubView.entrance: karakter selamı oturumda bir kez (doktrin sting'i + light).
  useEffect(() => {
    if (!benimOrder || !doktrin(benimOrder) || heroSelamlandi) return;
    heroSelamlandi = true;
    his('light');
  }, [benimOrder]);
  const { width } = useWindowDimensions();
  const bloom = useBelirme(HAREKET.ceremony);
  const metin = useBelirme(HAREKET.arrive, 120);
  const ikon = useBelirme(HAREKET.arrive);
  return (
    <View testID="orders-hero" style={[styles.hero, { height: HERO_YUKSEKLIGI }]}>
      <YildizAlani yukseklik={HERO_YUKSEKLIGI} genislik={width} aksan={aksan} />
      <Bloom
        v={bloom}
        cap={170}
        dy={-26}
        tepe={0.9}
        renkler={[
          { renk: aksan, opaklik: 0.45 },
          { renk: aksan, opaklik: 0.1 },
          { renk: aksan, opaklik: 0 },
        ]}
      />
      <Belir v={metin} dy={8} style={styles.heroMetin}>
        {/* Doktrin sözünün arkasında yumuşak karartma: yıldız parçacığı satıra düşmesin (iOS görsel tur 2026-08). */}
        {/* X127-4: gölge rolü (iOS `OrderHubView` `rdlGolge(0.38)`). */}
        <RadyalLeke cap={260} renk={`#${golgeTarifi(t.ad, 0.38).hex}`} opaklik={golgeTarifi(t.ad, 0.38).alfa} />
        <Animated.View style={{ transform: [{ scale: ikon.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] }}>
          <LoncaIkon ad={benimOrder ? 'flame.fill' : 'person.3.fill'} boy={20} renk={aksan} />
        </Animated.View>
        {halkAdi ? (
          <>
            <Yazi stil={t.yazi.satir} renk={t.renk.solukIkincil}>{lonca('orders.youAreOneOf')}</Yazi>
            <Yazi testID="orders-hero-halk" stil={inter(20, 'bold')} renk={aksan}>{halkAdi.toUpperCase()}</Yazi>
            {doktrinSatiri ? (
              <Yazi stil={[inter(11, 'medium'), styles.italik, styles.ortala, { paddingHorizontal: 24 }]} renk={t.renk.solukIkincil}>
                {doktrinSatiri}
              </Yazi>
            ) : null}
            {/* Az nüfus ifşa edilmez: < 3 iken sayı yerine onurlu tekil cümle; sayı uydurulmaz. */}
            {uyeler !== null && uyeler >= 3 ? (
              <Yazi testID="orders-hero-sayi" stil={t.yazi.satir} renk={alfa(aksan, 0.9)}>{`${kisaSayi(uyeler, 'en')} STAND THIS WEEK`}</Yazi>
            ) : uyeler !== null && uyeler > 0 ? (
              <Yazi testID="orders-hero-ilk" stil={t.yazi.mantra} renk={alfa(aksan, 0.9)}>{lonca('orders.firstToStand')}</Yazi>
            ) : null}
          </>
        ) : (
          <Yazi stil={inter(20, 'bold')} renk={t.renk.metin}>{lonca('orders.threeOrders')}</Yazi>
        )}
      </Belir>
    </View>
  );
};

// ── The Return ────────────────────────────────────────────────────────────

export const OrderDonus: React.FC<{ aksan: string; halkAdi: string; satirlar: string[]; gunUzak: number }> = ({
  aksan,
  halkAdi,
  satirlar,
  gunUzak,
}) => {
  const t = useTema();
  const v = useBelirme(HAREKET.arrive, 100);
  if (!satirlar.length) return null;
  return (
    <Belir v={v} style={[styles.kart, styles.yanBosluk, { backgroundColor: alfa(aksan, 0.1), borderColor: alfa(aksan, 0.35) }]}>
      <View testID="orders-donus" style={styles.bosluk8}>
        <View style={styles.satirOrta}>
          <LoncaIkon ad="flame.circle.fill" boy={16} renk={aksan} ic={t.renk.derinlik} />
          <View style={styles.esne}>
            <Yazi stil={t.yazi.bolum} renk={aksan}>{lonca('orders.hub.return', halkAdi)}</Yazi>
            <Yazi stil={mono(8, 'bold')} renk={t.renk.solukIkincil} tekSatir>
              {gunUzak === 1 ? lonca('orderhub.away.one') : lonca('orderhub.away.many', gunUzak)}
            </Yazi>
          </View>
        </View>
        <View style={styles.bosluk4}>
          {satirlar.map((s, i) => (
            <View key={i} style={styles.madde}>
              <View style={[styles.nokta, { backgroundColor: alfa(aksan, 0.7) }]} />
              <Yazi stil={[inter(10, 'medium'), { flex: 1 }]} renk={t.renk.metin}>{s}</Yazi>
            </View>
          ))}
        </View>
        <Yazi stil={[inter(9, 'semibold'), styles.italik]} renk={alfa(aksan, 0.85)}>{lonca('orders.welcomeBack')}</Yazi>
      </View>
    </Belir>
  );
};

// ── The Crest Hall ────────────────────────────────────────────────────────

/** Ember'ı gören son hafta — yeni zafer başına TEK ATIŞ (iOS anahtarı). */
export const EMBER_ANAHTARI = 'crestHallEmberWeekKey';

export const CrestSalonu: React.FC<{ crestler: number; aksan: string; sonHafta: string | null }> = ({
  crestler,
  aksan,
  sonHafta,
}) => {
  const t = useTema();
  const v = useBelirme(HAREKET.arrive, 50);
  const enYeniVar = !!sonHafta;
  const [ember, setEmber] = useState(false);
  useEffect(() => {
    if (crestler <= 0 || !sonHafta) return;
    let iptal = false;
    (async () => {
      let gorulen: string | null = null;
      try {
        gorulen = await AsyncStorage.getItem(EMBER_ANAHTARI);
      } catch {}
      if (iptal || gorulen === sonHafta) return;
      try {
        await AsyncStorage.setItem(EMBER_ANAHTARI, sonHafta);
      } catch {}
      if (!iptal) setEmber(true);
    })();
    return () => {
      iptal = true;
    };
  }, [crestler, sonHafta]);
  return (
    <Belir v={v} dy={8} style={[styles.kart, styles.yanBosluk, { backgroundColor: alfa(aksan, 0.06), borderColor: alfa(aksan, 0.2) }]}>
      <View testID="orders-crest" style={styles.bosluk8}>
        <View style={styles.satirOrta}>
          <LoncaIkon ad="shield.lefthalf.filled" boy={13} renk={aksan} />
          <View style={styles.esne}>
            <Yazi stil={t.yazi.bolum} renk={alfa(aksan, 0.9)}>{lonca('orders.crestHall')}</Yazi>
            <Yazi stil={inter(9, 'medium')} renk={t.renk.solukIkincil} tekSatir>
              {crestler > 0
                ? `${crestler} Convergence${crestler === 1 ? '' : 's'} won — yours to keep`
                : "The permanent record of your Order's victories"}
            </Yazi>
          </View>
          {crestler > 0 ? <Yazi stil={mono(16, 'black')} renk={aksan}>{String(crestler)}</Yazi> : null}
        </View>
        {crestler > 0 ? (
          <View style={styles.izgara}>
            {Array.from({ length: crestler }, (_, i) => (
              <CrestJetonu key={i} aksan={aksan} enYeni={enYeniVar && i === crestler - 1} ember={ember} />
            ))}
          </View>
        ) : (
          <View testID="orders-crest-bos" style={[styles.kaide, { backgroundColor: t.renk.kart, borderColor: alfa(aksan, 0.22) }]}>
            <LoncaIkon ad="shield" boy={32} renk={alfa(aksan, 0.3)} />
            <Yazi stil={[inter(10, 'medium'), styles.ortala]} renk={t.renk.solukIkincil}>{lonca('orders.crest.empty')}</Yazi>
          </View>
        )}
      </View>
    </Belir>
  );
};

const CrestJetonu: React.FC<{ aksan: string; enYeni: boolean; ember: boolean }> = ({ aksan, enYeni, ember }) => (
  <View
    style={[
      styles.jeton,
      enYeni ? styles.cizgiKalin : styles.cizgiInce,
      {
        backgroundColor: alfa(aksan, enYeni ? 0.14 : 0.07),
        borderColor: alfa(aksan, enYeni ? 0.45 : 0.2),
      },
    ]}
  >
    {enYeni && ember ? <EmberBloom aksan={aksan} /> : null}
    <LoncaIkon ad="shield.lefthalf.filled" boy={20} renk={aksan} />
  </View>
);

const EmberBloom: React.FC<{ aksan: string }> = ({ aksan }) => {
  const v = useBelirme(1100, 350);
  return (
    <Bloom
      v={v}
      cap={52}
      baslangicOlcek={0.5}
      renkler={[
        { renk: aksan, opaklik: 0.5 },
        { renk: aksan, opaklik: 0.12 },
        { renk: aksan, opaklik: 0 },
      ]}
    />
  );
};

// ── Kapanış aciliyeti ─────────────────────────────────────────────────────

export const KapanisAciliyeti: React.FC<{
  aksan: string;
  geride: boolean;
  farkYuzde: number;
  benimHalk: string;
  rakipHalk: string;
  kalan: string;
}> = ({ aksan, geride, farkYuzde, benimHalk, rakipHalk, kalan }) => {
  const t = useTema();
  const v = useBelirme(HAREKET.arrive, 100);
  return (
    <Belir v={v} style={[styles.kart, styles.yanBosluk, { backgroundColor: alfa(aksan, 0.1), borderColor: alfa(aksan, 0.35) }]}>
      <View testID="orders-aciliyet" style={styles.bosluk6}>
        <View style={styles.satirOrta}>
          <LoncaIkon ad="hourglass" boy={14} renk={aksan} />
          <Yazi stil={[t.yazi.bolum, { flex: 1 }]} renk={aksan} tekSatir>
            {geride ? `${benimHalk.toUpperCase()} NEAR THE CREST` : 'HOLD THE CREST'}
          </Yazi>
          <Yazi stil={t.yazi.satir} renk={t.renk.solukIkincil}>{lonca('orders.hub.closesIn', kalan)}</Yazi>
        </View>
        <Yazi stil={inter(10, 'medium')} renk={t.renk.metin}>
          {geride ? lonca('orderhub.gap.behind', oranMetni(farkYuzde, seciliParaDili())) : lonca('orderhub.gap.ahead', rakipHalk, oranMetni(farkYuzde, seciliParaDili()))}
        </Yazi>
      </View>
    </Belir>
  );
};

// ── Boş / kilitli aidiyet ─────────────────────────────────────────────────

/**
 * Üye olmayana: üç doktrin kalkanı + yönlendiren düğme (AN-5 dört parça).
 * Düğme LFA'ya götürür — üyelik SAHİPLİKTEN türer (sunucu `resolveUserOrder`),
 * parçalar LFA'da kazanılır. Metin YENİ ANAHTAR değil: `equip.empty.cta`.
 */
export const KatilmaVaadi: React.FC<{ lfayaGit: () => void }> = ({ lfayaGit }) => {
  const t = useTema();
  const bloom = useBelirme(HAREKET.ceremony);
  const kalkan = useBelirme(HAREKET.arrive, 80);
  const metin = useBelirme(HAREKET.arrive, 200);
  return (
    <View testID="orders-katil" style={styles.vaat}>
      <View style={styles.vaatSahne}>
        <Bloom
          v={bloom}
          cap={112}
          baslangicOlcek={0.5}
          renkler={[
            { renk: t.renk.menekse, opaklik: 0.3 },
            { renk: t.renk.menekse, opaklik: 0 },
          ]}
        />
        <Belir v={kalkan} dy={0} style={styles.kalkanlar}>
          {DOKTRINLER.map(d => (
            <LoncaIkon key={d} ad="shield.lefthalf.filled" boy={20} renk={alfa(KIMLIK_AKSANI[d], 0.85)} />
          ))}
        </Belir>
      </View>
      <Belir v={metin} dy={6} style={styles.vaatMetin}>
        <Yazi stil={inter(12, 'semibold')} renk={t.renk.metin}>{lonca('orders.joinRequirement')}</Yazi>
        <Yazi stil={[inter(10, 'medium'), styles.ortala, { paddingHorizontal: 32 }]} renk={t.renk.solukIkincil}>
          {lonca('orders.hub.belongBody')}
        </Yazi>
        <Pressable
          testID="orders-lfaya-git"
          accessibilityRole="button"
          onPress={() => {
            his('light');
            lfayaGit();
          }}
          style={({ pressed }) => [styles.kapsulDugme, { backgroundColor: t.renk.brandCyan, transform: [{ scale: pressed ? 0.97 : 1 }] }]}
        >
          <Yazi stil={inter(13, 'black')} renk={t.renk.vurguUstu}>{lonca('equip.empty.cta')}</Yazi>
        </Pressable>
      </Belir>
    </View>
  );
};

/** Sunucu kapalı (`available:false`): ölü gri değil, nötr aksanlı mühür. */
export const KaranlikVaat: React.FC = () => {
  const t = useTema();
  const aksan = t.renk.brandCyan; // giyilen kimlik Android'de yok → iOS `?? .brandCyan`
  const bloom = useBelirme(HAREKET.ceremony);
  const metin = useBelirme(HAREKET.arrive, 100);
  return (
    <View testID="orders-muhurlu" style={styles.karanlik}>
      <View style={styles.vaatSahne}>
        <Bloom
          v={bloom}
          cap={116}
          baslangicOlcek={0.5}
          renkler={[
            { renk: aksan, opaklik: 0.3 },
            { renk: aksan, opaklik: 0.06 },
            { renk: aksan, opaklik: 0 },
          ]}
        />
        <LoncaIkon ad="person.3" boy={32} renk={alfa(aksan, 0.8)} />
      </View>
      <Belir v={metin} dy={6} style={styles.karanlikMetin}>
        <Yazi stil={inter(16, 'bold')} renk={t.renk.metin}>{lonca('orders.sealed.title')}</Yazi>
        <Yazi stil={[inter(12, 'medium'), styles.ortala]} renk={t.renk.solukIkincil}>{lonca('orders.belong')}</Yazi>
      </Belir>
    </View>
  );
};

// ── Zafer töreni ──────────────────────────────────────────────────────────

const TOREN_HALKI: Record<string, string> = { bushido: 'STILL HAND', tempest: 'STORMBORN', tetsu: 'UNBROKEN' };

/** iOS `checkVictory` yükü: "◇  THE STORMBORN RISE  ◇" + başlık + gövde + "ENTER THE HALL →". */
export const ZaferToreni: React.FC<{ order: string; kapat: () => void }> = ({ order, kapat }) => {
  const t = useTema();
  const d = doktrin(order);
  const aksan = d ? KIMLIK_AKSANI[d] : KIMLIK_AKSANI.tempest;
  const v = useBelirme(HAREKET.ceremony);
  // iOS AchievementCelebrationOverlay (milestone yükü): görünüşte heavy.
  useEffect(() => {
    his('heavy');
  }, []);
  return (
    <View testID="orders-zafer" style={[StyleSheet.absoluteFill, styles.perde, { backgroundColor: alfa(t.renk.zemin, 0.86) }]}>
      <Belir v={v} dy={12} style={[styles.torenKarti, { backgroundColor: t.renk.girdi, borderColor: alfa(aksan, 0.5) }]}>
        <Yazi stil={mono(10, 'black')} aralik={1.5} renk={aksan}>{`◇  THE ${d ? TOREN_HALKI[d] : 'ORDER'} RISE  ◇`}</Yazi>
        <LoncaIkon ad="flame.fill" boy={28} renk={aksan} />
        <Yazi stil={inter(18, 'bold')} renk={t.renk.metin}>{lonca('orders.win.title')}</Yazi>
        <Yazi stil={[inter(12, 'medium'), styles.ortala]} renk={t.renk.solukIkincil}>{lonca('orders.win.body')}</Yazi>
        <Pressable
          testID="orders-zafer-gir"
          accessibilityRole="button"
          onPress={() => {
            // iOS tören CTA'sı haptiksiz (his görünüşte).
            kapat();
          }}
          style={({ pressed }) => [styles.kapsulDugme, { backgroundColor: aksan, transform: [{ scale: pressed ? 0.97 : 1 }] }]}
        >
          <Yazi stil={inter(13, 'black')} renk={t.renk.inkOnGold}>{lonca('orders.cta.enterHall')}</Yazi>
        </Pressable>
      </Belir>
    </View>
  );
};

const styles = StyleSheet.create({
  hero: { overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  esne: { flex: 1 },
  bosluk4: { gap: 4 },
  bosluk6: { gap: 6 },
  bosluk8: { gap: 8 },
  cizgiKalin: { borderWidth: 1 },
  cizgiInce: { borderWidth: 0.5 },
  vaatMetin: { gap: 6, alignItems: 'center' },
  karanlikMetin: { gap: 8, alignItems: 'center' },
  heroMetin: { alignItems: 'center', gap: 6, paddingHorizontal: 16 },
  italik: { fontStyle: 'italic' },
  ortala: { textAlign: 'center' },
  kart: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 12 },
  yanBosluk: { marginHorizontal: 16 },
  satirOrta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  madde: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  nokta: { width: 4, height: 4, borderRadius: 2, marginTop: 4 },
  izgara: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  jeton: { width: 44, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  kaide: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  vaat: { paddingVertical: 16, alignItems: 'center', gap: 8 },
  vaatSahne: { width: 116, height: 116, alignItems: 'center', justifyContent: 'center' },
  kalkanlar: { flexDirection: 'row', gap: 12 },
  kapsulDugme: { marginTop: 12, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 999 },
  karanlik: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  perde: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  torenKarti: { alignItems: 'center', gap: 10, padding: 20, borderRadius: 16, borderWidth: 1, alignSelf: 'stretch' },
});
