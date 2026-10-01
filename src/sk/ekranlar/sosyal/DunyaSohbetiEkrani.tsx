/**
 * DÜNYA SOHBETİ (A-14 · `SKYol.worldChat`) — iOS `WorldChatView`.
 *
 * 🔴 MODERASYON BU EKRANIN SÜSÜ DEĞİL, VAR OLMA KOŞULU (Play UGC · App Store
 * 1.2): filtre + rapor + engelleme ÜÇÜ BİRDEN. Filtre sunucuda; rapor ve
 * engelleme HER MESAJIN yanında, iki dokunuş ötede; kural oyuncuya da
 * söylenir (moderasyon notu üstte ve sayfada).
 *
 * Sohbet ALTTAN başlar (iOS `defaultScrollAnchor(.bottom)`, `karne/probe/chat.png`
 * dersi): ters liste — kısa sohbette de satırlar yazma şeridinin üstünde.
 */
import React, { useCallback, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, StyleSheet, View, type TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../../tema';
import { sosyalT } from './dil';
import { useSohbet } from './useSohbet';
import { BosDurum, MesajSatiri, ModerasyonNotu, ModerasyonSayfasi, SosyalBaslik, YazmaSeridi } from './parcalar';
import type { SohbetMesaji } from './cekirdek';

export const DunyaSohbetiEkrani: React.FC = () => {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const sohbet = useSohbet({ tur: 'dunya' });
  const [secilen, setSecilen] = useState<SohbetMesaji | null>(null);
  const girdi = useRef<TextInput>(null);
  const tersListe = sohbet.mesajlar.slice().reverse();
  const satir = useCallback(
    ({ item }: { item: SohbetMesaji }) => <MesajSatiri mesaj={item} benimId={sohbet.benimId} bicim="dunya" sec={setSecilen} />,
    [sohbet.benimId],
  );

  return (
    <KeyboardAvoidingView
      testID="sk-sosyal-dunya"
      behavior="padding"
      style={[styles.ekran, { backgroundColor: t.renk.zemin, paddingTop: insets.top }]}
    >
      <SosyalBaslik baslik={sosyalT('page.chat')} />
      <ModerasyonNotu />
      {sohbet.mesajlar.length === 0 ? (
        <View style={styles.esnek}>
          <BosDurum
            baslik={sosyalT('chat.empty')}
            sebep={sosyalT('chat.empty.reason')}
            eylemAdi={sosyalT('chat.empty.cta')}
            eylem={() => girdi.current?.focus()}
          />
        </View>
      ) : (
        <FlatList
          testID="sosyal-liste"
          inverted
          data={tersListe}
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
        engelle={m => sohbet.engelle(m.senderId)}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  ekran: { flex: 1 },
  esnek: { flex: 1 },
  liste: { gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
});
