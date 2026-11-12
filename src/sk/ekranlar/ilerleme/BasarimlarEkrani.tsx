/**
 * ACHIEVEMENTS (A-18; iOS `View/Main/Achievements/AchievementsView.swift`).
 *
 * Rozet duvarı: 22 başarım istemcide hesaplanır (`basarimlar.ts`) — kaynak
 * alanlar sunucunun (`/intel/progress` · cüzdan · envanter). Üstte THE TALLY.
 *
 * Kurallar iOS'taki gibi:
 *   · VERİ YOKSA İSTENİR: ilerleme boşsa okunur (boş veriyle "kilitli" çizmek,
 *     kazanılmış rozeti kilitli göstermektir)
 *   · İKİZ EKRAN dersi: veri sonradan gelince ızgara yeniden hesaplanır (burada
 *     tepkisel — `useMemo` girdileri izler)
 *   · ZERO LAW: "0 / 22" yerine "NOT YET / 22", "0/10" yerine "TO 10"
 *   · %75+ kilitli rozet aksanını geri alır + statik ilerleme halkası
 *   · ilk-geçiş töreni cihaz başına tek sefer; ilk hesap SESSİZ taban
 *
 * Envanter sayfalıdır (20'şer): hepsi okunur ki sayım eksik kalmasın.
 * Android farkları (DURUM): FIRST MARKS (RecordsLedger) bu dilimde değil
 * (A-17 Record Hall); kuşanılmış doktrin unvanı RN'de yok.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, View, ScrollView } from 'react-native';
import { Text } from '../../harf/Metin';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Circle } from 'react-native-svg';
import { useTema } from '../../tema';
import { yolAdi } from '../../kabuk/sozlesme';
import { skT } from '../../kabuk/dil';
import { SifirYasasi } from '../../sifir/sifir';
import { useAuthStore } from '../../../store/authStore';
import { useUserItems } from '../../../hook/inventory/inventory.hook';
import { useWallet } from '../../../hook/profile/profile.hook';
import { t } from './dil';
import { IlerlemeIkon } from './ikon';
import { ZeroLaw } from './kurallar';
import {
  ISARET_ONEKI,
  KATEGORILER,
  KATEGORI_GLIFI,
  KATEGORI_RENGI,
  KILOMETRE_TASLARI,
  TABAN_ANAHTARI,
  basarimlariHesapla,
  esigeYakin,
  kategoriAdi,
  yeniAcilanlar,
  type Basarim,
  type BasarimKategorisi,
} from './basarimlar';
import { hesapAnahtari, useSeriDurumu, useTallyDurumu, useTorenKuyrugu } from './durum';
import { TallySeridi } from './TallySeridi';
import { Bas, EkranKabugu, IlerlemeCubugu, YildizZemin, Yazi, alfa, hex, inter, mono, renkCoz } from './ortak';

const SISTEM_GRISI = '#8E8E93'; // SwiftUI `Color.gray`
const SUTUN = 3;

/** iOS `LazyVGrid` (3 esnek sütun): satırlara bölünür, eksik son satır boşlukla tamamlanır. */
const satirlara = <T,>(l: readonly T[]): T[][] =>
  Array.from({ length: Math.ceil(l.length / SUTUN) }, (_, i) => l.slice(i * SUTUN, i * SUTUN + SUTUN));

export const BasarimlarEkrani: React.FC<{ gomulu?: boolean }> = ({ gomulu }) => {
  const tema = useTema();
  const uid = useAuthStore(s => s.user?.uid);
  const ilerleme = useSeriDurumu(s => s.ilerleme);
  const seriOku = useSeriDurumu(s => s.oku);
  const defter = useTallyDurumu(s => s.defter);
  const tallyOkunuyor = useTallyDurumu(s => s.okunuyor);
  const tallyOku = useTallyDurumu(s => s.oku);
  const tallyCek = useTallyDurumu(s => s.cek);
  const cuzdan = useWallet();
  const kalemSorgu = useUserItems();
  const [kategori, setKategori] = useState<BasarimKategorisi | undefined>(undefined);
  const ad = yolAdi('achievements');
  const mor = hex(tema, 'menekse');

  useFocusEffect(
    useCallback(() => {
      tallyOku();
      if (!useSeriDurumu.getState().ilerleme) seriOku();
    }, [tallyOku, seriOku]),
  );

  // Envanterin TAMAMI: sayfa kaldıkça çekilir (eksik sayım = yanlış kilit).
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = kalemSorgu;
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const kalemler = useMemo(() => (kalemSorgu.data?.pages ?? []).flatMap(p => p.data ?? []), [kalemSorgu.data]);
  const liste = useMemo(
    () =>
      basarimlariHesapla({
        ilerleme: ilerleme ? { longestStreak: ilerleme.longestStreak, longestChainCount: ilerleme.longestChainCount, bestPeakAps: ilerleme.bestPeakAps } : undefined,
        p1xBakiye: cuzdan.data?.usdBalance,
        // Liste okunmadıysa ya da sayfa kaldıysa `undefined`: eksik envanter boş envanter değildir.
        kalemler: kalemSorgu.data === undefined || hasNextPage ? undefined : kalemler,
      }),
    [ilerleme, cuzdan.data?.usdBalance, kalemler, kalemSorgu.data, hasNextPage],
  );
  // Tören/taban kararı ÜÇ kaynak da hazırken verilir. iOS `hasData` = ilerleme
  // VEYA envanter; RN'de ilerleme bu ekranla birlikte okunduğu için kısmi veriyle
  // kurulan taban, ilerleme gelince ESKİ rozetleri "yeni" diye kutlatırdı.
  const veriVar =
    ilerleme !== undefined && kalemSorgu.data !== undefined && !hasNextPage && cuzdan.data !== undefined;
  useIlkGecisToreni(liste, veriVar, uid);

  const acikSayi = liste.filter(b => b.acik).length;
  const toplam = liste.length;
  // Okunamazsa 0 değil: bir rozetin kaynağı bilinmiyorsa açık SAYISI da bilinmiyor ("—").
  const sayiMetni = (l: Basarim[]): string | undefined =>
    l.some(b => b.ilerleme === undefined) ? SifirYasasi.unknownTight : undefined;
  const hepsiBilinmiyor = sayiMetni(liste);
  const suzulmus = kategori ? liste.filter(b => b.kategori === kategori) : liste;

  // Tek-atış giriş (repeatForever YOK).
  const giris = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(giris, { toValue: 1, duration: tema.hareket.arrive, useNativeDriver: true }).start();
  }, [giris, tema.hareket.arrive]);

  return (
    <EkranKabugu
      testID="basarimlar"
      baslik={ad ? skT(ad.dilAnahtari, ad.ad) : t('page.achievements')}
      gomulu={gomulu}
      yenile={() => {
        seriOku();
        tallyOku();
        cuzdan.refetch();
        kalemSorgu.refetch();
      }}
    >
      <View>
        <YildizZemin sayi={60} yukseklik={200} vurgu={mor} />
        <View style={stiller.govde}>
          <Animated.View style={[stiller.kahraman, { opacity: giris, transform: [{ translateY: giris.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }]}>
            <View style={stiller.halka}>
              <View style={[stiller.halkaCizgi, { borderColor: alfa(mor, 0.4) }]} />
              <View style={[stiller.halkaIc, { backgroundColor: alfa(mor, 0.14) }]} />
              <IlerlemeIkon ad="rosette" boy={40} renk={mor} />
            </View>
            <Yazi rol="bolum" renk={mor}>{t('ach.ui.eyebrow')}</Yazi>
            <Text
              testID="basarim-sayac"
              accessibilityLabel={hepsiBilinmiyor ? skT('sk.m3.durum.soruluyor', 'CONNECTING…') : ZeroLaw.countVoice(acikSayi, t('a11y.noun.achievementsUnlocked'))}
              style={[inter(16, 'bold'), { color: hex(tema, 'metin') }]}
            >
              {t('ach.ui.unlocked', hepsiBilinmiyor ?? (acikSayi > 0 ? String(acikSayi) : ZeroLaw.notYet), String(toplam))}
            </Text>
            <View style={stiller.width220PaddingTop4}>
              <IlerlemeCubugu kesir={toplam > 0 ? acikSayi / toplam : 0} renkler={[mor, mor]} yukseklik={4} zemin={alfa(mor, 0.18)} />
            </View>
          </Animated.View>

          <TallySeridi defter={defter} okunuyor={tallyOkunuyor} cek={d => tallyCek(d.sira)} />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={stiller.gap8}>
            <Cip
              testID="basarim-cip-hepsi"
              aktif={kategori === undefined}
              renk={mor}
              metin={`${t('ach.ui.all')}  ·  ${hepsiBilinmiyor ?? (acikSayi > 0 ? `${acikSayi}/${toplam}` : ZeroLaw.toTarget(toplam))}`}
              sec={() => setKategori(undefined)}
            />
            {KATEGORILER.map(k => {
              const kListe = liste.filter(b => b.kategori === k);
              const kAcik = kListe.filter(b => b.acik).length;
              const kToplam = kListe.length;
              const kBilinmiyor = sayiMetni(kListe);
              return (
                <Cip
                  key={k}
                  testID={`basarim-cip-${k}`}
                  aktif={kategori === k}
                  renk={renkCoz(tema, KATEGORI_RENGI[k])}
                  glif={KATEGORI_GLIFI[k]}
                  metin={`${kategoriAdi(k)}  ·  ${kBilinmiyor ?? (kAcik > 0 ? `${kAcik}/${kToplam}` : ZeroLaw.toTarget(kToplam))}`}
                  sec={() => setKategori(k)}
                />
              );
            })}
          </ScrollView>

          <View style={stiller.izgara} testID="basarim-izgara">
            {satirlara(suzulmus).map(satir => (
              <View key={satir[0].id} style={stiller.izgaraSatiri}>
                {satir.map(b => (
                  <RozetKarti key={b.id} b={b} giris={giris} />
                ))}
                {Array.from({ length: SUTUN - satir.length }, (_, i) => (
                  <View key={`bos${i}`} style={stiller.bosHucre} />
                ))}
              </View>
            ))}
          </View>
          <View style={stiller.height40} />
        </View>
      </View>
    </EkranKabugu>
  );
};

// ── İlk-geçiş töreni ─────────────────────────────────────────────────────

const useIlkGecisToreni = (liste: Basarim[], veriVar: boolean, uid: string | undefined) => {
  const ekle = useTorenKuyrugu(s => s.ekle);
  const acikImza = liste.filter(b => b.acik).map(b => b.id).join(',');
  useEffect(() => {
    const taban = hesapAnahtari(uid, TABAN_ANAHTARI);
    if (!taban) return; // uid yoksa yazılmaz (hesap kapsamı)
    let iptal = false;
    (async () => {
      try {
        const anahtarlar = liste.map(b => hesapAnahtari(uid, ISARET_ONEKI + b.id) as string);
        const okunan = await AsyncStorage.multiGet([taban, ...anahtarlar]);
        if (iptal) return;
        const tabanVar = okunan[0][1] === 'true';
        const isaretli = new Set(liste.filter((_, i) => okunan[i + 1][1] === 'true').map(b => b.id));
        const karar = yeniAcilanlar(liste, veriVar, tabanVar, isaretli);
        const yaz: [string, string][] = karar.muhurle.map(id => [hesapAnahtari(uid, ISARET_ONEKI + id) as string, 'true']);
        if (karar.tabanKur) yaz.push([taban, 'true']);
        if (yaz.length) await AsyncStorage.multiSet(yaz);
        for (const b of karar.toren) {
          ekle({
            id: b.id,
            ust: KILOMETRE_TASLARI.has(b.id) ? '◇  MILESTONE  ◇' : t('ach.ui.eyebrow'),
            baslik: b.baslik,
            aciklama: b.aciklama,
            glif: b.glif,
            renk: KATEGORI_RENGI[b.kategori],
            kilometreTasi: KILOMETRE_TASLARI.has(b.id),
          });
        }
      } catch {
        // Cihaz deposu okunamazsa ne mühürlenir ne ateşlenir.
      }
    })();
    return () => {
      iptal = true;
    };
    // Açık rozet kümesi değişince (veri geldikçe) yeniden bakılır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acikImza, veriVar, uid]);
};

// ── Parçalar ─────────────────────────────────────────────────────────────

const Cip: React.FC<{ aktif: boolean; renk: string; metin: string; glif?: string; sec: () => void; testID: string }> = ({
  aktif,
  renk,
  metin,
  glif,
  sec,
  testID,
}) => {
  const tema = useTema();
  const on = aktif ? hex(tema, 'zemin') : renk;
  return (
    <Bas testID={testID} onPress={sec} style={[stiller.cip, { backgroundColor: aktif ? renk : alfa(renk, 0.12) }]}>
      {glif ? <IlerlemeIkon ad={glif} boy={11} renk={on} /> : null}
      <Text style={[inter(11, aktif ? 'black' : 'semibold'), { color: on }]}>{metin}</Text>
    </Bas>
  );
};

const RozetKarti: React.FC<{ b: Basarim; giris: Animated.Value }> = ({ b, giris }) => {
  const tema = useTema();
  const metin = hex(tema, 'metin');
  const kat = renkCoz(tema, KATEGORI_RENGI[b.kategori]);
  const yakin = esigeYakin(b);
  const oran = b.esik > 0 && b.ilerleme !== undefined ? b.ilerleme / b.esik : 0;
  const renk = b.acik ? kat : yakin ? alfa(kat, 0.9) : SISTEM_GRISI;
  const renkHex = b.acik || yakin ? kat : SISTEM_GRISI;
  const zeminAlfa = b.acik ? 0.12 : yakin ? 0.08 : 0.04;
  const cizgiAlfa = b.acik ? 0.4 : yakin ? 0.3 : 0.15;
  const cevre = 2 * Math.PI * 30;
  return (
    <Animated.View
      testID={`basarim-${b.id}${b.acik ? '-acik' : yakin ? '-yakin' : '-kilitli'}`}
      style={[
        stiller.kart,
        // X127-3: kart zemini çukur (iOS `AchievementsView` `rdlCukur(0.25)`).
        { backgroundColor: tema.renk.cukur(0.25), borderColor: alfa(renkHex, cizgiAlfa * 0.6), opacity: giris },
        { transform: [{ scale: giris.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] },
      ]}
    >
      <View style={stiller.rozetAlani}>
        {b.acik || yakin ? (
          <Svg width={62} height={62} style={StyleSheet.absoluteFill as never}>
            {b.acik ? <Circle cx={31} cy={31} r={30} stroke={alfa(renkHex, 0.3)} strokeWidth={0.8} fill="none" /> : null}
            {yakin ? (
              <Circle
                cx={31}
                cy={31}
                r={30}
                stroke={alfa(renkHex, 0.5)}
                strokeWidth={1}
                fill="none"
                strokeDasharray={`${cevre * Math.min(oran, 1)} ${cevre}`}
                transform="rotate(-90 31 31)"
              />
            ) : null}
          </Svg>
        ) : null}
        <View style={[stiller.rozetKutu, { backgroundColor: alfa(renkHex, zeminAlfa), borderColor: alfa(renkHex, cizgiAlfa) }]}>
          {b.acik ? (
            <IlerlemeIkon ad={b.glif} boy={20} renk={renk} />
          ) : (
            <IlerlemeIkon ad="lock.fill" boy={16} renk={yakin ? alfa(renkHex, 0.7) : alfa(metin, 0.3)} />
          )}
        </View>
      </View>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[inter(11, 'bold'), stiller.textAlignCenter, { color: b.acik ? metin : alfa(metin, 0.4) }]}>
        {b.baslik}
      </Text>
      {b.acik ? (
        <Yazi rol="satir" renk={renk}>{t('ach.ui.unlockedMark')}</Yazi>
      ) : (
        <Text
          numberOfLines={1}
          accessibilityLabel={
            b.ilerleme === undefined
              ? skT('sk.m3.durum.soruluyor', 'CONNECTING…')
              : b.ilerleme > 0
                ? t('a11y.target.of', b.ilerleme, b.esik)
                : t('a11y.target.zero', b.esik)
          }
          style={[mono(9, '600'), { color: yakin ? alfa(renkHex, 0.85) : alfa(metin, 0.45) }]}
        >
          {b.ilerleme === undefined
            ? SifirYasasi.unknownTight
            : b.ilerleme > 0
              ? `${b.ilerleme}/${b.esik}`
              : ZeroLaw.toTarget(b.esik)}
        </Text>
      )}
    </Animated.View>
  );
};

const stiller = StyleSheet.create({
  govde: { paddingHorizontal: 16, paddingTop: 16, gap: 20 },
  kahraman: { alignItems: 'center', gap: 8, paddingTop: 8 },
  halka: { width: 110, height: 110, alignItems: 'center', justifyContent: 'center' },
  halkaCizgi: { position: 'absolute', width: 110, height: 110, borderRadius: 55, borderWidth: 1 },
  halkaIc: { position: 'absolute', width: 96, height: 96, borderRadius: 48 },
  cip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  izgara: { gap: 8 },
  izgaraSatiri: { flexDirection: 'row', gap: 8 },
  bosHucre: { flex: 1 },
  kart: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 6, borderRadius: 12, borderWidth: 0.5 },
  rozetAlani: { height: 70, width: 62, alignItems: 'center', justifyContent: 'center' },
  rozetKutu: { width: 54, height: 54, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  textAlignCenter: { textAlign: 'center' },
  height40: { height: 40 },
  gap8: { gap: 8 },
  width220PaddingTop4: { width: 220, paddingTop: 4 },
});
