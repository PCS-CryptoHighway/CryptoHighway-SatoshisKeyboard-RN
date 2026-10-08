/**
 * DAILY RETURN sahnesi — iOS 4189979e `DailyReturnSceneHost` (Blok 100, dilim a: İSKELET).
 *
 * (a)'da yalnız kapatma (xmark) + CTA bölümü (iOS `ctaSection`):
 *   · hata satırı CTA'nın hemen üstünde (iOS "HATA YERİNDE") + Tekrar Dene
 *   · toplanabilir → CLAIM DAY N (altın → amber degrade, `LFAPressStyle` = ortak `Bas`)
 *   · KARAR 53 (d/e) bağlama gerekli → ortak `SkOdulDuvari kaynak="daily_return"`
 *     (sunucu bu hesabın toplamasını reddeder; reddedilecek CLAIM çizilmez)
 *   · değilse alındı satırı (mühür + "Toplandı — yarın yine gel")
 * Bağlama sheet'i burada; bağlanınca ev yeniden okunur (ödül kapısı açılmış olabilir).
 *
 * (b) dilimi bu iskelete ekler: başlık + selam, seri bölümü, 28 günlük takvim, bugünün
 * odak kartı, altbilgi (dönüş defteri), altın patlaması, sayaç kapsülü, Highway Pass
 * dürtüsü + CONTINUE/BACK TO THE MAT, köke taşıma ve otomatik açılış kapıları.
 */
import React from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRenk } from '../../ekran/tema';
import { K } from '../../ekran/klasik';
import { his } from '../../kabuk/his';
import { SkOdulDuvari } from '../../hesap/SkOdulDuvari';
import { SkHesapBaglaSheet } from '../../hesap/SkHesapBaglaSheet';
import { SezonIkon } from '../sezon/parcalar';
import { Bas, Degrade, inter, mono } from '../ilerleme/ortak';
import { dT, dTf } from './dil';
import { useGunlukDonus } from '../../../store/gunlukDonusStore';
import { donusBaglamaGerekli, donusToplanabilir } from '../../../services/gunlukDonus/gunlukDonus.service';

/** iOS `claimedState` (a): mühür + söz. Sayaç kapsülü ve dönüş tuşları (b). */
const AlindiSatiri: React.FC = () => {
  const r = useRenk();
  return (
    <View style={s.alindi}>
      <SezonIkon ad="checkmark.seal.fill" boy={15} renk={r('vurgu', K.cyan)} />
      <Text style={[inter(13, 'semibold'), { color: r('metin', K.white, 0.85) }]}>{dT('daily.return.claimed')}</Text>
    </View>
  );
};

export const GunlukDonusSahnesi: React.FC = () => {
  const r = useRenk();
  const insets = useSafeAreaInsets();
  const sahneAcik = useGunlukDonus(d => d.sahneAcik);
  const bugun = useGunlukDonus(d => d.home?.today);
  const hataMesaji = useGunlukDonus(d => d.hataMesaji);
  const tahsilEdiliyor = useGunlukDonus(d => d.tahsilEdiliyor);
  const hesapBaglaAcik = useGunlukDonus(d => d.hesapBaglaAcik);
  const claim = useGunlukDonus(d => d.claim);
  const fetch = useGunlukDonus(d => d.fetch);
  const sahneyiKapat = useGunlukDonus(d => d.sahneyiKapat);
  const hesapBaglaAc = useGunlukDonus(d => d.hesapBaglaAc);
  const hesapBaglaKapat = useGunlukDonus(d => d.hesapBaglaKapat);
  if (!sahneAcik) return null;

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={sahneyiKapat}>
      <View style={[s.zemin, { backgroundColor: r('zemin', K.black), paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={s.ust}>
          {/* his:[YOK] — sahne kapatma; kapanış hissini `sahneyiKapat` çalar (iOS `dismissScene`). */}
          <Pressable
            testID="gunluk-donus-kapat"
            accessibilityRole="button"
            onPress={sahneyiKapat}
            style={({ pressed }) => [s.kapat, { backgroundColor: r('metin', K.white, 0.08), transform: [{ scale: pressed ? 0.95 : 1 }] }]}
          >
            <SezonIkon ad="xmark" boy={14} renk={r('metin', K.white, 0.7)} />
          </Pressable>
        </View>

        <View style={s.bosluk} />

        <View style={s.cta}>
          {hataMesaji ? (
            <View style={s.hata}>
              <Text style={[inter(11, 'medium'), s.orta, { color: r('zarar', K.white, 0.9) }]}>{hataMesaji}</Text>
              <Pressable
                testID="gunluk-donus-tekrar"
                accessibilityRole="button"
                onPress={() => {
                  his('light');
                  claim();
                }}
                style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.95 : 1 }] })}
              >
                <Text style={[inter(12, 'bold'), { color: r('vurgu', K.cyan) }]}>{dT('daily.tryAgain')}</Text>
              </Pressable>
            </View>
          ) : null}
          {bugun ? (
            donusToplanabilir(bugun) ? (
              <Bas testID="gunluk-donus-claim" onPress={claim} disabled={tahsilEdiliyor} style={s.claim}>
                <Degrade renkler={[r('kimlik', K.lfaGold), r('amber', K.lfaAmber)]} kose={12} />
                {tahsilEdiliyor ? (
                  <ActivityIndicator color={r('vurguUstu', K.black)} />
                ) : (
                  <Text style={[mono(14, '900'), s.aralik, { color: r('vurguUstu', K.black) }]}>
                    {dTf('daily.claimDay', bugun.cycleDay)}
                  </Text>
                )}
              </Bas>
            ) : donusBaglamaGerekli(bugun) ? (
              <SkOdulDuvari kaynak="daily_return" ac={hesapBaglaAc} />
            ) : (
              <AlindiSatiri />
            )
          ) : null}
        </View>
      </View>
      <SkHesapBaglaSheet
        acik={hesapBaglaAcik}
        kapat={hesapBaglaKapat}
        baglandi={() => {
          hesapBaglaKapat();
          fetch().catch(() => undefined);
        }}
      />
    </Modal>
  );
};

const s = StyleSheet.create({
  zemin: { flex: 1 },
  ust: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: 8 },
  kapat: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  bosluk: { flex: 1 },
  cta: { gap: 8, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },
  hata: { alignItems: 'center', gap: 8, paddingHorizontal: 20 },
  orta: { textAlign: 'center' },
  claim: { alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 12, overflow: 'hidden' },
  aralik: { letterSpacing: 1.5 },
  alindi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
