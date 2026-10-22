/**
 * LaserYieldCard — LFA Laser'ın Server katmanı: pasif hasat (RN Blok 340 · KARAR 112; iOS `LFALaserView`
 * oran satırı + hasat kartı + sonuç bloğu aynası).
 *
 * Tek ekran, iki katman: bu kart Server'ın pasif hasadıdır (sanal $ cüzdana yazılır); altındaki lazer
 * oyunu cihazda yaşar ve para yazmaz (KARAR 73). Sayıların hepsi Server DTO'sundan (`hook/tycoon`):
 * birikim, oran, tavan; istemci sabit yazmaz. Önizleme okunamazsa OFFLINE (sayı yok, düğme kapalı).
 * `canClaim:false` → birikim görünür, "Topla" yerine KARAR 53 ödül duvarı + KARAR 36 bağlama sayfası.
 * Kutlama yalnız `claimed:true` ve Server tutarıyla (kanca). Tavan dolu satırı olgu dilidir, aciliyet yok.
 */
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { horizontalScale, moderateScale, verticalScale } from '../../utils/metrics';
import { ekranStili } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { tT } from '../../sk/terminal/dil';
import { p1xMetni, seciliParaDili, type ParaDili } from '../../sk/para/sanalDolar';
import { sayiMetni } from '../../sk/sayi/sayi';
import { SkOdulDuvari } from '../../sk/hesap/SkOdulDuvari';
import { SkHesapBaglaSheet } from '../../sk/hesap/SkHesapBaglaSheet';
import { useTycoonHasat, useTycoonOnizleme } from '../../hook/tycoon/tycoon.hook';
import { hesapBaglamaGerekli, type TycoonHasat } from '../../services/tycoon/tycoon.service';

/** iOS `SureBirimi.saat` rolü: EN "3.0h" · TR "3,0 sa" — kalıp dil tablosunda. */
const saatMetni = (t: (k: string, o?: Record<string, unknown>) => string, saat: number, dil: ParaDili, hane: number) =>
  t('lfa.laser.yield.hours', { n: sayiMetni(saat, dil, { min: hane, max: hane }) });

const LaserYieldCard: React.FC = () => {
  const { t } = useTranslation();
  const s = useStiller();
  const dil = seciliParaDili();
  const onizleme = useTycoonOnizleme();
  const hasat = useTycoonHasat();
  const [sonuc, setSonuc] = useState<TycoonHasat | null>(null);
  const [baglaAcik, setBaglaAcik] = useState(false);
  const [hataSatiri, setHataSatiri] = useState<string | null>(null);

  const veri = onizleme.data?.tur === 'tamam' ? onizleme.data.veri : undefined;
  // Okunamadı ≠ boş: hata dalı (ya da sorgu hiç dönemediyse) OFFLINE; sayı uydurulmaz.
  const cevrimdisi = !veri && !onizleme.isLoading;
  const bekleyenVar = !!veri && veri.pendingAmount !== '0';

  const topla = () => {
    setHataSatiri(null);
    hasat.mutate(undefined, {
      onSuccess: r => {
        if (r.tur === 'tamam') {
          setSonuc(r.veri);
          return;
        }
        if (hesapBaglamaGerekli(r.hata)) {
          setBaglaAcik(true);
          return;
        }
        setHataSatiri(tT('sk.terminal.hata.ag'));
      },
    });
  };

  const durumSatiri = (): string | null => {
    if (!veri) return null;
    if (sonuc && !sonuc.claimed) return t('lfa.laser.yield.statusNone');
    if (veri.capped) return t('lfa.laser.yield.capped', { hours: sayiMetni(veri.maxHours, dil, { max: 1 }) });
    return bekleyenVar ? t('lfa.laser.yield.statusReady') : t('lfa.laser.yield.statusNone');
  };
  const durum = durumSatiri();

  return (
    <View testID="laser-yield-card" style={s.kart}>
      <View style={s.ustSatir}>
        <Text style={s.baslik}>{t('lfa.laser.yield.title')}</Text>
        {cevrimdisi ? (
          <View style={s.rozet}>
            <Text style={s.rozetMetni}>{tT('sk.rozet.cevrimdisi')}</Text>
          </View>
        ) : null}
      </View>

      {onizleme.isLoading ? <ActivityIndicator style={s.yukleniyor} color={s.vurgu.color} /> : null}

      {veri ? (
        <>
          <Text style={s.tutar}>{p1xMetni(veri.pendingAmount, dil)}</Text>
          <Text style={s.oran}>
            {t('lfa.laser.yield.rate', { rate: p1xMetni(veri.ratePerHour, dil) })}
            {` · ${saatMetni(t, veri.maxHours, dil, 0)}`}
          </Text>
        </>
      ) : null}

      {sonuc?.claimed ? (
        <View style={s.sonuc}>
          <View style={s.sonucSutun}>
            <Text style={s.etiket}>{t('lfa.laser.yield.offlineHours')}</Text>
            <Text style={s.sonucDeger}>{saatMetni(t, sonuc.offlineHours, dil, 1)}</Text>
          </View>
          <View style={s.ayrac} />
          <View style={s.sonucSutun}>
            <Text style={s.etiket}>{t('lfa.laser.yield.earned')}</Text>
            <Text style={[s.sonucDeger, s.vurgu]}>{`+${p1xMetni(sonuc.amount, dil)}`}</Text>
          </View>
        </View>
      ) : durum ? (
        <Text style={s.durum}>{durum}</Text>
      ) : null}

      {veri && !veri.canClaim ? (
        <SkOdulDuvari kaynak="lfa_laser" ac={() => setBaglaAcik(true)} />
      ) : (
        <Pressable
          testID="laser-yield-claim"
          accessibilityRole="button"
          disabled={cevrimdisi || !bekleyenVar || hasat.isPending}
          onPress={topla}
          style={({ pressed }) => [
            s.dugme,
            (cevrimdisi || !bekleyenVar) && s.dugmeKapali,
            { transform: [{ scale: pressed ? 0.97 : 1 }] },
          ]}
        >
          {hasat.isPending ? (
            <ActivityIndicator color={s.dugmeMetni.color} />
          ) : (
            <Text style={s.dugmeMetni}>{t('lfa.laser.yield.claim')}</Text>
          )}
        </Pressable>
      )}

      {hataSatiri ? <Text style={s.hata}>{hataSatiri}</Text> : null}

      <SkHesapBaglaSheet
        acik={baglaAcik}
        kapat={() => setBaglaAcik(false)}
        baglandi={() => {
          setBaglaAcik(false);
          onizleme.refetch().catch(() => undefined);
        }}
      />
    </View>
  );
};

export default LaserYieldCard;

const useStiller = ekranStili(r => ({
  kart: {
    backgroundColor: r('kart', K.h0A1628),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: r('cizgi', K.a00FFFF_10),
    padding: moderateScale(14),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(8),
    gap: verticalScale(8),
  },
  ustSatir: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  baslik: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
    letterSpacing: 2,
    color: r('soluk', K.aFFFFFF_60),
  },
  rozet: {
    borderWidth: 1,
    borderColor: r('zarar', K.error),
    borderRadius: moderateScale(6),
    paddingHorizontal: horizontalScale(6),
    paddingVertical: verticalScale(2),
  },
  rozetMetni: { fontFamily: 'Inter-Bold', fontSize: moderateScale(9), letterSpacing: 1, color: r('zarar', K.error) },
  yukleniyor: { alignSelf: 'flex-start' },
  tutar: { fontFamily: 'Inter-Bold', fontSize: moderateScale(24), color: r('metin', K.white) },
  oran: { fontFamily: 'Inter-Medium', fontSize: moderateScale(11), color: r('kimlik', K.h00FFFF) },
  durum: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    lineHeight: moderateScale(18),
    color: r('soluk', K.aFFFFFF_60),
  },
  sonuc: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  sonucSutun: { alignItems: 'center', gap: verticalScale(4) },
  ayrac: { width: 1, alignSelf: 'stretch', backgroundColor: r('cizgi', K.a00FFFF_10) },
  etiket: { fontFamily: 'Inter-Bold', fontSize: moderateScale(10), letterSpacing: 1.5, color: r('soluk', K.aFFFFFF_60) },
  sonucDeger: { fontFamily: 'Inter-Bold', fontSize: moderateScale(20), color: r('metin', K.white) },
  vurgu: { color: r('kimlik', K.h00FFFF) },
  dugme: {
    backgroundColor: r('kimlik', K.h00FFFF),
    borderRadius: moderateScale(12),
    paddingVertical: verticalScale(14),
    alignItems: 'center',
  },
  dugmeKapali: { opacity: 0.4 },
  dugmeMetni: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    letterSpacing: 2,
    color: r('vurguUstu', K.h0A1628),
  },
  hata: { fontFamily: 'Inter-Medium', fontSize: moderateScale(11), color: r('zarar', K.error) },
}));
