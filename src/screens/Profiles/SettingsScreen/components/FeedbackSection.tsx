/**
 * Ayarlar › Feedback (Blok 79) — iOS `Settings.swift` "Audio + Haptic"
 * bölümünün aynası: "Sound Effects" · "Haptic Feedback".
 *
 * Değer ve kalıcılık A-5 `ayar.ts`te (`sfxEnabled` / `hapticEnabled`, CİHAZ
 * kapsamı, yazılmamışsa AÇIK — iOS `@AppStorage`). Bütün ses ve haptik
 * `fx` adaptöründen geçer ve ateşleme anında bu iki değeri okur.
 *
 * Canlı teyit iOS birebir: ses açılınca `playEnhanced(.success, haptic: .light)`,
 * haptik açılınca `haptic(.successPop)`; kapatmak sessizdir. Değer önce
 * yazılır, teyit sonra çalar (yeni ayarla).
 *
 * iOS'un üçüncü satırı "Ambience" burada YOK: RN'de ambiyans çalan katman
 * yok, düğme hiçbir şeyi değiştirmezdi (sahte ayar). DURUM › açık işler.
 */
import React, { useEffect } from 'react';
import { Switch } from 'react-native';
import { useTranslation } from 'react-i18next';
import SettingsSectionTitle from '../SettingsSectionTitle';
import SectionCard from './SectionCard';
import Spacer from '../../../../components/Spacer';
import { useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { SkIkon } from '../../../../sk/kabuk/SkIkon';
import { useGeriBildirimAyari } from '../../../../sk/fx/ayar';
import { fx } from '../../../../sk/fx/fx';
import { moderateScale, verticalScale } from '../../../../utils/metrics';

const FeedbackSection: React.FC = () => {
  const r = useRenk();
  const { t } = useTranslation(undefined, { keyPrefix: 'settingsScreen' });
  const ses = useGeriBildirimAyari(s => s.ses);
  const his = useGeriBildirimAyari(s => s.his);
  const yuklendi = useGeriBildirimAyari(s => s.yuklendi);
  const ayarla = useGeriBildirimAyari(s => s.ayarla);

  useEffect(() => {
    if (!yuklendi) useGeriBildirimAyari.getState().yukle().catch(() => undefined);
  }, [yuklendi]);

  const acik = r('vurgu', K.cyan);
  const kapali = r('metin', K.white40, 0.4);
  const ikon = (ad: string, on: boolean) => <SkIkon ad={ad} boy={moderateScale(16)} renk={on ? acik : kapali} />;
  const iz = { true: acik, false: r('cizgi', K.white5) };
  const tutamac = r('metin', K.white);

  return (
    <>
      <SettingsSectionTitle title={t('feedback.title')} />
      <Spacer height={verticalScale(12)} />
      <SectionCard
        rows={[
          {
            title: t('feedback.soundEffects'),
            hideArrow: true,
            leftElement: ikon(ses ? 'speaker.wave.2.fill' : 'speaker.slash.fill', ses),
            rightElement: (
              <Switch
                testID="settings-feedback-sfx"
                accessibilityLabel={t('feedback.soundEffects')}
                value={ses}
                onValueChange={v => {
                  ayarla('ses', v);
                  if (v) fx.sistem('success', 'light');
                }}
                trackColor={iz}
                thumbColor={tutamac}
              />
            ),
          },
          {
            title: t('feedback.haptics'),
            hideArrow: true,
            leftElement: ikon(his ? 'iphone.radiowaves.left.and.right' : 'iphone.slash', his),
            rightElement: (
              <Switch
                testID="settings-feedback-haptic"
                accessibilityLabel={t('feedback.haptics')}
                value={his}
                onValueChange={v => {
                  ayarla('his', v);
                  if (v) fx.his('success');
                }}
                trackColor={iz}
                thumbColor={tutamac}
              />
            ),
          },
        ]}
      />
    </>
  );
};

export default FeedbackSection;
