/**
 * 28 GÜNLÜK ÖDÜL TAKVİMİ (7×4) — iOS ebcd7751 `DailyReturnCalendarGrid` (Blok 115).
 *
 * Saf props: hücreler etkileşimsiz, durumlar sunucudan (istemcide takvim mantığı yok).
 * Hareket bütçesi iOS'la aynı: döngü YASAK — yalnız tek geçişli görünüm (0.94 → 1).
 * Milestone hücreleri kademe çerçevesinde (7/14 PARAGON, 21/28 ANCIENT; primal
 * kullanılmaz — iOS'ta onun dönen degradesi bütçeyi aşar). Kaçırılmış güne CEZA
 * GÖRSELİ YOK: geçmiş yalnız düşük opaklıkla geride kalır.
 *
 * Eşya görseli: iOS yerel piksel sanatı (`ItemIcon(itemCode:)`) RN pakette yok →
 * ortak `EsyaIkonu` boş silüeti (A-21 kuralı; (a) kartının YARIN önizlemesiyle aynı).
 */
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Text } from '../../harf/Metin';
import { useRenk } from '../../ekran/tema';
import { K } from '../../ekran/klasik';
import { SezonIkon } from '../sezon/parcalar';
import { mono } from '../ilerleme/ortak';
import { TierCercevesi } from '../defterler/kanit/TierCercevesi';
import { EsyaIkonu } from '../salon/bilesenler/EsyaIkonu';
import type { GunlukDonusTrackGirdisi } from '../../../services/gunlukDonus/gunlukDonus.service';

const SUTUN = 7;
const ARALIK = 8;

const Hucre: React.FC<{ girdi: GunlukDonusTrackGirdisi; yeniAlindi: boolean }> = ({ girdi, yeniAlindi }) => {
  const r = useRenk();
  const alindi = girdi.state === 'claimed';
  const siradaki = girdi.state === 'next';
  const altin = r('kimlik', K.lfaGold);
  const kenar = siradaki ? 1.5 : 0.5;
  const opaklik = alindi ? 0.4 : 1;
  // Tek geçişli görünüm spring'i (iOS `RDLMotion.panel`) — döngü değil.
  const olcek = useSharedValue(yeniAlindi ? 1 : 0.94);
  useEffect(() => {
    olcek.value = withSpring(1, { damping: 18, stiffness: 220 });
  }, [olcek]);
  const gorunum = useAnimatedStyle(() => ({ transform: [{ scale: olcek.value }] }));

  const cekirdek = (
    <View
      style={[
        s.cekirdek,
        {
          backgroundColor: r('metin', K.white, siradaki ? 0.08 : 0.04),
          borderColor: siradaki ? altin : r('metin', K.white, 0.08),
          borderWidth: kenar,
        },
        // Bugünün hücresi: statik altın parıltı (animasyonsuz).
        siradaki ? [s.parilti, { shadowColor: altin }] : null,
        // Çerçeve içinde iOS `.small` gibi çerçevenin iç kutusunu doldurur.
        girdi.milestone ? s.cerceveIci : null,
      ]}
    >
      {alindi ? (
        <SezonIkon ad="checkmark.seal.fill" boy={12} renk={r('vurgu', K.cyan, 0.9)} />
      ) : (
        <Text style={[mono(10, '700'), { color: r('metin', K.white, siradaki ? 1 : 0.55) }]}>{String(girdi.day)}</Text>
      )}
      {girdi.items.length > 0 ? (
        <EsyaIkonu imageUrl={null} boy={16} />
      ) : (
        <Text style={[mono(9, '600'), { color: r('altinMetin', K.lfaGold, siradaki ? 1 : 0.7) }]}>{`${girdi.gold}g`}</Text>
      )}
    </View>
  );

  return (
    <Animated.View testID={`gunluk-donus-gun-${girdi.day}`} style={[s.hucre, { opacity: opaklik }, gorunum]}>
      {girdi.milestone ? <TierCercevesi tier={girdi.day <= 14 ? 'PARAGON' : 'ANCIENT'}>{cekirdek}</TierCercevesi> : cekirdek}
    </Animated.View>
  );
};

export const GunlukDonusTakvimi: React.FC<{ track: GunlukDonusTrackGirdisi[]; justClaimedDay: number | undefined }> = ({
  track,
  justClaimedDay,
}) => {
  const satirlar: GunlukDonusTrackGirdisi[][] = [];
  for (let i = 0; i < track.length; i += SUTUN) satirlar.push(track.slice(i, i + SUTUN));
  return (
    <View testID="gunluk-donus-takvim" style={s.izgara}>
      {satirlar.map((satir, i) => (
        <View key={i} style={s.satir}>
          {satir.map(g => (
            <Hucre key={g.day} girdi={g} yeniAlindi={justClaimedDay === g.day} />
          ))}
          {/* Son satır eksikse sütun genişliği korunur (LazyVGrid `.flexible`). */}
          {Array.from({ length: SUTUN - satir.length }, (_, k) => (
            <View key={`bos-${k}`} style={s.hucre} />
          ))}
        </View>
      ))}
    </View>
  );
};

const s = StyleSheet.create({
  izgara: { gap: ARALIK },
  satir: { flexDirection: 'row', gap: ARALIK },
  hucre: { flex: 1, alignItems: 'center' },
  cekirdek: { alignSelf: 'stretch', height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center', gap: 2 },
  cerceveIci: { height: undefined, flex: 1, borderWidth: 0, borderRadius: 6 },
  parilti: { shadowOpacity: 0.45, shadowRadius: 8, shadowOffset: { width: 0, height: 0 }, elevation: 4 },
});
