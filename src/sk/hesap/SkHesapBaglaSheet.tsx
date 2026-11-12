/**
 * HESAP BAĞLA sheet'i — KARAR 36 (DERSLER; Server `sk-cuzdan-paket`, RN-5).
 *
 * SK'de "bağlı" TEK tanımdır: Apple ya da Google kanıtı (`SkWallet.connectedAt`
 * + `provider`). E-posta (OTP kanıtlı bile) bağlı DEĞİLDİR; para basan SK
 * kapısı bağlanmamış hesaba 409 `ACCOUNT_REQUIRED` der. Bu sheet o cevabın
 * tek karşılığıdır:
 *  · yalnız Apple / Google — **e-posta seçeneği YOK** (prototip `WalletSheet`
 *    ve sunucu sözleşmesiyle aynı); Apple kapısı uyanıştaki kuralla
 *    (`SK_APPLE_OAUTH_ENABLED` açık + Android), Google her zaman,
 *  · bağlama yolu TEK: uyanışın `servisler.cuzdanBagla`sı (Firebase bağlama →
 *    `POST /sk/wallet/link` → `/sk/wallet` yeniden okunur); ikinci yol yazılmaz,
 *  · hiçbir hata "bağlandı" demez; satır uyanışın hata tablosundan.
 *
 * Metinler: başlık/alt/düğmeler uyanış tablosundan (iOS `SKUyanis*`), neden
 * satırı Server'ın tek cümlesinden (`hesap/dil-tablo.json`).
 */
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../harf/Metin';
import { APPLE_OAUTH_BAYRAGI, useFlag } from '../../store/flagsStore';
import { OLCU, useTema } from '../tema';
import { servisler } from '../uyanis/servis/servisler';
import type { CuzdanSaglayici } from '../uyanis/servis/tipler';
import { CUZDAN_HATA_METNI, type CuzdanHatasi } from '../uyanis/cekirdek/kurallar';
import { ut } from '../uyanis/metin';
import { hT } from './dil';

const SAGLAYICI_METNI: Record<CuzdanSaglayici, string> = { APPLE: 'uyanis.cuzdan.apple', GOOGLE: 'uyanis.cuzdan.google' };

type Props = {
  acik: boolean;
  kapat: () => void;
  /** Sunucu bağlamayı yazdı ve `/sk/wallet` yeniden okundu — çağıran kendi okumalarını tazeler. */
  baglandi?: () => void;
};

export const SkHesapBaglaSheet: React.FC<Props> = ({ acik, kapat, baglandi }) => {
  const t = useTema();
  const renk = t.renk;
  const apple = useFlag(APPLE_OAUTH_BAYRAGI) && Platform.OS === 'android';
  const [bekliyor, setBekliyor] = useState(false);
  const [hata, setHata] = useState<CuzdanHatasi | null>(null);
  useEffect(() => {
    if (acik) setHata(null);
  }, [acik]);

  const bagla = async (sg: CuzdanSaglayici) => {
    setBekliyor(true);
    setHata(null);
    const r = await servisler.cuzdanBagla(sg);
    setBekliyor(false);
    if (r.hata) {
      setHata(r.hata);
      return;
    }
    baglandi?.();
    kapat();
  };

  const kapi = (sg: CuzdanSaglayici) => (
    <Pressable
      key={sg}
      testID={`sk-hesap-bagla-${sg.toLowerCase()}`}
      accessibilityRole="button"
      accessibilityState={{ disabled: bekliyor }}
      disabled={bekliyor}
      onPress={() => bagla(sg)}
      style={({ pressed }) => [s.kapi, { backgroundColor: renk.metin, opacity: pressed ? 0.82 : 1 }]}
    >
      <Text style={[t.yazi.kartBasligi, s.kapiYazi, { color: renk.zemin }]} numberOfLines={1}>
        {ut(SAGLAYICI_METNI[sg])}
      </Text>
    </Pressable>
  );

  return (
    <Modal visible={acik} transparent animationType="slide" onRequestClose={() => !bekliyor && kapat()}>
      <Pressable style={[s.arka, { backgroundColor: renk.ortu(0.45) }]} onPress={() => !bekliyor && kapat()} accessibilityElementsHidden />
      <View testID="sk-hesap-bagla" style={[s.sheet, { backgroundColor: renk.zemin, borderColor: renk.cizgi }]}>
        <View style={[s.tutamak, { backgroundColor: renk.soluk }]} />
        <Text style={[t.yazi.kartBasligi, { color: renk.metin }]} numberOfLines={1}>{ut('uyanis.cuzdan.baslik')}</Text>
        <Text testID="sk-hesap-bagla-neden" style={[t.yazi.satirMetni, { color: renk.metin }]}>{hT('sk.hesap.gerekli')}</Text>
        <Text style={[t.yazi.satirMetni, { color: renk.soluk }]}>{ut('uyanis.cuzdan.alt')}</Text>
        <View style={s.aralik}>
          {apple ? kapi('APPLE') : null}
          {kapi('GOOGLE')}
        </View>
        {hata ? (
          <Text testID="sk-hesap-bagla-hata" style={[t.yazi.satirMetni, s.orta, { color: renk.zarar }]}>
            {ut(CUZDAN_HATA_METNI[hata])}
          </Text>
        ) : null}
        <Pressable
          testID="sk-hesap-bagla-vazgec"
          accessibilityRole="button"
          disabled={bekliyor}
          onPress={kapat}
          style={s.vazgec}
        >
          <Text style={[t.yazi.satirMetni, { color: renk.soluk }]}>{ut('common.cancel')}</Text>
        </Pressable>
        {bekliyor ? <ActivityIndicator testID="sk-hesap-bagla-bekliyor" color={renk.vurgu} style={StyleSheet.absoluteFill} /> : null}
      </View>
    </Modal>
  );
};

const s = StyleSheet.create({
  arka: { flex: 1 },
  sheet: { padding: 16, paddingBottom: 32, gap: 12, borderTopWidth: 1 },
  tutamak: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, opacity: 0.5 },
  aralik: { gap: 12 },
  kapi: { minHeight: OLCU.hedef, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  kapiYazi: { textTransform: 'none', letterSpacing: 0 },
  vazgec: { minHeight: OLCU.hedef, alignItems: 'center', justifyContent: 'center' },
  orta: { textAlign: 'center' },
});
