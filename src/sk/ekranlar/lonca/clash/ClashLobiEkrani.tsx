/**
 * CLASH LOBİSİ — kuyruk · açık maçlar · sıralama (A-20; iOS `ClashLobbyView`).
 *
 * 🔴 BU EKRAN BİR VAAT TAŞIMAZ (iOS ile aynı): bekleme süresi TAHMİN EDİLMEZ.
 * Söylenen tek şey ÖLÇÜLEN: kaç saniyedir beklendiği ve eşleşme penceresi —
 * ikisi de sunucudan; biri yoksa YAZILMAZ ("0s · ±0" yalanı yok, 2026-09-14).
 *
 * SIRALAMA bölümünde `.isEmpty` dalı yok: sebep koşulsuz söylenir, boş liste
 * hiçbir şey çizmez (iOS'un üç yazımda vardığı çözüm; ikinci "KUYRUĞA GİR" yok).
 *
 * ⚠ AÇIK MAÇLAR (iOS'tan farklı, sunucuya uygun): iOS `GET /clashes`i maç
 * görünümü sanıp çözemiyor ve bloğu hiç göstermiyor (`servis/tipler.ts`).
 * Burada liste sunucunun gerçek şeklinden çizilir; "YOUR MOVE" yalnız o maçın
 * görünümü okunduysa ve `youSubmitted == false` ise yazılır.
 */
import React, { useCallback } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { StackActions, useNavigation } from '@react-navigation/native';
import { temaStili, useTema } from '../../../tema';
import { his } from '../../../kabuk/his';
import { lonca } from '../dil';
import { LoncaEkrani, SAYI, Yazi, inter } from '../ortak';
import { IosDugme } from '../ortakDugme';
import { SABIT_RENK } from '../kimlik';
import { LONCA_ROTA } from '../rotaAdlari';
import { useClashLobisi } from './useClash';

/** Kuyruk satırı: yalnız ÖLÇÜLEN parçalar; hiçbiri yoksa `null` (satır çizilmez). */
export const olculenKuyrukSatiri = (q: { waitedSeconds?: number; windowPoints?: number } | undefined): string | null => {
  const p = [
    typeof q?.waitedSeconds === 'number' ? `${q.waitedSeconds}s` : null,
    typeof q?.windowPoints === 'number' ? `±${q.windowPoints}` : null,
  ].filter((x): x is string => x !== null);
  return p.length ? p.join(' · ') : null;
};

const useStil = temaStili(t => ({
  govde: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 40, gap: 16 },
  kuyrukKarti: { padding: 12, gap: 8, borderRadius: 12, backgroundColor: t.renk.girdi },
  blok: { gap: 8 },
  macSatiri: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: t.renk.kart,
    borderWidth: 1,
    borderColor: t.renk.vurguCerceve,
  },
  siraSatiri: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  siraNo: { width: 22 },
  bosluk: { flex: 1 },
  baslik: { gap: 4 },
}));

export const ClashLobiEkrani: React.FC = () => {
  const t = useTema();
  const s = useStil();
  const navigation = useNavigation();
  const maca = useCallback(
    (clashId: string) => navigation.dispatch(StackActions.push(LONCA_ROTA.clashMaci, { clashId })),
    [navigation],
  );
  // Eşleşme dürtüsü gelince maça GEÇ — kuyruğa girmek zaten "beni maça sok" demektir.
  const eslesti = useCallback(
    (clashId: string) => {
      his('success'); // iOS ClashLobbyView: playEnhanced(.win, haptic: .successPop)
      maca(clashId);
    },
    [maca],
  );
  const vm = useClashLobisi(eslesti);
  const vurgu = SABIT_RENK.primary2;
  const soluk = t.renk.solukIkincil;
  const olculen = olculenKuyrukSatiri(vm.kuyruk);

  return (
    <LoncaEkrani yol="clash" testID="lonca-clash-lobi">
      <ScrollView contentContainerStyle={s.govde} showsVerticalScrollIndicator={false}>
        <View style={s.baslik}>
          <Yazi stil={inter(11, 'semibold')} aralik={1} renk={soluk}>{lonca('clash.lobby.title')}</Yazi>
          <Yazi stil={inter(14, 'medium')} renk={t.renk.metin}>{lonca('clash.lobby.subtitle')}</Yazi>
        </View>

        <View testID="clash-kuyruk-karti" style={s.kuyrukKarti}>
          {vm.kuyruk?.inQueue ? (
            <>
              <Yazi stil={inter(12, 'semibold')} renk={vurgu}>{lonca('clash.queue.searching')}</Yazi>
              {olculen ? (
                <Yazi testID="clash-kuyruk-olculen" stil={[inter(11, 'regular'), SAYI]} renk={soluk}>{olculen}</Yazi>
              ) : null}
              <Yazi stil={inter(10, 'regular')} renk={soluk}>{lonca('clash.queue.window.reason')}</Yazi>
              <IosDugme
                testID="clash-kuyruktan-cik"
                baslik={lonca('clash.queue.leave')}
                zemin={t.renk.girdi}
                murekkep={soluk}
                onPress={vm.kuyruktanCik}
              />
            </>
          ) : (
            <>
              <Yazi stil={inter(12, 'medium')} renk={soluk}>{lonca('clash.queue.idle')}</Yazi>
              <IosDugme
                testID="clash-kuyruga-gir"
                baslik={lonca(vm.yukleniyor ? 'clash.queue.joining' : 'clash.queue.join')}
                zemin={t.renk.girdi}
                murekkep={vurgu}
                kapali={vm.yukleniyor}
                onPress={vm.kuyrugaGir}
              />
            </>
          )}
        </View>

        {vm.aktifler.length > 0 ? (
          <View testID="clash-aktif-maclar" style={s.blok}>
            <Yazi stil={inter(10, 'semibold')} aralik={1} renk={soluk}>{lonca('clash.active.title')}</Yazi>
            {vm.aktifler.map(m => {
              const g = vm.gorunum(m.id);
              return (
                <Pressable
                  key={m.id}
                  testID={`clash-mac-${m.id}`}
                  accessibilityRole="button"
                  onPress={() => {
                    his('light');
                    maca(m.id);
                  }}
                  style={({ pressed }) => [s.macSatiri, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}
                >
                  <Yazi stil={inter(11, 'medium')} renk={soluk}>{lonca('clash.active.turn')}</Yazi>
                  <Yazi stil={[inter(12, 'semibold'), SAYI]} renk={t.renk.metin}>{`${m.turn}/6`}</Yazi>
                  <View style={s.bosluk} />
                  {/* "SIRA SENDE" — sunucunun `youSubmitted`ı; istemci HESAPLAMAZ, okur. */}
                  {g && !g.youSubmitted ? (
                    <Yazi testID={`clash-sira-sende-${m.id}`} stil={inter(10, 'semibold')} renk={vurgu}>
                      {lonca('clash.active.yourTurn')}
                    </Yazi>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}

        <View testID="clash-siralama" style={s.blok}>
          <Yazi stil={inter(10, 'semibold')} aralik={1} renk={soluk}>{lonca('clash.ladder.title')}</Yazi>
          {/* SIRALAMA SATIN ALINAMAZ — ve boşluğun sebebi aynı cümlede, koşulsuz. */}
          <Yazi stil={inter(10, 'regular')} renk={soluk}>{lonca('clash.ladder.reason')}</Yazi>
          {vm.siralama.slice(0, 20).map((r, i) => (
            <View key={r.userId} testID={`clash-sira-${i + 1}`} style={s.siraSatiri}>
              <Yazi stil={[inter(11, 'semibold'), SAYI, s.siraNo]} renk={soluk}>{String(i + 1)}</Yazi>
              <Yazi stil={inter(12, 'medium')} renk={t.renk.metin}>{r.userId.slice(0, 8)}</Yazi>
              <View style={s.bosluk} />
              <Yazi stil={[inter(12, 'semibold'), SAYI]} renk={vurgu}>{String(r.points)}</Yazi>
            </View>
          ))}
        </View>

        {vm.hata ? (
          <Yazi testID="clash-hata" stil={inter(11, 'medium')} renk={SABIT_RENK.hata}>{vm.hata}</Yazi>
        ) : null}
      </ScrollView>
    </LoncaEkrani>
  );
};
