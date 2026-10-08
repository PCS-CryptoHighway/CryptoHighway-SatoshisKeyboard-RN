/**
 * DM GELEN KUTUSU (A-14 · `SKYol.dmInbox`) — iOS `DmInboxView`.
 *
 * Bir SOHBET değil bir LİSTE: burada mesaj yazılmaz, okunmaz — yalnız KİMİN
 * yazdığı ve KAÇ okunmamış olduğu görünür. Moderasyon araçları sohbetin
 * içinde kalır (içeriğin GÖRÜLDÜĞÜ yer kuralı).
 *
 * Sayı UYDURULMAZ: rozet sunucunun saydığı okunmamış (canlı artış yalnız bir
 * ara; her açılışta sunucu gerçeği yazar). Çekim düşerse son bilinen liste
 * kalır ve OFFLINE söylenir — "henüz sohbet yok" denmez (`gelenKutusu.ts`).
 */
import React, { useCallback } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useFocusEffect, useNavigation, type NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { temaStili } from '../../tema';
import { his } from '../../kabuk/his';
import { skT } from '../../kabuk/dil';
import { yolYurut } from '../../kabuk/yol';
import { sosyalT } from './dil';
import { dmGorunenAd, type DmSohbeti } from './cekirdek';
import { useGelenKutusu } from './gelenKutusu';
import { useGelenKutusuCanli } from './useSohbet';
import { BosDurum, SosyalBaslik } from './parcalar';
import { SOSYAL_RENK } from './renk';
import { SOSYAL_ROTA, type DirektMesajParametreleri } from './rotaAdlari';

const useStil = temaStili(t => ({
  ekran: { flex: 1, backgroundColor: t.renk.zemin },
  liste: { gap: 8, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 },
  satir: { ...t.rol.kart, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  metinler: { flex: 1, gap: 2 },
  ad: { ...t.yazi.kartBasligi, color: t.renk.metin },
  son: { ...t.yazi.satirMetni, color: t.renk.solukIkincil },
  rozet: { ...t.rol.rozetKutu, minWidth: 22, paddingHorizontal: 6, borderRadius: 999, backgroundColor: SOSYAL_RENK.primary2 },
  rozetYazi: { ...t.yazi.rozet, color: t.renk.inkOnGold, fontVariant: ['tabular-nums'] },
  durum: { ...t.yazi.satirMetni, color: t.renk.soluk, paddingHorizontal: 16, paddingTop: 12 },
}));

const SohbetSatiri: React.FC<{ sohbet: DmSohbeti; ac: (t: DmSohbeti) => void }> = ({ sohbet, ac }) => {
  const s = useStil();
  return (
    <Pressable
      testID={`sosyal-sohbet-${sohbet.peerId}`}
      accessibilityRole="button"
      onPress={() => {
        his('light');
        ac(sohbet);
      }}
      style={s.satir}
    >
      <View style={s.metinler}>
        <Text style={s.ad} numberOfLines={1}>{`@${dmGorunenAd(sohbet)}`}</Text>
        <Text style={s.son} numberOfLines={1}>{sohbet.sonMesaj}</Text>
      </View>
      {sohbet.okunmamis > 0 ? (
        <View testID={`sosyal-rozet-${sohbet.peerId}`} style={s.rozet}>
          <Text style={s.rozetYazi}>{String(Math.min(sohbet.okunmamis, 99))}</Text>
        </View>
      ) : null}
    </Pressable>
  );
};

export const DmGelenKutusuEkrani: React.FC = () => {
  const s = useStil();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  const { sohbetler, yuklendi, okunamadi, yenile, canliMesaj, okundu } = useGelenKutusu();

  useGelenKutusuCanli(canliMesaj);
  useFocusEffect(
    useCallback(() => {
      yenile();
    }, [yenile]),
  );

  const ac = useCallback(
    (t: DmSohbeti) => {
      // Okundu imi ÖNCE yerel, sonra sunucu — rozet bir sonraki çekime kadar yalan söylemesin.
      okundu(t.peerId);
      const p: DirektMesajParametreleri = { peerId: t.peerId, peerUsername: dmGorunenAd(t) };
      navigation.navigate(SOSYAL_ROTA.direktMesaj, p);
    },
    [navigation, okundu],
  );

  return (
    <View testID="sk-sosyal-gelen-kutusu" style={[s.ekran, { paddingTop: insets.top }]}>
      <SosyalBaslik baslik={sosyalT('page.dm.inbox')} />
      {okunamadi ? (
        <Text testID="sosyal-gelen-kutusu-offline" style={s.durum}>
          {skT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED')}
        </Text>
      ) : null}
      {sohbetler.length > 0 ? (
        <FlatList
          testID="sosyal-sohbetler"
          data={sohbetler}
          keyExtractor={t => t.channel}
          renderItem={({ item }) => <SohbetSatiri sohbet={item} ac={ac} />}
          contentContainerStyle={s.liste}
          showsVerticalScrollIndicator={false}
        />
      ) : yuklendi && !okunamadi ? (
        <BosDurum
          baslik={sosyalT('dm.inbox.empty')}
          sebep={sosyalT('dm.inbox.empty.reason')}
          eylemAdi={sosyalT('dm.inbox.empty.cta')}
          // Mesajlaşacak kimsesi olmayanın ileri yolu: önce arkadaş (iOS `pushFriends`).
          eylem={() => yolYurut('friends', navigation)}
        />
      ) : null}
    </View>
  );
};
