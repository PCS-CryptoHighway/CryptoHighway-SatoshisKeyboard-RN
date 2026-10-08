/**
 * SOHBETİN PAYLAŞILAN PARÇALARI (A-14) — iOS `WorldChatParcalari.swift`.
 *
 * Dünya sohbeti, DM ve (A-9) terminalin FUN CHAT paneli AYNI mesaj satırını,
 * aynı yazma şeridini ve aynı moderasyon sayfasını kullanır — moderasyon
 * üçlüsü tek yerde.
 *
 * 🔴 MODERASYON HER YERDE ÜÇÜ BİRDEN (Play UGC · App Store 1.2): filtre
 * sunucuda; rapor + engelleme HER MESAJIN yanında, dokununca. Kural oyuncuya
 * da SÖYLENİR (`chat.moderation.note`): görünmeyen koruma yoktur.
 *
 * Yazı ROLLERİ (§0.3 rol kuralı; iOS burada ham `.inter(n)` kullanıyor):
 *   gönderen adı → `ad` · gövde/girdi/hata/sonuç → `satirMetni` ·
 *   moderasyon notu → `bilgi` · tuşlar → `dugme` · sohbet adı → `kartBasligi` ·
 *   sayaç → `rozet` · sayfa başlığı → `bolum` (itilen SK ekranlarının başlığı).
 */
import React from 'react';
import { Modal, Pressable, TextInput, View, type TextInput as TextInputTipi } from 'react-native';
import { Text } from '../../harf/Metin';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import i18next from 'i18next';
import { temaStili, useTema, OLCU } from '../../tema';
import { his } from '../../kabuk/his';
import { sosyalT } from './dil';
import { AZAMI_UZUNLUK, gorunenAd, type SohbetMesaji } from './cekirdek';
import { SOSYAL_RENK } from './renk';
import type { Sohbet } from './useSohbet';

const useStil = temaStili(t => ({
  baslikCubugu: {
    height: OLCU.hedef,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: t.renk.cizgi,
  },
  geri: { width: OLCU.hedef - 12, height: OLCU.hedef, justifyContent: 'center' },
  baslik: { ...t.yazi.bolum, color: t.renk.metin, flex: 1 },
  geriGlif: { ...t.yazi.bolum, color: t.renk.metin },
  not: { ...t.yazi.bilgi, color: t.renk.solukIkincil, paddingHorizontal: 16, paddingTop: 12 },
  satir: { width: '100%', paddingVertical: 2 },
  ad: { ...t.yazi.ad, color: t.renk.solukIkincil },
  govde: { ...t.yazi.satirMetni, color: t.renk.metin },
  govdeSag: { textAlign: 'right' },
  serit: { gap: 6, paddingHorizontal: 16, paddingBottom: 12 },
  durum: { ...t.yazi.satirMetni, color: t.renk.solukIkincil },
  hata: { ...t.yazi.satirMetni, color: SOSYAL_RENK.hata },
  sonuc: { ...t.yazi.satirMetni, color: SOSYAL_RENK.primary2 },
  girdiKutu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: t.renk.girdi,
  },
  girdi: { ...t.yazi.satirMetni, color: t.renk.metin, flex: 1, maxHeight: 64, padding: 0 },
  gonder: { minHeight: OLCU.hedef - 12, justifyContent: 'center' },
  gonderYazi: { ...t.yazi.dugme },
  perde: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sayfa: {
    minHeight: 300,
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 20,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    backgroundColor: t.renk.derinlik,
  },
  tutamak: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: t.renk.cizgi, marginTop: -12 },
  sayfaTusu: { ...t.rol.dugmeKutu, backgroundColor: t.renk.girdi, minHeight: OLCU.hedef, alignItems: 'center', justifyContent: 'center' },
  sayfaNot: { ...t.yazi.bilgi, color: t.renk.solukIkincil },
  bos: { alignItems: 'center', gap: 8, paddingVertical: 40, paddingHorizontal: 24 },
  bosBaslikSatiri: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bosGlif: { ...t.yazi.kartBasligi, color: t.renk.metin },
  bosBaslik: { ...t.yazi.kartBasligi, color: t.renk.metin },
  bosSebep: { ...t.yazi.satirMetni, color: t.renk.soluk, textAlign: 'center' },
  bosTus: { ...t.rol.dugmeKutu, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 12, marginTop: 4 },
  bosTusYazi: { ...t.rol.dugme },
}));

/** İtilen SK ekranının başlık çubuğu — `SkBosKokEkrani` ile aynı rol (geri + `bolum`). */
export const SosyalBaslik: React.FC<{ baslik: string }> = ({ baslik }) => {
  const s = useStil();
  const navigation = useNavigation();
  return (
    <View style={s.baslikCubugu}>
      <Pressable
        testID="sosyal-geri"
        accessibilityRole="button"
        accessibilityLabel={i18next.t('tradeCards.goBack')}
        hitSlop={8}
        onPress={() => {
          // iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView "his:[YOK] — GERİ").
          navigation.goBack();
        }}
        style={s.geri}
      >
        <Text style={s.geriGlif}>‹</Text>
      </Pressable>
      <Text testID="sosyal-baslik" style={s.baslik} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {baslik}
      </Text>
    </View>
  );
};

/** ⚠ MODERASYON NOTU HER ZAMAN GÖRÜNÜR — görünmeyen koruma yok. */
export const ModerasyonNotu: React.FC = () => {
  const s = useStil();
  return <Text testID="sosyal-moderasyon-notu" style={s.not}>{sosyalT('chat.moderation.note')}</Text>;
};

/**
 * Bir sohbet satırı: ad (sunucudan) + gövde; dokununca moderasyon sayfası.
 * Kendi mesajını raporlamak/engellemek anlamsız (sunucu da reddeder) — dokunuş yok.
 * Oyuncu metni ÇEVİRİ ANAHTARI DEĞİLDİR: gövde olduğu gibi basılır.
 */
export const MesajSatiri: React.FC<{
  mesaj: SohbetMesaji;
  benimId: string | null;
  /** Dünya: kendi satırın `•`, başkası sunucu adı · DM: `YOU` / karşı tarafın adı, sağ/sol hizalı. */
  bicim: 'dunya' | { dm: string };
  sec: (m: SohbetMesaji) => void;
}> = ({ mesaj, benimId, bicim, sec }) => {
  const s = useStil();
  const benim = mesaj.senderId === benimId;
  const ad = bicim === 'dunya' ? (benim ? '•' : gorunenAd(mesaj)) : benim ? sosyalT('dm.you') : bicim.dm;
  const hiza = bicim !== 'dunya' && benim ? 'flex-end' : 'flex-start';
  return (
    <Pressable
      testID={`sosyal-mesaj-${mesaj.id}`}
      accessibilityRole={benim ? undefined : 'button'}
      disabled={benim}
      onPress={() => {
        his('light');
        sec(mesaj);
      }}
      style={[s.satir, { alignItems: hiza }]}
    >
      <Text style={s.ad}>{ad}</Text>
      <Text style={[s.govde, hiza === 'flex-end' ? s.govdeSag : null]}>{mesaj.body}</Text>
    </Pressable>
  );
};

/**
 * Yazma şeridi: durum/hata/moderasyon satırı + alan + gönder.
 * ⚠ SESSİZ KAPI OLMAZ: gönder kapalıysa NEDENİ satırda yazılır.
 */
export const YazmaSeridi: React.FC<{
  sohbet: Sohbet;
  girdiRef?: React.RefObject<TextInputTipi | null>;
}> = ({ sohbet, girdiRef }) => {
  const s = useStil();
  const t = useTema();
  const dm = sohbet.kanal === null || sohbet.kanal.startsWith('dm:');
  return (
    <View style={s.serit}>
      {!sohbet.bagli ? (
        // DÜRÜST BAĞLANTI HÂLİ: gönder tuşu NEDEN kapalı (iOS `chat.offline`).
        <Text testID="sosyal-cevrimdisi" style={s.durum}>{sosyalT('chat.offline')}</Text>
      ) : null}
      {sohbet.gonderimHatasi ? <Text testID="sosyal-hata" style={s.hata}>{sohbet.gonderimHatasi}</Text> : null}
      {sohbet.moderasyonSonucu ? <Text testID="sosyal-sonuc" style={s.sonuc}>{sohbet.moderasyonSonucu}</Text> : null}
      <View style={s.girdiKutu}>
        <TextInput
          ref={girdiRef}
          testID="sosyal-girdi"
          style={s.girdi}
          value={sohbet.taslak}
          onChangeText={sohbet.taslakDegisti}
          placeholder={sosyalT('chat.placeholder')}
          placeholderTextColor={t.renk.solukIkincil}
          multiline
          maxLength={AZAMI_UZUNLUK}
          selectionColor={t.renk.vurgu}
        />
        <Pressable
          testID="sosyal-gonder"
          accessibilityRole="button"
          accessibilityState={{ disabled: !sohbet.gonderebilir }}
          disabled={!sohbet.gonderebilir}
          hitSlop={8}
          onPress={() => {
            his('light');
            sohbet.gonder();
          }}
          style={s.gonder}
        >
          <Text style={[s.gonderYazi, { color: sohbet.gonderebilir ? SOSYAL_RENK.primary2 : t.renk.solukIkincil }]}>
            {sosyalT('chat.send')}
          </Text>
        </Pressable>
      </View>
      {dm && sohbet.kanal === null ? (
        // DM: anahtar sunucudan gelene kadar yazılmaz — ve NEDENİ söylenir.
        <Text testID="sosyal-baglaniyor" style={s.durum}>{sosyalT('dm.connecting')}</Text>
      ) : null}
    </View>
  );
};

/** Rapor / engelle sayfası — içeriğin GÖRÜLDÜĞÜ yerden iki dokunuş. */
export const ModerasyonSayfasi: React.FC<{
  mesaj: SohbetMesaji | null;
  kapat: () => void;
  raporla: (m: SohbetMesaji) => void;
  engelle: (m: SohbetMesaji) => void;
}> = ({ mesaj, kapat, raporla, engelle }) => {
  const s = useStil();
  const t = useTema();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={mesaj !== null} transparent animationType="slide" onRequestClose={kapat} statusBarTranslucent>
      <Pressable testID="sosyal-moderasyon-perde" style={s.perde} onPress={kapat}>
        {mesaj ? (
          <Pressable testID="sosyal-moderasyon-sayfasi" style={[s.sayfa, { paddingBottom: 16 + insets.bottom }]} onPress={() => {}}>
            <View style={s.tutamak} />
            <Text style={s.govde}>{mesaj.body}</Text>
            <Pressable
              testID="sosyal-raporla"
              accessibilityRole="button"
              style={s.sayfaTusu}
              onPress={() => {
                his('light');
                raporla(mesaj);
                kapat();
              }}
            >
              <Text style={[s.gonderYazi, { color: SOSYAL_RENK.primary2 }]}>{sosyalT('chat.action.report')}</Text>
            </Pressable>
            <Pressable
              testID="sosyal-engelle"
              accessibilityRole="button"
              style={s.sayfaTusu}
              onPress={() => {
                his('light');
                kapat();
                engelle(mesaj);
              }}
            >
              <Text style={[s.gonderYazi, { color: t.renk.brandRed }]}>{sosyalT('chat.action.block')}</Text>
            </Pressable>
            <Text style={s.sayfaNot}>{sosyalT('chat.moderation.note')}</Text>
          </Pressable>
        ) : null}
      </Pressable>
    </Modal>
  );
};

/**
 * Boş durum — dört-parça yasası (iOS `EmptyListView`): glif → başlık →
 * SEBEP → İLERLETEN tuş. Butonsuz boş durum bir çıkmazdır.
 */
export const BosDurum: React.FC<{ baslik: string; sebep: string; eylemAdi: string; eylem: () => void }> = ({
  baslik,
  sebep,
  eylemAdi,
  eylem,
}) => {
  const s = useStil();
  return (
    <View testID="sosyal-bos" style={s.bos}>
      <View style={s.bosBaslikSatiri}>
        <Text style={s.bosGlif}>ⓘ</Text>
        <Text style={s.bosBaslik}>{baslik}</Text>
      </View>
      <Text style={s.bosSebep}>{sebep}</Text>
      <Pressable
        testID="sosyal-bos-eylem"
        accessibilityRole="button"
        style={s.bosTus}
        onPress={() => {
          his('light');
          eylem();
        }}
      >
        <Text style={s.bosTusYazi}>{eylemAdi}</Text>
      </Pressable>
    </View>
  );
};
