/**
 * HIGHWAY PASS (A-19 · `SKYol.highwayPass`) — iOS `View/Main/HighwayPassView.swift`
 * (`origin/sk`, 1.221 satır) portu.
 *
 * Yatay iki şerit (PREMIUM üstte, FREE altta), her kademe bir gişe, her 5.
 * kademe büyük kavşak, sezon sonu bayrak. Düğüme dokun → sunucuda topla →
 * ev yeniden çekilir. Her durum `/season/home`dan; istemci ilerleme/değer
 * üretmez. `available:false` → dürüst "vaat" durumu (sahte tarih/sayaç yok).
 *
 * iOS'tan bilinçli farklar (ölçüldü, DURUM'da):
 *   · Kuşanılan doktrin RN'de yok → `RoadLedgerLine`, `DoctrineAtmosphere`
 *     iOS'un "doktrin yoksa çizilmez" dalında.
 *   · (Blok 94'te kapandı) Misafir uyarısı iOS `guestRewardNotice` gibi dokunulur:
 *     light his → KARAR 36 hesap bağlama sheet'i (`SkHesapBaglaSheet`), "LINK ACCOUNT".
 *   · Premium fiyatı Play ürününden okunamıyor (A-16'nın paket kataloğu) →
 *     iOS'un fiyatsız başlığı (`pass.unlockPremium`).
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation, type NavigationProp } from '@react-navigation/native';
import { useFlag } from '../../../store/flagsStore';
import { his } from '../../kabuk/his';
import { yolEkraniVarMi, yolYurut } from '../../kabuk/yol';
import { sT, sezonDili } from './dil';
import { tT } from '../../terminal/dil';
import { hms, kalanSaniye, kesin, ledger, sezonBasligi, sonPencereMi, ZERO_LAW } from './bicim';
import { duyur } from './kutlama';
import { HEPSI, useSezonDeposu } from './depo';
import {
  arsivBekleyen,
  DUGUM_SAYDAMLIGI,
  dugumDurumu,
  hxpKaynaklari,
  kavsakMi,
  misafirUyarisi,
  otobanKaydirmasi,
  premiumCtaGorunur,
  sezonIcerigi,
  siradakiTas,
  sutunlar,
  xpCubugu,
  toplanabilirMi,
  type DugumDurumu,
} from './gecis';
import { SkHesapBaglaSheet } from '../../hesap/SkHesapBaglaSheet';
import { kademeKimligi, type SezonBilgisi, type SezonIlerlemesi, type SezonKademesi } from './tipler';
import {
  GradyanDugme,
  IlerlemeCubugu,
  SezonIkon,
  SezonSayfasi,
  SezonYazi,
  YildizAlani,
  Yukleniyor,
  saydam,
  useSezonRenkleri,
  type SezonRenkleri,
} from './parcalar';

const SUTUN = 74;
const ARALIK = 8;

/** Premium şerit satın alma kapısı (iOS W8): satılamazken mağazaya İTİLMEZ, sebep söylenir. */
const premiumMagazasi = (navigation: NavigationProp<any>) => {
  if (yolEkraniVarMi('packs')) {
    yolYurut('packs', navigation);
    return;
  }
  duyur({
    kimlik: 'pass-store-not-ready',
    baslik: sT('pass.unlockPremium', 'Unlock Premium Pass'),
    govde: sT('offer.fault.storeNotReady', "The store isn't ready yet. Try again in a moment."),
    ton: 'uyari',
    his: 'uyari',
  });
};

// ── Başlık ──────────────────────────────────────────────────────────────

/** Sezon GERÇEKTEN kapanıyorsa 1 Hz canlı sayaç; tik YALNIZ bu yaprağı çizer. */
const KapanisEtiketi: React.FC<{ endsAt: string; vurgu: string; r: SezonRenkleri }> = ({ endsAt, vurgu, r }) => {
  const [simdi, setSimdi] = useState(() => Date.now());
  useEffect(() => {
    const z = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(z);
  }, []);
  const kalan = kalanSaniye(endsAt, simdi);
  return (
    <View style={s.ortaSutun} testID="pass-kapanis">
      <SezonYazi rol="satir" renk={vurgu} mono>
        {kalan !== null && kalan > 0
          ? `${sT('pass.closing.prefix', 'SEASON CLOSING ·')} ${hms(kalan)}`
          : sT('pass.closing.expired', 'SEASON ENDED')}
      </SezonYazi>
      <SezonYazi rol="mantra" renk={r.solukIkincil} ortala style={s.yatay20}>
        {sT('pass.closing.note', '')}
      </SezonYazi>
    </View>
  );
};

const Baslik: React.FC<{ season: SezonBilgisi; progress: SezonIlerlemesi; sonPencere: boolean; r: SezonRenkleri }> = ({
  season,
  progress,
  sonPencere,
  r,
}) => {
  const xp = xpCubugu(season, progress, ZERO_LAW.henuz);
  const kalan = kalanSaniye(season.endsAt);
  return (
    <View style={s.baslikAlani}>
      <YildizAlani adet={46} yukseklik={176} vurgu={r.brandGold} />
      <View style={s.ortaSutun}>
        <View style={s.satir6}>
          <SezonIkon ad="flag.checkered" boy={12} renk={r.altinMetin} />
          <SezonYazi rol="bolum" renk={r.altinMetin}>
            {sT('pass.title', 'HIGHWAY PASS')}
          </SezonYazi>
        </View>
        <SezonYazi renk={r.metin} boy={20} agirlik="700" ortala testID="pass-sezon-basligi">
          {sezonBasligi(season.title)}
        </SezonYazi>
        {sonPencere ? (
          <KapanisEtiketi endsAt={season.endsAt} vurgu={r.amber} r={r} />
        ) : kalan !== null ? (
          <SezonYazi rol="bolum" renk={r.solukIkincil}>
            {kalan <= 0 ? sT('pass.seasonEnded', 'Season ended') : sT('pass.endsIn', 'Ends in %@', ledger(kalan))}
          </SezonYazi>
        ) : null}
        <View style={s.xpAlani}>
          <View style={s.xpSatiri}>
            <SezonYazi renk={r.altinMetin} boy={11} agirlik="900" mono tekSatir testID="pass-xp-sol">
              {progress.tier > 0
                ? sT('highway.milestone.tier', 'TIER %d', progress.tier) // KARAR 123 S1 (Blok 432-R): literal TR'de de TIER çiziyordu
                : sT('pass.tier.approaching', 'APPROACHING TIER 1')}
            </SezonYazi>
            <SezonYazi renk={r.solukIkincil} boy={9} agirlik="700" mono tekSatir testID="pass-xp-sag">
              {xp.sag}
            </SezonYazi>
          </View>
          <IlerlemeCubugu oran={xp.oran} dolgu={r.brandGold} zemin={r.girdi} parilti testID="pass-xp-cubugu" />
        </View>
      </View>
    </View>
  );
};

// ── Misafir · CTA · Arşiv ───────────────────────────────────────────────

/**
 * iOS `HighwayPassView.guestRewardNotice` (GEREK-1076 · KARAR 53 e): misafire ÖNCEDEN
 * söylenir ve kart DOKUNULUR — `hapticFeedback()` (.light) → `.presentAccountLink`
 * "season" (KARAR 36 sheet'i; burada sayfanın `SkHesapBaglaSheet`i). Gövde ödül
 * duvarının tek metni (Server aynası `sk.terminal.hata.hesapBagla`) + LINK ACCOUNT + ›.
 * iOS `.buttonStyle(.plain)`: ölçek yok, basışta sistem sönümü (saydamlık).
 */
const MisafirUyarisi: React.FC<{ r: SezonRenkleri; baglaAc: () => void }> = ({ r, baglaAc }) => (
  <Pressable
    testID="pass-misafir"
    accessibilityRole="button"
    onPress={() => {
      his('light');
      baglaAc();
    }}
    style={({ pressed }) => [
      s.kartYatay,
      { backgroundColor: saydam(r.amber, 0.07), borderColor: saydam(r.amber, 0.28), opacity: pressed ? MISAFIR_BASIS_SAYDAMLIGI : 1 },
    ]}
  >
    <SezonIkon ad="person.crop.circle.badge.exclamationmark" boy={14} renk={r.amber} />
    <View style={s.esnek}>
      <SezonYazi rol="bolum" renk={saydam(r.amber, 0.9)}>
        {sT('season.guest.notice.title', 'THE CLIMB COUNTS')}
      </SezonYazi>
      <SezonYazi renk={saydam(r.metin, 0.85)} boy={11}>
        {tT('sk.terminal.hata.hesapBagla')}
      </SezonYazi>
    </View>
    <SezonYazi rol="eylem" renk={r.amber}>
      {sT('season.guest.notice.cta', 'LINK ACCOUNT')}
    </SezonYazi>
    <SezonIkon ad="chevron.right" boy={10} renk={saydam(r.amber, 0.7)} />
  </Pressable>
);

/** iOS `.plain` basış sönümü — sistem değeri; iOS kaynağında sayı yok (ölçülemedi), RN yaklaşık değer. */
const MISAFIR_BASIS_SAYDAMLIGI = 0.7;

const PremiumCta: React.FC<{ sonPencere: boolean; r: SezonRenkleri; navigation: NavigationProp<any> }> = ({
  sonPencere,
  r,
  navigation,
}) => (
  <View style={s.ortaSutun} testID="pass-premium-cta">
    <GradyanDugme
      testID="pass-premium-dugme"
      baslik={sT('pass.unlockPremium', 'Unlock Premium Pass')}
      renkler={[r.premium, r.mavi]}
      onPress={() => premiumMagazasi(navigation)}
    />
    <SezonYazi renk={sonPencere ? r.amber : r.solukIkincil} boy={10} ortala style={s.yatay24}>
      {sonPencere ? sT('pass.buy.closing', '') : sT('pass.buy.neutral', '')}
    </SezonYazi>
  </View>
);

const ArsivSeridi: React.FC<{ r: SezonRenkleri }> = ({ r }) => {
  const arsivler = useSezonDeposu(st => st.ev?.pendingArchives) ?? [];
  if (!arsivler.length) return null;
  return (
    <View style={s.yatay16} testID="pass-arsiv">
      <SezonYazi rol="bolum" renk={saydam(r.amber, 0.9)}>
        {sT('highway.archive.title', '')}
      </SezonYazi>
      {arsivler.map(a => (
        <View
          key={a.id}
          style={[s.arsivSatiri, { backgroundColor: saydam(r.amber, 0.05), borderColor: saydam(r.amber, 0.22) }]}
        >
          <SezonIkon ad="archivebox.fill" boy={13} renk={r.amber} />
          <View style={s.esnek}>
            <SezonYazi renk={r.metin} boy={12} agirlik="700">
              {a.title}
            </SezonYazi>
            <SezonYazi renk={r.solukIkincil} boy={9} mono>
              {arsivBekleyen(
                a.claimableCount,
                sT('highway.archive.waiting.one', '1 reward still waiting'),
                sT('highway.archive.waiting.n', '%d rewards still waiting'),
              )}
            </SezonYazi>
          </View>
          <SezonYazi rol="eylem" renk={r.amber}>
            {sT('highway.archive.open', '')}
          </SezonYazi>
        </View>
      ))}
      <SezonYazi renk={saydam(r.solukIkincil, 0.75)} boy={9} mono>
        {sT('highway.archive.footnote', '')}
      </SezonYazi>
    </View>
  );
};

// ── Otoban ──────────────────────────────────────────────────────────────

const Gise: React.FC<{ tier: number; current: number; maxTier: number; r: SezonRenkleri }> = ({ tier, current, maxTier, r }) => {
  const kavsak = kavsakMi(tier);
  const bitis = tier === maxTier;
  const ulasti = tier <= current;
  const burada = current >= 1 && tier === current;
  const vurgu = ulasti ? r.brandGold : r.solukIkincil;
  const cap = kavsak ? 30 : 24;
  const cizgi = kavsak ? 1.4 : 0.8;
  return (
    <View style={[s.gise, { width: cap, height: cap }]} testID={burada ? 'pass-gise-burada' : undefined}>
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: cap / 2,
            backgroundColor: burada ? saydam(vurgu, 0.92) : ulasti ? saydam(vurgu, 0.16) : saydam(r.girdi, 0.5),
            borderWidth: cizgi,
            borderColor: saydam(vurgu, ulasti ? 0.7 : 0.25),
          },
        ]}
      />
      {burada ? <View style={[s.konumHalkasi, { borderRadius: cap / 2 + 3, borderColor: saydam(vurgu, 0.32) }]} /> : null}
      {bitis ? (
        <SezonIkon ad="flag.checkered" boy={13} renk={burada ? r.inkOnGold : vurgu} />
      ) : (
        <SezonYazi renk={burada ? r.inkOnGold : vurgu} boy={kavsak ? 12 : 10} agirlik="900" mono>
          {tier}
        </SezonYazi>
      )}
    </View>
  );
};

const Dugum: React.FC<{
  kademe?: SezonKademesi;
  track: 'FREE' | 'PREMIUM';
  premiumSahip: boolean;
  r: SezonRenkleri;
  navigation: NavigationProp<any>;
  baglaAc: () => void;
}> = ({ kademe, track, premiumSahip, r, navigation, baglaAc }) => {
  const toplanan = useSezonDeposu(st => st.toplanan);
  const topla = useSezonDeposu(st => st.topla);
  if (!kademe) return <View style={s.dugumBos} />;
  const vurgu = track === 'PREMIUM' ? r.premium : r.brandGold;
  const durum: DugumDurumu = dugumDurumu(kademe, premiumSahip);
  const kimlik = kademeKimligi(kademe);
  const topluyor = toplanan === kimlik;
  const toplanabilir = durum === 'claimable';
  return (
    <Pressable
      testID={`pass-dugum-${kimlik}`}
      accessibilityRole="button"
      accessibilityState={{ disabled: durum === 'claimed' || durum === 'locked', busy: topluyor }}
      accessibilityHint={durum === 'linkRequired' ? sT('season.guest.notice.body', '') : undefined}
      onPress={() => {
        if (durum === 'claimable') {
          if (topluyor) return;
          his('light');
          topla(kademe.tier, kademe.track).catch(() => undefined);
        } else if (durum === 'premiumLocked') {
          his('light');
          premiumMagazasi(navigation);
        } else if (durum === 'linkRequired') {
          // KARAR 53 (d): toplama 403 alırdı → "Topla" yok; bağlama yolu (KARAR 36 sheet'i).
          his('light');
          baglaAc();
        }
      }}
      style={({ pressed }) => [
        s.dugum,
        {
          opacity: DUGUM_SAYDAMLIGI[durum],
          transform: [{ scale: pressed && (toplanabilir || durum === 'premiumLocked' || durum === 'linkRequired') ? 0.96 : 1 }],
          backgroundColor: toplanabilir ? saydam(vurgu, 0.14) : r.kart,
          borderColor: saydam(vurgu, toplanabilir ? 0.75 : 0.28),
          borderWidth: toplanabilir ? 1.2 : 0.8,
          shadowColor: vurgu,
          shadowOpacity: toplanabilir ? 0.6 : 0,
          elevation: toplanabilir ? 4 : 0,
        },
      ]}
    >
      <View style={s.dugumIkon}>
        <SezonIkon ad={kademe.items.length ? 'shippingbox.fill' : 'circle.hexagongrid.fill'} boy={kademe.items.length ? 24 : 20} renk={vurgu} />
        {topluyor ? <ActivityIndicator color={vurgu} style={StyleSheet.absoluteFill} /> : null}
      </View>
      {kademe.deltaGold > 0 ? (
        <SezonYazi renk={vurgu} boy={10} agirlik="900" mono tekSatir>
          {`+${kesin(kademe.deltaGold, sezonDili())}g`}
        </SezonYazi>
      ) : kademe.label !== undefined ? (
        <SezonYazi renk={saydam(vurgu, 0.8)} boy={8} agirlik="700" mono tekSatir>
          {kademe.label}
        </SezonYazi>
      ) : null}
      {durum === 'claimed' ? (
        <View style={s.rozet} testID={`pass-dugum-${kimlik}-alindi`}>
          <SezonIkon ad="checkmark.seal.fill" boy={12} renk={vurgu} />
        </View>
      ) : durum === 'premiumLocked' ? (
        <View style={s.rozet} testID={`pass-dugum-${kimlik}-kilit`}>
          <SezonIkon ad="lock.fill" boy={10} renk={saydam(vurgu, 0.8)} />
        </View>
      ) : null}
    </Pressable>
  );
};

const SeritEtiketi: React.FC<{ metin: string; renk: string }> = ({ metin, renk }) => (
  <View style={s.seritEtiketi} pointerEvents="none">
    <SezonYazi renk={saydam(renk, 0.65)} boy={7} agirlik="900" mono style={s.dondur}>
      {metin}
    </SezonYazi>
  </View>
);

const Otoban: React.FC<{
  season: SezonBilgisi;
  progress: SezonIlerlemesi;
  tiers: SezonKademesi[];
  r: SezonRenkleri;
  navigation: NavigationProp<any>;
  baglaAc: () => void;
}> = ({ season, progress, tiers, r, navigation, baglaAc }) => {
  const liste = useRef<FlatList>(null);
  const [genislik, setGenislik] = useState(0);
  const veri = useMemo(() => sutunlar(tiers, season.maxTier), [tiers, season.maxTier]);
  // Konumlanma ANİMASYONSUZ — bir hareket değil başlangıç konumu (iOS katman bütçesi §4.10.D.1).
  useEffect(() => {
    if (!genislik || progress.tier <= 1) return;
    liste.current?.scrollToOffset({ offset: otobanKaydirmasi(progress.tier, SUTUN + ARALIK, genislik), animated: false });
  }, [genislik, progress.tier]);
  return (
    <View style={s.otoban} testID="pass-otoban">
      <View style={s.seritEtiketleri}>
        <SeritEtiketi metin={sT('pass.lane.premium', 'PREMIUM')} renk={r.premium} />
        <View style={s.etiketArasi} />
        <SeritEtiketi metin={sT('pass.lane.free', 'FREE')} renk={r.brandGold} />
      </View>
      <FlatList
        ref={liste}
        horizontal
        showsHorizontalScrollIndicator={false}
        data={veri}
        keyExtractor={c => String(c.tier)}
        onLayout={e => setGenislik(e.nativeEvent.layout.width)}
        getItemLayout={(_, i) => ({ length: SUTUN + ARALIK, offset: (SUTUN + ARALIK) * i, index: i })}
        initialNumToRender={Math.min(veri.length, 12)}
        windowSize={7}
        contentContainerStyle={s.otobanIc}
        renderItem={({ item }) => (
          <View style={s.sutun} testID={`pass-sutun-${item.tier}`}>
            <Dugum kademe={item.premium} track="PREMIUM" premiumSahip={progress.premium} r={r} navigation={navigation} baglaAc={baglaAc} />
            <Gise tier={item.tier} current={progress.tier} maxTier={season.maxTier} r={r} />
            <Dugum kademe={item.free} track="FREE" premiumSahip={progress.premium} r={r} navigation={navigation} baglaAc={baglaAc} />
          </View>
        )}
      />
    </View>
  );
};

// ── Kartlar ─────────────────────────────────────────────────────────────

const HxpKarti: React.FC<{ r: SezonRenkleri }> = ({ r }) => {
  const kota = useSezonDeposu(st => st.ev?.dailyQuota);
  const ikiKat = useSezonDeposu(st => st.ev?.doubleYield === true);
  const arenaAcik = useFlag('FIGHTARENA_ENABLED');
  const kaynaklar = hxpKaynaklari(kota, arenaAcik);
  // Sunucu kota göndermediyse kart HİÇ çizilmez — elle yazılmış tabloya düşülmez.
  if (!kaynaklar.length) return null;
  return (
    <View style={[s.kart, { backgroundColor: r.kart, borderColor: saydam(r.brandGold, 0.3) }]} testID="pass-hxp">
      <View style={s.satirArasi}>
        <View style={s.satir6}>
          <SezonIkon ad="bolt.fill" boy={10} renk={r.altinMetin} />
          <SezonYazi rol="bolum" renk={r.altinMetin}>
            {sT('pass.earnHxp', 'EARN HXP')}
          </SezonYazi>
        </View>
        {ikiKat ? (
          <View style={[s.kapsul, { backgroundColor: r.brandGold }]} testID="pass-hxp-2x">
            <SezonYazi renk={r.inkOnGold} boy={8} agirlik="900" mono>
              {sT('highway.earn.double', '2x ACTIVE')}
            </SezonYazi>
          </View>
        ) : null}
      </View>
      {kaynaklar.map(k => {
        const ad = sT(k.anahtar, k.varsayilan);
        return (
          <View key={k.kota.metric} style={s.hxpSatiri} testID={`pass-hxp-${k.kota.metric}`}>
            <SezonIkon ad={k.ikon} boy={12} renk={saydam(r.altinMetin, k.dolu ? 0.35 : 0.8)} style={s.hxpIkon} />
            <SezonYazi renk={k.dolu ? r.solukIkincil : r.metin} boy={11} style={s.esnek}>
              {ad}
            </SezonYazi>
            <SezonYazi renk={k.dolu ? saydam(r.brandGold, 0.35) : r.brandGold} boy={11} agirlik="900" mono>
              {`+${k.kota.xp}`}
            </SezonYazi>
            <SezonYazi
              renk={k.dolu ? r.solukIkincil : saydam(r.metin, 0.7)}
              boy={9}
              agirlik="700"
              mono
              style={s.hxpSayac}
              accessibilityLabel={sT('highway.earn.usedA11y', '%1$@: %2$d of %3$d today', ad, k.kota.used, k.kota.dailyCap)}
            >
              {`${k.kota.used}/${k.kota.dailyCap}`}
            </SezonYazi>
          </View>
        );
      })}
      {kaynaklar.some(k => k.dolu) ? (
        <SezonYazi renk={r.solukIkincil} boy={9} testID="pass-hxp-dolu">
          {sT(
            'highway.earn.capReached',
            "Today's HXP quota is full for the dimmed rows. Your runs still count — score, Virtual $ and drops are unaffected. HXP renews tomorrow.",
          )}
        </SezonYazi>
      ) : null}
    </View>
  );
};

const SiradakiTas: React.FC<{ season: SezonBilgisi; progress: SezonIlerlemesi; tiers: SezonKademesi[]; r: SezonRenkleri }> = ({
  season,
  progress,
  tiers,
  r,
}) => {
  const sonuc = siradakiTas(season, progress, tiers);
  if (!sonuc) return null;
  const { tas, kalan } = sonuc;
  const vurgu = tas.track === 'PREMIUM' ? r.premium : r.brandGold;
  return (
    <View style={[s.kart, s.ortaSutun, { backgroundColor: r.kart, borderColor: saydam(vurgu, 0.3) }]} testID="pass-siradaki">
      <SezonYazi rol="bolum" renk={vurgu}>
        {sT('pass.nextMilestone', 'NEXT MILESTONE')}
      </SezonYazi>
      <View style={s.satir8}>
        {tas.items.length ? <SezonIkon ad="shippingbox.fill" boy={44} renk={vurgu} /> : null}
        {tas.deltaGold > 0 ? (
          <View style={s.satir6}>
            {!tas.items.length ? <SezonIkon ad="circle.hexagongrid.fill" boy={24} renk={vurgu} /> : null}
            <SezonYazi renk={vurgu} boy={20} agirlik="900" mono>
              {`+${kesin(tas.deltaGold, sezonDili())}g`}
            </SezonYazi>
          </View>
        ) : null}
        {!tas.items.length && tas.deltaGold <= 0 && tas.label !== undefined ? (
          <SezonYazi renk={vurgu} boy={14} agirlik="900" mono tekSatir>
            {tas.label}
          </SezonYazi>
        ) : null}
      </View>
      <SezonYazi rol="satir" renk={r.solukIkincil}>
        {sT('highway.milestone.tier', 'TIER %d', tas.tier)}
      </SezonYazi>
      {toplanabilirMi(tas) ? (
        <SezonYazi rol="satir" renk={vurgu}>
          {sT('highway.milestone.ready', 'READY TO CLAIM')}
        </SezonYazi>
      ) : kalan > 0 ? (
        <SezonYazi rol="satir" renk={r.solukIkincil}>
          {sT('highway.milestone.away', '%@ HXP TO GO', kesin(kalan, sezonDili()))}
        </SezonYazi>
      ) : null}
    </View>
  );
};

/** Boş sezon "vaat" durumu — giriş bloom'u bir kez açılıp söner; ses yok, `repeatForever` yok. */
const SezonVaadi: React.FC<{ r: SezonRenkleri }> = ({ r }) => {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [a]);
  return (
    <View style={s.vaat} testID="pass-vaat">
      <View style={s.vaatIkon}>
        <Animated.View
          style={[
            s.bloom,
            {
              backgroundColor: saydam(r.brandGold, 0.22),
              opacity: a.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
              transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.5] }) }],
            },
          ]}
        />
        <Animated.View style={{ transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] }}>
          <SezonIkon ad="flag.checkered" boy={32} renk={saydam(r.brandGold, 0.85)} />
        </Animated.View>
      </View>
      <Animated.View style={[s.ortaSutun, { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }] }]}>
        <SezonYazi renk={r.metin} boy={16} agirlik="700" ortala>
          {sT('pass.noSeason', 'No active season')}
        </SezonYazi>
        <SezonYazi renk={r.solukIkincil} boy={12} ortala style={s.yatay40}>
          {sT('pass.next.paving', '')}
        </SezonYazi>
      </Animated.View>
    </View>
  );
};

// ── Ekran ───────────────────────────────────────────────────────────────

export const HighwayPassEkrani: React.FC = () => {
  const r = useSezonRenkleri();
  const navigation = useNavigation<NavigationProp<any>>();
  const ev = useSezonDeposu(st => st.ev);
  const yukleniyor = useSezonDeposu(st => st.yukleniyor);
  const toplanan = useSezonDeposu(st => st.toplanan);
  const tazeyseGetir = useSezonDeposu(st => st.tazeyseGetir);
  const hepsiniTopla = useSezonDeposu(st => st.hepsiniTopla);
  const getir = useSezonDeposu(st => st.getir);
  const [baglaAcik, setBaglaAcik] = useState(false);
  const baglaAc = useCallback(() => setBaglaAcik(true), []);
  useFocusEffect(useCallback(() => tazeyseGetir(), [tazeyseGetir]));

  const icerik = sezonIcerigi(ev);
  let govde: React.ReactNode;
  if (icerik) {
    const { season, progress, tiers } = icerik;
    const sonPencere = sonPencereMi(season.endsAt);
    const kalan = kalanSaniye(season.endsAt);
    govde = (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.govde} testID="pass-icerik">
        <Baslik season={season} progress={progress} sonPencere={sonPencere} r={r} />
        {misafirUyarisi(ev) ? <MisafirUyarisi r={r} baglaAc={baglaAc} /> : null}
        {premiumCtaGorunur(season, progress) ? <PremiumCta sonPencere={sonPencere} r={r} navigation={navigation} /> : null}
        {tiers.some(toplanabilirMi) ? (
          <GradyanDugme
            testID="pass-hepsini-topla"
            baslik={toplanan === HEPSI ? 'Claiming…' : 'Claim All'}
            renkler={[r.brandGold, r.amber]}
            murekkep={r.inkOnGold}
            onPress={() => {
              if (toplanan) return;
              hepsiniTopla().catch(() => undefined);
            }}
          />
        ) : null}
        <ArsivSeridi r={r} />
        <Otoban season={season} progress={progress} tiers={tiers} r={r} navigation={navigation} baglaAc={baglaAc} />
        <HxpKarti r={r} />
        <SiradakiTas season={season} progress={progress} tiers={tiers} r={r} />
        {kalan !== null && kalan > 0 ? (
          <SezonYazi rol="satir" renk={r.solukIkincil} ortala testID="pass-bitis">
            {sT('pass.seasonEndsIn', 'SEASON ENDS IN %@', ledger(kalan))}
          </SezonYazi>
        ) : null}
      </ScrollView>
    );
  } else if (yukleniyor) {
    govde = <Yukleniyor renk={r.brandGold} />;
  } else {
    govde = <SezonVaadi r={r} />;
  }

  return (
    <SezonSayfasi baslik={sT('page.highwayPass', 'Highway Pass')} testID="sk-highway-pass">
      {govde}
      {/* KARAR 53 (d) · KARAR 36: bağlanınca ev yeniden okunur; toplama kendiliğinden TEKRARLANMAZ. */}
      <SkHesapBaglaSheet
        acik={baglaAcik}
        kapat={() => setBaglaAcik(false)}
        baglandi={() => {
          setBaglaAcik(false);
          getir(false).catch(() => undefined);
        }}
      />
    </SezonSayfasi>
  );
};

const s = StyleSheet.create({
  govde: { paddingTop: 8, paddingBottom: 48, gap: 16 },
  baslikAlani: { minHeight: 176, justifyContent: 'center', paddingHorizontal: 16 },
  ortaSutun: { alignItems: 'center', gap: 6 },
  satir6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satir8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  satirArasi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  xpAlani: { alignSelf: 'stretch', paddingHorizontal: 24, paddingTop: 4, gap: 4 },
  xpSatiri: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  yatay16: { paddingHorizontal: 16, gap: 8 },
  yatay20: { paddingHorizontal: 20 },
  yatay24: { paddingHorizontal: 24 },
  yatay40: { paddingHorizontal: 40 },
  esnek: { flex: 1, gap: 2 },
  kartYatay: {
    marginHorizontal: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  arsivSatiri: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, borderWidth: 1 },
  otoban: { flexDirection: 'row', alignItems: 'center' },
  seritEtiketleri: { paddingLeft: 4, alignItems: 'center', gap: 6 },
  etiketArasi: { width: 1, height: 24 },
  seritEtiketi: { width: 12, height: 78, alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  dondur: { transform: [{ rotate: '-90deg' }], width: 78, textAlign: 'center', letterSpacing: 1.5 },
  otobanIc: { paddingLeft: 6, paddingRight: 16 },
  sutun: { width: SUTUN, marginRight: ARALIK, alignItems: 'center', gap: 6 },
  gise: { alignItems: 'center', justifyContent: 'center' },
  konumHalkasi: { position: 'absolute', top: -3, left: -3, right: -3, bottom: -3, borderWidth: 1 },
  dugum: {
    width: SUTUN,
    height: 78,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  dugumBos: { width: SUTUN, height: 78 },
  dugumIkon: { height: 28, justifyContent: 'center', alignItems: 'center' },
  rozet: { position: 'absolute', top: 4, right: 4 },
  kart: { marginHorizontal: 16, padding: 12, borderRadius: 12, borderWidth: 1, gap: 8 },
  kapsul: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 99 },
  hxpSatiri: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hxpIkon: { width: 18, alignItems: 'center' },
  hxpSayac: { width: 48, textAlign: 'right' },
  vaat: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  vaatIkon: { width: 120, height: 120, alignItems: 'center', justifyContent: 'center' },
  bloom: { position: 'absolute', width: 120, height: 120, borderRadius: 60 },
});

export default HighwayPassEkrani;
