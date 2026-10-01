/**
 * CLASH MAÇ TAHTASI — üç alan · altı tur (A-20; iOS `ClashMatchView`).
 *
 * 🔴 EKRAN HİÇBİR ŞEY HESAPLAMAZ: güç toplamı, kazanan, geçerli hamle —
 * hepsi sunucudan. Seçim yalnız yerel bir NİYET listesidir.
 *
 * 🔴 İKİ BOŞLUK BİLEREK BOŞ ÇİZİLİR:
 *   · Rakibin AÇILMAMIŞ turu — sunucu sorgudan düşürür; tahmin edilmez.
 *   · AÇILMAMIŞ alanın etkisi (`effect === null`) — "SEALED", `bos` ("OPEN")
 *     ile AYNI ÇİZİLMEZ.
 *
 * ⚠ iOS'TAN BİR FARK (iOS'un kendi yasası lehine): iOS alan satırında oynanan
 * kartın gücünü `vm.kart(key)?.power ?? 0` yazar — katalog inmemişse "0".
 * Aynı dosyanın kart rozeti bunu `ZeroLaw.reported` ile yasaklıyor ("yokluk
 * sıfır gibi görünemez", 2026-09-14). Android iki yerde de "—" yazar.
 */
import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { renkDizesi, temaStili, useTema } from '../../../tema';
import { his } from '../../../kabuk/his';
import { lonca } from '../dil';
import { SifirYasasi } from '../bicim';
import { LoncaEkrani, SAYI, Yazi, inter } from '../ortak';
import { IosDugme } from '../ortakDugme';
import { LoncaIkon } from '../ikon';
import { SABIT_RENK, alfa } from '../kimlik';
import type { ClashMaciParams } from '../rotaAdlari';
import type { ClashAlan, ClashGorunum, ClashKart, ClashOynanmis } from '../servis/tipler';
import { useClashMaci } from './useClash';

const useStil = temaStili(t => ({
  govde: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 40, gap: 12 },
  serit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: t.renk.girdi,
  },
  sag: { alignItems: 'flex-end', gap: 2 },
  sol: { gap: 2 },
  bosluk: { flex: 1 },
  alanKarti: { padding: 12, gap: 6, borderRadius: 8, borderWidth: 1, backgroundColor: t.renk.girdi },
  alanBaslik: { flexDirection: 'row', alignItems: 'center' },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satirEtiket: { width: 42 },
  hucre: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  blok: { gap: 8 },
  el: { flexDirection: 'row', gap: 8, paddingVertical: 2 },
  kart: { width: 96, padding: 8, gap: 2, borderRadius: 8, borderWidth: 1.5, backgroundColor: t.renk.kart },
  kartGuc: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  kartSecisiz: { borderColor: 'transparent' },
  alanlar: { gap: 8 },
  ikiDugme: { flexDirection: 'row', gap: 8 },
  cerceveDugme: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6, borderWidth: 1 },
  sonuc: { padding: 12, gap: 6, borderRadius: 8, backgroundColor: t.renk.girdi },
}));

type Props = { clashId?: string };

export const ClashMacEkrani: React.FC<Props> = props => {
  const route = useRoute();
  const clashId = props.clashId ?? (route.params as ClashMaciParams | undefined)?.clashId ?? '';
  const t = useTema();
  const s = useStil();
  const vm = useClashMaci(clashId);
  /** El'de seçili kart — alana dokunmak onu oraya koyar (iOS: ikinci jest yazılmadı). */
  const [elSecili, setElSecili] = useState<string | null>(null);
  const v = vm.gorunum;
  const vurgu = SABIT_RENK.primary2;
  const soluk = t.renk.solukIkincil;

  const alanaDokun = (alan: ClashAlan) => {
    if (!v || v.status !== 'ACTIVE' || v.youSubmitted || !elSecili) return;
    his('light');
    vm.secToggle(elSecili, alan.slot);
  };

  const satir = (etiket: string, oyunlar: ClashOynanmis[], vurgulu: boolean, testID: string) => {
    // TEK ÇİZİM YOLU: boş alan ayrı dal değil, aynı yolun tek elemanlı hâli.
    const bos = oyunlar.length === 0;
    const hucreler = bos
      ? [lonca('clash.match.emptyField')]
      : oyunlar.map(o => SifirYasasi.reported(vm.katalog[o.cardKey]?.power));
    return (
      <View testID={testID} style={s.satir}>
        <Yazi stil={[inter(9, 'semibold'), s.satirEtiket]} renk={soluk}>{etiket}</Yazi>
        {hucreler.map((m, i) => (
          <View key={i} style={[s.hucre, { backgroundColor: bos ? renkDizesi(t.tarif.kart.hex, t.tarif.kart.alfa * 0.5) : t.renk.kart }]}>
            <Yazi stil={[inter(11, 'semibold'), SAYI]} renk={bos ? soluk : vurgulu ? vurgu : t.renk.metin}>{m}</Yazi>
          </View>
        ))}
      </View>
    );
  };

  const kartRozeti = (key: string, k: ClashKart | undefined) => {
    const secili = elSecili === key;
    const yerlesti = vm.secilenler[key];
    return (
      <Pressable
        key={key}
        testID={`clash-kart-${key}`}
        accessibilityRole="button"
        accessibilityState={{ selected: secili }}
        onPress={() => {
          his('light');
          setElSecili(secili ? null : key);
        }}
        style={[s.kart, secili ? { borderColor: vurgu } : s.kartSecisiz]}
      >
        <Yazi stil={inter(10, 'semibold')} renk={t.renk.metin}>{lonca(key)}</Yazi>
        {/* SAYILAR SUNUCUDAN; katalog ıskalarsa "—" (bedava/güçsüz iddiası yok). */}
        <View style={s.kartGuc}>
          <LoncaIkon ad="bolt.fill" boy={9} renk={vurgu} />
          <Yazi stil={[inter(11, 'semibold'), SAYI]} renk={vurgu}>{SifirYasasi.reported(k?.cost)}</Yazi>
          <Yazi stil={[inter(11, 'semibold'), SAYI]} renk={vurgu}>{'· ' + SifirYasasi.reported(k?.power)}</Yazi>
        </View>
        {k?.yetenek ? (
          <Yazi stil={inter(8, 'medium')} renk={soluk}>{lonca(`clash.ability.${k.yetenek.tur}`)}</Yazi>
        ) : null}
        {yerlesti !== undefined ? (
          <Yazi testID={`clash-yerlesti-${key}`} stil={inter(8, 'semibold')} renk={vurgu}>
            {lonca('clash.hand.placedAt', yerlesti + 1)}
          </Yazi>
        ) : null}
      </Pressable>
    );
  };

  const elBlogu = (g: ClashGorunum) => (
    <View testID="clash-el" style={s.blok}>
      <Yazi stil={inter(10, 'semibold')} aralik={1} renk={soluk}>{lonca('clash.hand.title')}</Yazi>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.el}>
        {g.yourHand.map(key => kartRozeti(key, vm.katalog[key]))}
      </ScrollView>
      {g.youSubmitted ? (
        <Yazi testID="clash-rakip-bekleniyor" stil={inter(11, 'medium')} renk={soluk}>{lonca('clash.match.waitingRival')}</Yazi>
      ) : (
        <>
          <Yazi stil={inter(10, 'regular')} renk={soluk}>
            {lonca(elSecili === null ? 'clash.hand.pick' : 'clash.hand.place')}
          </Yazi>
          {/* BAŞLIK YÜKLENİRKEN DEĞİŞİR: kapalı düğme NEDEN kapalı olduğunu söyler. */}
          <IosDugme
            testID="clash-teslim"
            baslik={lonca(vm.yukleniyor ? 'clash.match.submitting' : 'clash.match.submit')}
            zemin={t.renk.girdi}
            murekkep={vurgu}
            kapali={vm.yukleniyor}
            onPress={() => {
              setElSecili(null);
              vm.teslimEt();
            }}
          />
          {/* BOŞ TESLİM MEŞRU: pas geçmek bir hamledir. */}
          <Yazi stil={inter(10, 'regular')} renk={soluk}>{lonca('clash.match.submitEmptyOk')}</Yazi>
        </>
      )}
      <View style={s.ikiDugme}>
        {g.canRaise ? (
          <Pressable
            testID="clash-yukselt"
            accessibilityRole="button"
            onPress={() => {
              his('light');
              vm.yukselt();
            }}
            style={({ pressed }) => [s.cerceveDugme, { borderColor: alfa(vurgu, 0.45), transform: [{ scale: pressed ? 0.97 : 1 }] }]}
          >
            <Yazi stil={inter(10, 'semibold')} aralik={1} renk={vurgu}>{lonca('clash.match.raise')}</Yazi>
          </Pressable>
        ) : null}
        <Pressable
          testID="clash-cekil"
          accessibilityRole="button"
          onPress={() => {
            his('light');
            vm.cekil();
          }}
          style={({ pressed }) => [
            s.cerceveDugme,
            { borderColor: alfa(SABIT_RENK.solukKoyu2, 0.35), transform: [{ scale: pressed ? 0.97 : 1 }] },
          ]}
        >
          <Yazi stil={inter(10, 'semibold')} aralik={1} renk={soluk}>{lonca('clash.match.retreat')}</Yazi>
        </Pressable>
      </View>
      {/* ÇEKİLMENİN BEDELİ YAZILI ve sayı `stake` DEĞİL, sunucunun `yourRetreatCost`u. */}
      <Yazi testID="clash-cekilme-bedeli" stil={inter(10, 'regular')} renk={soluk}>
        {lonca('clash.match.retreat.cost', g.yourRetreatCost)}
      </Yazi>
    </View>
  );

  return (
    <LoncaEkrani yol="clash" testID="lonca-clash-mac">
      <ScrollView contentContainerStyle={s.govde} showsVerticalScrollIndicator={false}>
        {v ? (
          <>
            <View testID="clash-serit" style={s.serit}>
              <View style={s.sol}>
                <Yazi stil={inter(9, 'semibold')} aralik={1} renk={soluk}>{lonca('clash.match.turn')}</Yazi>
                <Yazi stil={[inter(16, 'semibold'), SAYI]} renk={t.renk.metin}>{`${v.turn}/6`}</Yazi>
              </View>
              <View style={s.bosluk} />
              <View style={s.sag}>
                <Yazi stil={inter(9, 'semibold')} aralik={1} renk={soluk}>{lonca('clash.match.stake')}</Yazi>
                {/* BAHİS SIRALAMA PUANIDIR, PARA DEĞİL — `$` yazılmaz. */}
                <Yazi testID="clash-bahis" stil={[inter(16, 'semibold'), SAYI]} renk={vurgu}>{`${v.stake} RP`}</Yazi>
                <Yazi stil={[inter(9, 'regular'), SAYI]} renk={soluk}>{lonca('clash.match.yourRank', v.yourRankPoints)}</Yazi>
              </View>
            </View>

            <View style={s.alanlar}>
              {v.fields.map(f => (
                <Pressable
                  key={f.slot}
                  testID={`clash-alan-${f.slot}`}
                  accessibilityRole="button"
                  onPress={() => alanaDokun(f)}
                  style={[
                    s.alanKarti,
                    { borderColor: f.effect === null ? alfa(SABIT_RENK.solukKoyu2, 0.2) : alfa(vurgu, 0.35) },
                  ]}
                >
                  <View style={s.alanBaslik}>
                    <Yazi stil={inter(13, 'semibold')} renk={t.renk.metin}>{f.pair}</Yazi>
                    <View style={s.bosluk} />
                    {f.effect !== null ? (
                      <Yazi testID={`clash-etki-${f.slot}`} stil={inter(10, 'semibold')} aralik={1} renk={vurgu}>
                        {lonca(`clash.effect.${f.effect}`)}
                      </Yazi>
                    ) : (
                      <Yazi testID={`clash-etki-${f.slot}`} stil={inter(10, 'medium')} renk={soluk}>
                        {lonca('clash.effect.hidden')}
                      </Yazi>
                    )}
                  </View>
                  {f.effect !== null ? (
                    <Yazi stil={inter(10, 'regular')} renk={soluk}>{lonca(`clash.effect.${f.effect}.desc`)}</Yazi>
                  ) : null}
                  {satir(lonca('clash.match.you'), v.yourPlays.filter(o => o.slot === f.slot), true, `clash-sen-${f.slot}`)}
                  {satir(lonca('clash.match.rival'), v.opponentPlays.filter(o => o.slot === f.slot), false, `clash-rakip-${f.slot}`)}
                </Pressable>
              ))}
            </View>

            {v.status === 'COMPLETED' ? (
              <View testID="clash-sonuc" style={s.sonuc}>
                <Yazi stil={inter(10, 'semibold')} aralik={1} renk={soluk}>{lonca('clash.result.title')}</Yazi>
                {/* KAZANAN SUNUCUDAN; ekran `winnerId`i kendi hesabıyla doğrulamaz. */}
                <Yazi stil={inter(14, 'semibold')} renk={t.renk.metin}>
                  {lonca(v.winnerId === null ? 'clash.result.draw' : 'clash.result.decided')}
                </Yazi>
                {v.stakeAwarded !== null ? (
                  <Yazi stil={[inter(13, 'semibold'), SAYI]} renk={vurgu}>{`${v.stakeAwarded} RP`}</Yazi>
                ) : null}
              </View>
            ) : (
              elBlogu(v)
            )}
          </>
        ) : (
          <Yazi testID="clash-yukleniyor" stil={inter(12, 'medium')} renk={soluk}>{lonca('clash.match.loading')}</Yazi>
        )}
        {vm.hata ? (
          <Yazi testID="clash-hata" stil={inter(11, 'medium')} renk={SABIT_RENK.hata}>{vm.hata}</Yazi>
        ) : null}
      </ScrollView>
    </LoncaEkrani>
  );
};
