/**
 * Activity TRUE MIND kartı — iOS fac13623 `Components/TrueMind/TrueMindCard` aynası (Blok 147;
 * Blok 144 (3) eksiltme açığı). Kahraman kartının HEMEN ALTINDA (iOS sıra kararı: kart "kim
 * olduğunu" değil "bugün ne kaldığını" söyler).
 *
 * Dizilim iOS'la aynı, kart SORUYLA biter (ödülle değil):
 *   düşüş anı (bir kez) · [başlık · kalan · pip · borç] TEK ses öğesi · THE STANDING ·
 *   adlandırma · soru · ATTACK · taban (WILL, hiç kaybolmaz).
 *
 * Veri YALNIZ `GET /tme/home` (`useTmeEvi`). Karanlık (`available` değil) ya da okunmamış /
 * eksik ev → kart HİÇ çizilmez (iOS `if let h = vm.home, h.available`). Kart katmanı:
 * animasyon yok, `.ceremony` yok, `repeatForever` yok. Hesap `sk/ekranlar/aktivite/trueMind.ts`.
 * Sunucu metinleri (lig adı · adlandırma · soru · ATTACK etiketi) olduğu gibi; TRUE MIND ·
 * DEBT · THE STANDING · PROOF · PEAK · WILL iOS'ta da verbatim (çevrilmez).
 * ⓘ `ch.activity.truemind` RN bilgi kataloğunda yok → `SkBilgiDugmesi` kendini gizler (DURUM).
 */
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { fx } from '../../../../sk/fx/fx';
import { yolYurut } from '../../../../sk/kabuk/yol';
import { SkBilgiDugmesi } from '../../../../sk/bilgi/SkBilgiDugmesi';
import { t } from '../../../../sk/ekranlar/ilerleme/dil';
import { inter, mono } from '../../../../sk/ekranlar/ilerleme/ortak';
import { saydam } from '../../../../sk/ekranlar/sezon/parcalar';
import { useTmeEvi } from '../../../../sk/ekranlar/salon/durum';
import {
  DUSUS_ANAHTARI,
  TME_SOZ,
  attackYolu,
  borcRolu,
  dususAniGosterilir,
  floor1,
  kanitSatiri,
  oturusPipleri,
  sayiGosterilir,
  sesCumlesi,
  tamMi,
} from '../../../../sk/ekranlar/aktivite/trueMind';
import { horizontalScale, verticalScale } from '../../../../utils/metrics';

const BILGI = 'ch.activity.truemind';

const TrueMindKarti: React.FC = () => {
  const r = useRenk();
  const navigation = useNavigation();
  // iOS `.onAppear { vm.fetchIfStale() }` — sorgu kancası bağlanınca okur (react-query tazeliği).
  const { data: ev } = useTmeEvi();
  const [dususGoruldu, setDususGoruldu] = useState<boolean | undefined>(undefined);

  useEffect(() => {
    let canli = true;
    AsyncStorage.getItem(DUSUS_ANAHTARI)
      .then(v => canli && setDususGoruldu(v === 'true'))
      .catch(() => {});
    return () => {
      canli = false;
    };
  }, []);

  const dusus = !!ev && dususAniGosterilir(ev, dususGoruldu);
  // iOS `.onAppear { vm.markFloorSeen() }` — an bir kez görülür, işaret yazılır.
  useEffect(() => {
    if (dusus) AsyncStorage.setItem(DUSUS_ANAHTARI, 'true').catch(() => {});
  }, [dusus]);

  // Karanlık sistemin yüzeyi olmaz — `available` değilse ya da ev eksikse HİÇ çizilmez.
  if (!ev?.available || !tamMi(ev)) return null;

  const vurgu = r('vurgu', K.cyan);
  const metin = r('metin', K.white);
  const soluk = r('soluk', K.white40);
  const solukIkincil = r('solukIkincil', K.white40);
  const borcRengi = (() => {
    const rol = borcRolu(ev.debt.tier);
    return rol === 'zarar' ? r('zarar', K.tradeSell) : rol === 'amber' ? r('amber', K.lfaAmber) : vurgu;
  })();
  const yol = attackYolu(ev.ctaRoute);
  const attack = () => {
    // iOS `SFXManager.shared.play(.tap, haptic: .light)`; bilinmeyen rotada HİÇBİR ŞEY.
    fx.sistem('tap', 'light');
    if (yol) yolYurut(yol, navigation as never);
  };
  const standGoster = ev.stand.lifetime >= 1;

  return (
    <View
      testID="truemind-karti"
      style={[s.kart, { backgroundColor: r('kart', K.h00000044), borderColor: saydam(vurgu, 0.18) }]}
    >
      {dusus ? (
        <View style={s.dusus}>
          <Text style={[inter(34, 'black'), { color: metin }]}>1</Text>
          <View style={s.satirOrta}>
            <Text style={[mono(11, '700'), s.iz15, { color: vurgu }]}>{t('tme.floor.title')}</Text>
            <SkBilgiDugmesi kimlik={BILGI} />
          </View>
          <Text style={[inter(10), { color: saydam(metin, 0.6) }]}>{t('tme.floor.body')}</Text>
        </View>
      ) : null}

      {/* HERO TEK CÜMLE (iOS `TrueMind.voiceLine`): dört satır TEK ses öğesi. */}
      <View testID="truemind-ozet" accessible accessibilityLabel={sesCumlesi(ev)} style={s.ozet}>
        <View style={s.baslik}>
          <Text style={[mono(9, '700'), s.iz15, { color: saydam(vurgu, 0.75) }]}>{TME_SOZ.baslik}</Text>
          <View style={s.esnek} />
          <Text style={[mono(9, '600'), s.iz1, { color: ev.league.slipping ? r('amber', K.lfaAmber) : soluk }]}>
            {ev.league.name.toUpperCase()}
          </Text>
        </View>

        <View style={s.satirTaban}>
          {sayiGosterilir(ev.today.remaining) ? (
            <>
              <Text style={[inter(22, 'bold'), { color: metin }]} numberOfLines={1}>
                {String(ev.today.remaining)}
              </Text>
              <Text style={[mono(11, '600'), s.iz1, { color: soluk }]} numberOfLines={1}>
                {t('tme.day.toGo')}
              </Text>
            </>
          ) : (
            <Text style={[mono(15, '600'), s.iz1, { color: saydam(metin, 0.75) }]} numberOfLines={1} adjustsFontSizeToFit>
              {t('tme.day.open')}
            </Text>
          )}
        </View>

        {ev.state.sessionTarget > 0 ? (
          <Text style={[mono(13, '500'), s.iz2, { color: saydam(vurgu, 0.8) }]}>
            {oturusPipleri(ev.today.sittingsReached, ev.state.sessionTarget)}
          </Text>
        ) : null}

        {/* BORÇ — 0'da SATIRIN KENDİSİ ÇİZİLMEZ (F8); `floor1` uygulanmaz (borç bir sayımdır). */}
        {sayiGosterilir(ev.debt.amount) ? (
          <View style={s.satirOrta}>
            <Text style={[mono(8, '700'), s.iz15, { color: solukIkincil }]}>{TME_SOZ.borc}</Text>
            <Text style={[mono(13, '700'), { color: borcRengi }]}>{String(ev.debt.amount)}</Text>
          </View>
        ) : null}
      </View>

      {/* THE STANDING — `lifetime == 0` iken bölüm YOK; `run` ŞEKİL olarak (rakam asla). */}
      {standGoster ? (
        <View style={s.stand}>
          <View style={s.satirOrta}>
            <Text style={[mono(8, '700'), s.iz15, { color: solukIkincil }]}>{TME_SOZ.durus}</Text>
            <Text style={[mono(10, '600'), { color: ev.stand.chainOpen ? vurgu : soluk }]}>
              {oturusPipleri(ev.stand.run, Math.max(ev.stand.capToday, ev.stand.run))}
            </Text>
          </View>
          <Text style={[mono(8, '500'), s.iz05, { color: solukIkincil }]}>
            {kanitSatiri(ev.stand.lifetime, ev.stand.peak)}
          </Text>
        </View>
      ) : null}

      {/* ADLANDIRMA (T10) — sorudan ÖNCE; `null`/boş → çizilmez. */}
      {ev.namingLine ? <Text style={[mono(11, '500'), s.iz05, { color: soluk }]}>{ev.namingLine}</Text> : null}

      {/* TEK soru — sunucu üretir; kart SORUYLA biter. */}
      <Text style={[mono(11, '600'), s.iz1, { color: vurgu }]}>{ev.askLine}</Text>

      {/* ATTACK — tek birincil CTA, rotası sunucudan. */}
      {ev.ctaLabel ? (
        <Pressable
          testID="truemind-attack"
          accessibilityRole="button"
          accessibilityLabel={ev.ctaLabel}
          onPress={attack}
          style={({ pressed }) => [s.attack, { backgroundColor: vurgu, transform: [{ scale: pressed ? 0.97 : 1 }] }]}
        >
          <Text style={[mono(12, '700'), s.iz2, { color: r('vurguUstu', K.black) }]}>{ev.ctaLabel}</Text>
        </Pressable>
      ) : null}

      {/* Taban — HİÇ KAYBOLMAZ (§7). */}
      <View style={s.taban}>
        <View style={s.satirOrta}>
          <Text style={[mono(8, '700'), s.iz15, { color: solukIkincil }]}>{TME_SOZ.irade}</Text>
          <Text style={[mono(11, '700'), { color: saydam(metin, 0.6) }]}>{floor1(ev.state.willDays)}</Text>
        </View>
        <View style={s.satirOrta}>
          <Text style={[mono(8, '500'), { color: solukIkincil }]}>{t('tme.base.line')}</Text>
          <SkBilgiDugmesi kimlik={BILGI} />
        </View>
      </View>
    </View>
  );
};

const s = StyleSheet.create({
  kart: {
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(12),
    padding: 16,
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  dusus: { gap: 4, paddingBottom: 4 },
  ozet: { gap: 12 },
  baslik: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  esnek: { flex: 1 },
  satirTaban: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  satirOrta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stand: { gap: 2 },
  taban: { gap: 2 },
  attack: { alignItems: 'center', paddingVertical: 12, borderRadius: 12 },
  iz05: { letterSpacing: 0.5 },
  iz1: { letterSpacing: 1 },
  iz15: { letterSpacing: 1.5 },
  iz2: { letterSpacing: 2 },
});

export default TrueMindKarti;
