/**
 * DAILY RETURN kartı — iOS 4189979e `DailyReturnActivityCard` aynası (Blok 100, dilim a).
 *
 * Kendi kapısı: sunucu `available:false` ya da henüz okunmadı → SIFIR İZ (`null`;
 * dark-launch). Sayaç yok (Activity kaydırma bütçesi); sıfırlama saati statik.
 * Dokunuş → sahne isteği (iOS `requestPresentation(source: "activity_card")`); sahne
 * her hesaba açılır, KARAR 53 (d) "Topla" yerine bağlama yolunu sahnenin CTA'sı çizer.
 *
 * İkinci satır (iOS sırası): bağlama gerekli → ödül duvarının tek metni
 * (`sk.terminal.hata.hesapBagla`) · toplanabilir takvim → "Gün N seni bekliyor" ·
 * değilse "Bugünlük mühürlü — kapı HH:MM'de". Sağ: duvar ikonu · READY · mühür +
 * YARIN önizlemesi (döngü sonunda başa sarar). Metin üretici tablosundan (`dT`).
 */
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { SkYazi } from '../../../../sk/kabuk/SkYazi';
import { his } from '../../../../sk/kabuk/his';
import { skDil } from '../../../../sk/kabuk/dil';
import { tT } from '../../../../sk/terminal/dil';
import { SezonIkon, saydam } from '../../../../sk/ekranlar/sezon/parcalar';
import { HoloCerceve, SeriRozeti, inter, mono } from '../../../../sk/ekranlar/ilerleme/ortak';
import { EsyaIkonu } from '../../../../sk/ekranlar/salon/bilesenler/EsyaIkonu';
import { dT, dTf } from '../../../../sk/ekranlar/gunlukDonus/dil';
import { tamSayiMetni, seciliParaDili } from '../../../../sk/sayi/sayi';
import { horizontalScale, moderateScale, verticalScale } from '../../../../utils/metrics';
import { useGunlukDonus } from '../../../../store/gunlukDonusStore';
import { donusBaglamaGerekli, donusToplanabilir } from '../../../../services/gunlukDonus/gunlukDonus.service';

/**
 * Z-15 — sunucunun sıfırlama ISO'su OYUNCUNUN yerel saatine. Çözülemezse dürüst geri
 * düşüş "00:00 UTC" (uydurma saat basılmaz; iOS `localReopenTime`).
 */
export const yerelAcilis = (iso: string | undefined): string => {
  const d = iso ? new Date(iso) : undefined;
  if (!d || Number.isNaN(d.getTime())) return '00:00 UTC';
  return d.toLocaleTimeString(skDil() === 'tr' ? 'tr-TR' : 'en-US', { hour: 'numeric', minute: '2-digit' });
};

const GunlukDonusKarti: React.FC = () => {
  const r = useRenk();
  const home = useGunlukDonus(d => d.home);
  const fetchIfStale = useGunlukDonus(d => d.fetchIfStale);
  const sunumIste = useGunlukDonus(d => d.sunumIste);
  // İŞLEV #8 — kartın kendi okuma nabzı (iOS `.onAppear { vm.fetchIfStale() }`, iki dalda da).
  useEffect(() => {
    fetchIfStale();
  }, [fetchIfStale]);

  const bugun = home?.available === true ? home.today : undefined;
  if (!home || !bugun) return null;

  const altin = r('altinMetin', K.lfaGold);
  const amber = r('amber', K.lfaAmber);
  const soluk = r('solukIkincil', K.white40);
  const seri = home.streak?.current ?? 0;
  // Dalga 6 — yarının girdisi: cycleDay+1, döngü sonunda başa sarar; track yoksa önizleme yok.
  const track = home.track ?? [];
  const yarin = track.length > 0 ? track.find(t => t.day === (bugun.cycleDay % track.length) + 1) : undefined;

  return (
    <View style={s.dis}>
      <HoloCerceve vurgu={amber}>
        <Pressable
          testID="gunluk-donus-karti"
          accessibilityRole="button"
          onPress={() => {
            his('light');
            sunumIste('activity_card');
          }}
          style={({ pressed }) => [
            s.kart,
            {
              backgroundColor: r('derinlik', K.black, 0.45),
              borderColor: saydam(altin, donusToplanabilir(bugun) ? 0.4 : 0.15),
              transform: [{ scale: pressed ? 0.95 : 1 }],
            },
          ]}
        >
          {/* W8 — seri 0'da kazanılmamış rozet basılmaz; yer tutucu hizayı korur. */}
          {seri > 0 ? <SeriRozeti seri={seri} boy={34} /> : <View style={s.yerTutucu} />}

          <View style={s.orta}>
            <Text style={[mono(12, '900'), s.aralik1, { color: altin }]}>{dT('activity.dailyReturn.title')}</Text>
            <Text style={[inter(11, 'medium'), { color: soluk }]}>
              {donusBaglamaGerekli(bugun)
                ? tT('sk.terminal.hata.hesapBagla')
                : bugun.claimable
                  ? dTf('activity.dailyReturn.ready', bugun.cycleDay)
                  : dTf('activity.dailyReturn.sealed', yerelAcilis(bugun.nextClaimAt))}
            </Text>
            {!bugun.claimable ? (
              <SkYazi rol="mantra" renk={saydam(altin, 0.7)}>
                {dTf('activity.dailyReturn.dayYours', bugun.cycleDay)}
              </SkYazi>
            ) : null}
          </View>

          {donusBaglamaGerekli(bugun) ? (
            <SezonIkon ad="person.crop.circle.badge.exclamationmark" boy={17} renk={amber} />
          ) : donusToplanabilir(bugun) ? (
            <View style={[s.hazir, { backgroundColor: r('kimlik', K.lfaGold) }]}>
              <SkYazi rol="bolum" renk={r('vurguUstu', K.black)} tekSatir>
                {dT('etiket.ready')}
              </SkYazi>
            </View>
          ) : (
            <View style={s.muhur}>
              <SezonIkon ad="checkmark.seal.fill" boy={16} renk={r('vurgu', K.cyan, 0.8)} />
              {yarin ? (
                <View style={s.yarin}>
                  <Text style={[mono(7, '900'), s.aralik1, { color: soluk }]}>{dT('etiket.tomorrow')}</Text>
                  {yarin.items.length > 0 ? (
                    <View style={s.o45}>
                      <EsyaIkonu imageUrl={null} boy={13} />
                    </View>
                  ) : yarin.gold > 0 ? (
                    <Text style={[mono(8, '700'), { color: saydam(altin, 0.5) }]}>{`+${tamSayiMetni(yarin.gold, seciliParaDili())}g`}</Text>
                  ) : null}
                </View>
              ) : null}
            </View>
          )}
        </Pressable>
      </HoloCerceve>
    </View>
  );
};

const s = StyleSheet.create({
  dis: { paddingHorizontal: horizontalScale(16), paddingTop: verticalScale(20) },
  kart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(12),
    borderWidth: 1,
  },
  yerTutucu: { width: 34, height: 34 },
  orta: { flex: 1, gap: 2 },
  aralik1: { letterSpacing: 1 },
  hazir: { paddingHorizontal: horizontalScale(8), paddingVertical: verticalScale(4), borderRadius: 999 },
  muhur: { alignItems: 'center', gap: 2 },
  yarin: { flexDirection: 'row', alignItems: 'center', gap: horizontalScale(2) },
  o45: { opacity: 0.45 },
});

export default GunlukDonusKarti;
