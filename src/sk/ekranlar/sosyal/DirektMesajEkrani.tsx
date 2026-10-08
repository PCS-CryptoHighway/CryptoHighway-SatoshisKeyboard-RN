/**
 * 1:1 MESAJLAŞMA (A-14 · iOS `Screen.directMessage`) — iOS `DirectMessageView`.
 *
 * 🔴 MODERASYON BURADA DA VAR OLMA KOŞULU: dünya sohbetinin kalıbı aynen
 * (aynı parçalar) — ikinci bir moderasyon dili doğmaz.
 *
 * ⚠ DM'de ENGELLEME SOHBETİ KAPATIR: ekranda kalan geçmiş "hâlâ konuşuyoruz"
 *   izlenimi verirdi; engelleyen geri gönderilir.
 * ⚠ KANAL ANAHTARI SUNUCUDAN ÖĞRENİLİR (`useSohbet`); gelene kadar yazılmaz
 *   ve NEDENİ söylenir ("kanal açılıyor").
 * ⚠ KİMİNLE konuşulduğu her zaman görünür — yanlış sohbete yazmak sessiz hatadır.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, StyleSheet, View, type TextInput } from 'react-native';
import { Text } from '../../harf/Metin';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { temaStili } from '../../tema';
import { sosyalT } from './dil';
import { useSohbet } from './useSohbet';
import { useGelenKutusu } from './gelenKutusu';
import { BosDurum, MesajSatiri, ModerasyonNotu, ModerasyonSayfasi, SosyalBaslik, YazmaSeridi } from './parcalar';
import type { SohbetMesaji } from './cekirdek';
import type { DirektMesajParametreleri } from './rotaAdlari';

const useStil = temaStili(t => ({
  ekran: { flex: 1, backgroundColor: t.renk.zemin },
  kisi: { ...t.yazi.kartBasligi, color: t.renk.metin, paddingHorizontal: 16, paddingTop: 8 },
  baglaniyor: { ...t.yazi.satirMetni, color: t.renk.solukIkincil, paddingHorizontal: 16, paddingTop: 6 },
}));

export const DirektMesajEkrani: React.FC = () => {
  const s = useStil();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { peerId, peerUsername } = useRoute().params as DirektMesajParametreleri;
  const sohbet = useSohbet({ tur: 'dm', peerId });
  const [secilen, setSecilen] = useState<SohbetMesaji | null>(null);
  const girdi = useRef<TextInput>(null);
  const sohbetAcildi = useGelenKutusu(k => k.sohbetAcildi);
  const okundu = useGelenKutusu(k => k.okundu);

  // Gelen kutusuna "bu sohbet AÇIK" — rozet oyuncunun O AN okuduğu mesaj için yanmasın.
  useEffect(() => {
    sohbetAcildi(sohbet.kanal);
  }, [sohbet.kanal, sohbetAcildi]);
  // Çıkarken: açık sohbet kapanır ve okundu imi sunucuya da yazılır.
  useEffect(
    () => () => {
      sohbetAcildi(null);
      okundu(peerId);
    },
    [peerId, sohbetAcildi, okundu],
  );

  const satir = useCallback(
    ({ item }: { item: SohbetMesaji }) => (
      <MesajSatiri mesaj={item} benimId={sohbet.benimId} bicim={{ dm: peerUsername }} sec={setSecilen} />
    ),
    [sohbet.benimId, peerUsername],
  );

  return (
    <KeyboardAvoidingView testID="sk-sosyal-dm" behavior="padding" style={[s.ekran, { paddingTop: insets.top }]}>
      <SosyalBaslik baslik={sosyalT('page.dm')} />
      <Text testID="sosyal-dm-kisi" style={s.kisi} numberOfLines={1}>{`@${peerUsername}`}</Text>
      <ModerasyonNotu />
      {sohbet.kanal === null ? (
        // DÜRÜST BEKLEME: "kimse yazmamış" değil, daha BAĞLANMADIK.
        <Text style={s.baglaniyor}>{sosyalT('dm.connecting')}</Text>
      ) : null}
      {sohbet.mesajlar.length === 0 ? (
        <View style={styles.esnek}>
          <BosDurum
            baslik={sosyalT('dm.empty')}
            sebep={sosyalT('dm.empty.reason')}
            eylemAdi={sosyalT('dm.empty.cta')}
            eylem={() => girdi.current?.focus()}
          />
        </View>
      ) : (
        <FlatList
          testID="sosyal-liste"
          inverted
          data={sohbet.mesajlar.slice().reverse()}
          keyExtractor={m => m.id}
          renderItem={satir}
          style={styles.esnek}
          contentContainerStyle={styles.liste}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      )}
      <YazmaSeridi sohbet={sohbet} girdiRef={girdi} />
      <ModerasyonSayfasi
        mesaj={secilen}
        kapat={() => setSecilen(null)}
        raporla={m => sohbet.raporla(m)}
        engelle={() => {
          sohbet.engelle(peerId).then(ok => {
            if (ok) navigation.goBack();
          });
        }}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  esnek: { flex: 1 },
  liste: { gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
});
