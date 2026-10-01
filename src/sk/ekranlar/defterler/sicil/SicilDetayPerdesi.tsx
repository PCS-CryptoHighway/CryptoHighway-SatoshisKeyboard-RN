/**
 * BİR SATIRIN SİCİLİ — "bunu ne zaman, hangi kanaldan kazandım" (A-17;
 * iOS `Components/Sicil/SicilDetaySheet.swift`, `.sheet` + `[.medium, .large]`).
 *
 * TÖREN BİR ANDIR; SİCİL O ANIN KANITIDIR: burada kutlama, ses, patlama yok.
 * Perdeyi PARMAK açar, saat değil: içinde zamanlayıcı yoktur.
 *
 * CÜMLEYİ SUNUCU KURAR: `kaynakEtiketi` sunucunun `sourceLabel`ıdır, olduğu
 * gibi basılır. Etiket yoksa cümle UYDURULMAZ — eksikliğin kendisi yazılır
 * (`sicil.detail.noLabel`). KAYIT satırı kanalın doktrin cümlesidir.
 *
 * KAPI: perde rota BİLMEZ, kendisine verilen kapıyı yürütür. Kapı kapalıysa
 * (`olay`) düğme ÇİZİLMEZ; kapının arkada kaldığı yazılır. Üçüncü hâl yok.
 *
 * HAREKET SIFIR: tek hareket perdenin kendi sunumudur (RN `Modal` kayması).
 *
 * Android: iOS sayfa perdesinin karşılığı alttan açılan `Modal`; perdenin
 * dışına dokunmak ve geri tuşu kapatır (iOS'ta aşağı çekmek).
 */
import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../../../tema';
import { SkYazi } from '../../../kabuk/SkYazi';
import { his } from '../../../kabuk/his';
import { SkMetin } from '../ortak/DefterKabugu';
import { inter, mono } from '../ortak/stil';
import { dt, dtf } from '../ortak/metin';
import { Glif } from './Glif';
import { saydam } from './saydam';
import { lt } from './localizableAynasi';
import { olcekStili } from './SicilKaidesi';
import { KOKEN_KANALLARI, SICIL_HAT_TANIMI, type SicilSatiri } from './kazanimIzi';

const YAZI = {
  /** `.inter(20, .bold)` — satırın adı. */
  baslik: inter(20, 'bold'),
  /** `interOlcekli(12, .caption, .regular)`. */
  alt: inter(12, 'regular'),
  /** `.inter(14, .semibold)` — alanın değeri. */
  deger: inter(14, 'semibold'),
  /** `.system(10, .bold, .monospaced)` — zincir sayacı. */
  sayac: mono(10, 700),
};

type Props = {
  satir: SicilSatiri | null;
  /** Kanalın kapısı — `null` ise kapı arkada kalmıştır ve düğme çizilmez. */
  kapiyaGit: (() => void) | null;
  kapat: () => void;
  /** Perde TAMAMEN kapandı (iOS `sheet(onDismiss:)`). */
  kapandi: () => void;
};

export const SicilDetayPerdesi: React.FC<Props> = ({ satir, kapiyaGit, kapat, kapandi }) => {
  const r = useTema().renk;
  const insets = useSafeAreaInsets();
  return (
    <Modal
      testID="sicil-perde"
      visible={satir !== null}
      transparent
      animationType="slide"
      onRequestClose={kapat}
      onDismiss={kapandi}
    >
      <View style={[styles.perde, { backgroundColor: r.cam }]}>
        <Pressable testID="sicil-perde-disi" style={styles.disari} onPress={kapat} accessible={false} />
        {satir ? (
          <View style={[styles.sayfa, { backgroundColor: r.girdi, paddingBottom: 20 + insets.bottom }]}>
            <ScrollView contentContainerStyle={styles.icerik}>
              <PerdeGovdesi satir={satir} kapiyaGit={kapiyaGit} kapat={kapat} />
            </ScrollView>
          </View>
        ) : null}
      </View>
    </Modal>
  );
};

const PerdeGovdesi: React.FC<{ satir: SicilSatiri; kapiyaGit: (() => void) | null; kapat: () => void }> = ({
  satir,
  kapiyaGit,
  kapat,
}) => {
  const r = useTema().renk;
  const tanim = SICIL_HAT_TANIMI[satir.hat];
  const kanal = KOKEN_KANALLARI[tanim.kanal];
  return (
    <>
      <View style={styles.baslik}>
        {/* i18n:[K] SUNUCUNUN CÜMLESİ — istemci burada metin ÜRETMEZ. */}
        <SkMetin testID="sicil-perde-ad" stil={YAZI.baslik} renk={r.metin}>{satir.ad}</SkMetin>
        <SkMetin stil={YAZI.alt} renk={r.metin} saydamlik={0.6}>{dt('sicil.detail.subtitle')}</SkMetin>
      </View>

      <Alan testID="sicil-alan-kanit" etiket={dt('sicil.detail.proof')} deger={dt(tanim.adKey)} kanit />
      <Alan testID="sicil-alan-kayit" etiket={dt('sicil.detail.record')} deger={kanal.sicilSatiri} kanit />
      {satir.kaynakEtiketi !== null ? (
        <Alan testID="sicil-alan-kanal" etiket={dt('sicil.detail.channel')} deger={satir.kaynakEtiketi} kanit />
      ) : (
        <Alan testID="sicil-alan-kanal" etiket={dt('sicil.detail.channel')} deger={dt('sicil.detail.noLabel')} kanit={false} />
      )}
      {satir.yazildi !== null ? (
        <Alan testID="sicil-alan-yazildi" etiket={dt('sicil.detail.written')} deger={satir.yazildi} kanit={false} />
      ) : null}

      {satir.yaldizli ? (
        <View testID="sicil-perde-yaldiz" style={[styles.yaldiz, { borderColor: saydam(r.brandGold, 0.4) }]}>
          <View style={styles.yaldizBaslik}>
            <SkYazi rol="bolum" renk={r.altinMetin}>{dt('sicil.gild.title')}</SkYazi>
            <SkMetin testID="sicil-perde-zincir" stil={YAZI.sayac} renk={r.altinMetin} saydamlik={0.8}>
              {dtf('sicil.gild.count', satir.zincirSayaci)}
            </SkMetin>
          </View>
          <SkMetin stil={YAZI.alt} renk={r.metin} saydamlik={0.62}>{dt('sicil.gild.rule')}</SkMetin>
        </View>
      ) : null}

      {/* KANALIN KAPISI — açıksa düğme, kapalıysa kapının arkada kaldığı cümle. */}
      {kapiyaGit ? (
        <Pressable
          testID="sicil-perde-kapi"
          accessibilityRole="button"
          accessibilityLabel={dt(tanim.kapiKey)}
          accessibilityHint={lt(kanal.sesliIpucuKey)}
          onPress={() => {
            his('light');
            kapiyaGit();
          }}
          style={olcekStili}
        >
          <View style={[styles.kapi, { borderColor: saydam(r.brandCyan, 0.35) }]}>
            <Glif ad={tanim.glif} boy={11} renk={r.brandCyan} />
            <SkYazi rol="bolum" renk={r.brandCyan}>{dt(tanim.kapiKey)}</SkYazi>
          </View>
        </Pressable>
      ) : (
        <SkMetin testID="sicil-perde-kapali" stil={YAZI.alt} renk={r.metin} saydamlik={0.62}>
          {dt('sicil.detail.closed')}
        </SkMetin>
      )}

      <SkYazi rol="mantra" renk={r.solukIkincil}>{dt('sicil.mantra')}</SkYazi>

      <Pressable
        testID="sicil-perde-kapat"
        accessibilityRole="button"
        accessibilityLabel={dt('sicil.detail.close')}
        onPress={() => {
          his('light');
          kapat();
        }}
        style={olcekStili}
      >
        <View style={styles.kapat}>
          <SkYazi rol="eylem" renk={r.brandCyan}>{dt('sicil.detail.close')}</SkYazi>
        </View>
      </Pressable>
    </>
  );
};

/** Tek alan. `kanit` ise değer KAZANIM dilinde (altın); değilse nötr. İki dil aynı satırda buluşmaz. */
const Alan: React.FC<{ etiket: string; deger: string; kanit: boolean; testID: string }> = ({ etiket, deger, kanit, testID }) => {
  const r = useTema().renk;
  return (
    <View testID={testID} style={styles.alan}>
      <SkYazi rol="satir" renk={r.solukIkincil}>{etiket}</SkYazi>
      <SkMetin testID={`${testID}-deger`} stil={YAZI.deger} renk={kanit ? r.brandGold : r.soluk}>{deger}</SkMetin>
    </View>
  );
};

const styles = StyleSheet.create({
  perde: { flex: 1, justifyContent: 'flex-end' },
  disari: { flex: 1 },
  sayfa: { maxHeight: '92%', borderTopLeftRadius: 16, borderTopRightRadius: 16, overflow: 'hidden' },
  icerik: { padding: 20, gap: 16 },
  baslik: { gap: 4 },
  alan: { gap: 2 },
  yaldiz: { padding: 12, gap: 4, borderRadius: 8, borderWidth: 1 },
  yaldizBaslik: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  kapi: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, minHeight: 44, borderRadius: 8, borderWidth: 1 },
  kapat: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
