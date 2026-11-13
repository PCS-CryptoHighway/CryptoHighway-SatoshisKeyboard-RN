/**
 * Açık kaynak lisansları (X151) — yasal alanda Kullanım Koşulları ve Gizlilik'in yanında.
 *
 * Başlık ve tek giriş cümlesi uygulamanın dilinde (Onay 278); lisans metinlerinin kendisi
 * İngilizce kalır (hukuki metin, çevrilmez). Liste elle tutulmaz: `tools/lisans/uret.mjs`
 * release paketinden + autolink'ten + Gradle'dan üretir, `acik_kaynak` nöbeti bayatlığı yakalar.
 * Sayfa tek yerel varlıktır (grafikteki `file:///android_asset` yolu); renkleri tema verir.
 * Dış bağlantı (lisans URL'si) WebView'de değil, sistem tarayıcısında açılır.
 * Köken etiketleri (X197, Onay 279) sayfa tek dilli kalırken yüklemede uygulamanın diline döner
 * (`etiketBetigi`); HTML, üreteç ve `--dogrula` izi değişmez.
 */
import React, { useMemo } from 'react';
import { Linking, StatusBar, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import BackHeader from '../../components/BackHeader';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { horizontalScale, moderateScale, verticalScale } from '../../utils/metrics';
import { RootStackParamList } from '../../navigations/types';

export const LISANS_KLASORU = 'file:///android_asset/lisanslar/';
export const LISANS_SAYFASI = `${LISANS_KLASORU}lisanslar.html`;

type Props = NativeStackScreenProps<RootStackParamList, 'OpenSourceLicenses'>;

/** Sayfa yüklenmeden önce tema renklerini CSS değişkenlerine yazar. */
export const renkBetigi = (renkler: Record<string, string>): string =>
  `(function(){var s=document.documentElement.style;${Object.entries(renkler)
    .map(([k, v]) => `s.setProperty('--${k}',${JSON.stringify(v)});`)
    .join('')}})();true;`;

/**
 * Köken etiketleri (X197, Onay 279). Üreteç etiketi kaynak baytıyla yazar (`bundled` · `notice`;
 * `uret.mjs › TUR_ETIKETI`), CSS büyütür. Uygulamanın dilinde karşılığı kaynaktan farklı olan etiket
 * yüklemede değişir ve `lang` alır — büyük harf o dilin kuralıyla (TR'de «BİLDİRİM», «BILDIRIM» değil;
 * KARAR 110 e). Karşılık kaynağa eşitse (EN) DOM'a dokunulmaz → EN sayfa bayt bayt aynı. Sözlükte
 * olmayan etiket (teknik ad npm · Maven; ya da yeni bir köken türü) AYNEN kalır; yeni tür
 * `lisans_etiket_x197` nöbetinde 🔴 verir. Çevrilen etiket bölünmez (`white-space:nowrap`): çok sözcüklü
 * TR söz («TELİF BİLDİRİMİ») satır sonunda ikiye ayrılmaz, sığmazsa bütün olarak alt satıra iner
 * (ölçüm: 411 px'te 108 satırın 2'sinde «TELİF | BİLDİRİMİ» bölünüyordu).
 */
export const KOKEN_ETIKETLERI = ['bundled', 'notice'] as const;

export const etiketBetigi = (dil: string, sozluk: Record<string, string>): string =>
  `(function(){var d=${JSON.stringify(dil)},m=${JSON.stringify(sozluk)};` +
  "function f(){var e=document.querySelectorAll('.t');for(var i=0;i<e.length;i++){var k=e[i].textContent;" +
  'if(Object.prototype.hasOwnProperty.call(m,k)&&m[k]!==k){e[i].textContent=m[k];e[i].setAttribute(\'lang\',d);e[i].style.whiteSpace=\'nowrap\';}}}' +
  "if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',f);else f();})();true;";

/** Yerel sayfa ve içindeki çapa bağlantıları WebView'de kalır; http(s) sistem tarayıcısına gider. */
export const istekKarari = (url: string, ac: (u: string) => void): boolean => {
  if (url.startsWith(LISANS_KLASORU)) return true;
  if (/^https?:\/\//i.test(url)) ac(url);
  return false;
};

const OpenSourceLicensesScreen: React.FC<Props> = ({ navigation }) => {
  const { t, i18n } = useTranslation();
  const r = useRenk();
  const dil = (i18n?.language || 'en').split('-')[0];
  const insets = useSafeAreaInsets();

  const betik = useMemo(
    () =>
      renkBetigi({
        zemin: r('zemin', K.black2),
        metin: r('metin', K.white2),
        soluk: r('soluk', K.textMutedDark),
        cizgi: r('cizgi', K.aFFFFFF_05),
        vurgu: r('vurgu', K.cyan),
      }) +
      etiketBetigi(dil, Object.fromEntries(KOKEN_ETIKETLERI.map(k => [k, t(`openSourceLicenses.kind.${k}`)]))),
    [r, t, dil],
  );

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2), paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <BackHeader
        title={t('settingsScreen.legal.licenses')}
        onPress={() => navigation.goBack()}
        paddingHorizontal={horizontalScale(16)}
      />
      <View style={styles.header}>
        <Text testID="lisans-giris" style={[styles.intro, { color: r('soluk', K.textMutedDark) }]}>
          {t('openSourceLicenses.intro')}
        </Text>
      </View>
      <WebView
        testID="lisans-sayfasi"
        source={{ uri: LISANS_SAYFASI }}
        originWhitelist={['file://*']}
        allowFileAccess
        javaScriptEnabled
        injectedJavaScriptBeforeContentLoaded={betik}
        onShouldStartLoadWithRequest={q => istekKarari(q.url, u => { Linking.openURL(u).catch(() => {}); })}
        style={[styles.web, { backgroundColor: r('zemin', K.black2), marginBottom: insets.bottom }]}
      />
    </View>
  );
};

export default OpenSourceLicensesScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: verticalScale(4),
    paddingBottom: verticalScale(8),
    paddingHorizontal: horizontalScale(16),
  },
  intro: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Regular',
    lineHeight: moderateScale(18),
  },
  web: { flex: 1 },
});
