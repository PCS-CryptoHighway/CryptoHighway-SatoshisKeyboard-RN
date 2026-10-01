/**
 * KAİDE — kazanım sicilinin tek hattı (A-17; iOS `Components/Sicil/SicilKaidesi.swift`).
 *
 * Kaide daima çizilir, daima yanıktır ve KURALI üstünde yazılıdır: bir hattı
 * oyuncu ona dokunana kadar saklamak zorluğu gizlemektir. Boş kaide bir
 * eksiklik değil bir ADRESTİR (glif + başlık + sebep + kapı).
 *
 * ⚠ ALTIN İKİ YERDE meşrudur: (a) boş kaidenin HEDEF ışığı (statik radyal,
 *   tek katman), (b) kazanılmış satırın kanıt çipi. Üçüncü yer YOK: nötr
 *   özet (`SicilNotrOzet`) altın taşımaz.
 *
 * HAREKET: yalnız dolu kaide satırlarının tek atışlık varışı (`Varis`,
 * `reveal` + kademe). Nefes yok, parıltı yok, döngü yok.
 *
 * Android farkı (bilinçli): envanter OKUNAMADIYSA ya da henüz okunmadıysa
 * (`bilinir = false`) kaide yine çizilir — başlık, KURAL ve KAPI veriden
 * bağımsızdır — ama "HENÜZ HİÇ KAZANILMADI" başlığı ve altın hedef ışığı
 * BASILMAZ: okunamamış raf boş raf değildir.
 */
import React, { useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTema } from '../../../tema';
import { SkYazi } from '../../../kabuk/SkYazi';
import { his } from '../../../kabuk/his';
import { SkMetin, Varis } from '../ortak/DefterKabugu';
import { inter, mono } from '../ortak/stil';
import { dt, dtf } from '../ortak/metin';
import { Glif } from './Glif';
import { saydam } from './saydam';
import { SICIL_HAT_TANIMI, type SicilHatti, type SicilSatiri } from './kazanimIzi';

/** iOS `ScaleButtonStyle` — basılıyken 0,95. */
export const olcekStili = ({ pressed }: { pressed: boolean }) => ({ transform: [{ scale: pressed ? 0.95 : 1 }] });

const YAZI = {
  /** `interOlcekli(12, .caption, .regular)` — kural satırı. */
  kural: inter(12, 'regular'),
  /** `.inter(13, .semibold)` — satırın adı. */
  ad: inter(13, 'semibold'),
  /** `.system(10, .medium, .monospaced)` — kaynak etiketi. */
  etiket: mono(10, 400),
  /** `.system(10, .bold, .monospaced)` — sayaç. */
  sayac: mono(10, 700),
  /** `.inter(11, .regular)` — nötr kural. */
  notr: inter(11, 'regular'),
};

/** BOŞ KAİDENİN SPOT IŞIĞI — altın, statik, tek katman (`RadialGradient`, merkez üst, 150). */
const KaideIsigi: React.FC<{ id: string; genislik: number; yukseklik: number; renk: string }> = ({
  id,
  genislik,
  yukseklik,
  renk,
}) =>
  genislik > 0 && yukseklik > 0 ? (
    <Svg width={genislik} height={yukseklik} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <RadialGradient id={id} cx={genislik / 2} cy={0} r={150} fx={genislik / 2} fy={0} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={renk} stopOpacity={0.13} />
          <Stop offset="1" stopColor={renk} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width={genislik} height={yukseklik} rx={8} fill={`url(#${id})`} />
    </Svg>
  ) : null;

type Props = {
  hat: SicilHatti;
  satirlar: SicilSatiri[];
  /** Envanter bu hesap için okundu mu (`false` = bilinmiyor; boş DEĞİL). */
  bilinir: boolean;
  /** Boş kaidenin çıkış kapısı. Kapısız boş durum çıkmaz sokaktır. */
  kapiyaGit: () => void;
  satiraDokun: (s: SicilSatiri) => void;
};

export const SicilKaidesi: React.FC<Props> = ({ hat, satirlar, bilinir, kapiyaGit, satiraDokun }) => {
  const r = useTema().renk;
  const tanim = SICIL_HAT_TANIMI[hat];
  const bos = satirlar.length === 0;
  const hedefIsigi = bos && bilinir;
  const [olcu, setOlcu] = useState({ g: 0, y: 0 });
  const olcuAl = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== olcu.g || height !== olcu.y) setOlcu({ g: width, y: height });
  };
  return (
    <View
      testID={`sicil-kaide-${hat}`}
      onLayout={olcuAl}
      style={[
        styles.kaide,
        {
          backgroundColor: r.girdi,
          borderColor: hedefIsigi ? saydam(r.brandGold, 0.3) : saydam(r.solukIkincil, 0.16),
        },
      ]}
    >
      {hedefIsigi ? <KaideIsigi id={`sicil-isik-${hat}`} genislik={olcu.g} yukseklik={olcu.y} renk={r.brandGold} /> : null}

      <View style={styles.baslikSatiri}>
        <Glif ad={tanim.glif} boy={12} renk={r.solukIkincil} />
        <SkYazi rol="bolum" renk={r.metin}>{dt(tanim.adKey)}</SkYazi>
        <View style={styles.bosluk} />
        {!bos ? (
          <SkMetin testID={`sicil-sayac-${hat}`} stil={YAZI.sayac} renk={r.solukIkincil}>
            {dtf('sicil.count.format', satirlar.length)}
          </SkMetin>
        ) : null}
      </View>

      {bos ? (
        <View testID={`sicil-kaide-bos-${hat}`} style={styles.govde}>
          {bilinir ? (
            <View style={styles.bosBaslik}>
              <Glif ad="circle.dashed" boy={14} renk={saydam(r.altinMetin, 0.75)} />
              <SkYazi testID={`sicil-bos-baslik-${hat}`} rol="bolum" renk={r.metin}>{dt(tanim.bosBaslikKey)}</SkYazi>
            </View>
          ) : null}
          {/* SEBEP — bu kanalın kuralı; raf boşken bile hedef YAZILIDIR. */}
          <SkMetin stil={YAZI.kural} renk={r.metin} saydamlik={0.62}>{dt(tanim.kuralKey)}</SkMetin>
          {/* ⚠ `sicil.empty.shelfFree` BURADA BASILMAZ — kapsamı RAFTIR, kaide değil. */}
          <Pressable
            testID={`sicil-kapi-${hat}`}
            accessibilityRole="button"
            accessibilityLabel={dt(tanim.kapiKey)}
            onPress={() => {
              his('light');
              kapiyaGit();
            }}
            style={olcekStili}
          >
            <View style={styles.kapi}>
              <SkYazi rol="bolum" renk={r.brandCyan}>{dt(tanim.kapiKey)}</SkYazi>
            </View>
          </Pressable>
        </View>
      ) : (
        <View style={styles.dolu}>
          {/* Kural dolu kaidede de yazılıdır — kazanınca kaybolmaz. */}
          <SkMetin stil={YAZI.kural} renk={r.metin} saydamlik={0.62} style={styles.kuralAlti}>
            {dt(tanim.kuralKey)}
          </SkMetin>
          {satirlar.map((s, i) => (
            <Varis key={s.id} sira={i}>
              <Pressable
                testID="sicil-satir"
                accessibilityRole="button"
                accessibilityLabel={erisimEtiketi(s)}
                onPress={() => {
                  his('light');
                  satiraDokun(s);
                }}
                style={olcekStili}
              >
                <SicilRozeti satir={s} />
              </Pressable>
            </Varis>
          ))}
        </View>
      )}
    </View>
  );
};

/** KAZANILMIŞ SATIRIN KANIT ÇİPİ — altın burada meşrudur. Yaldız aynı kanıtın kalınlaşmış hâli. */
const SicilRozeti: React.FC<{ satir: SicilSatiri }> = ({ satir }) => {
  const r = useTema().renk;
  return (
    <View style={[styles.rozet, { backgroundColor: saydam(r.brandGold, 0.07) }]}>
      <View style={[styles.nokta, { backgroundColor: r.brandGold }]} />
      <View style={styles.rozetMetni}>
        {/* i18n:[K] SUNUCUNUN CÜMLESİ — kaydın kendi adı, istemci üretmez. */}
        <SkMetin stil={YAZI.ad} renk={r.metin} tekSatir>{satir.ad}</SkMetin>
        {satir.kaynakEtiketi !== null ? (
          <SkMetin testID="sicil-satir-etiket" stil={YAZI.etiket} renk={r.altinMetin} saydamlik={0.85} tekSatir>
            {satir.kaynakEtiketi}
          </SkMetin>
        ) : null}
      </View>
      <View style={styles.bosluk} />
      {satir.yaldizli ? (
        <View testID="sicil-satir-yaldiz" style={[styles.yaldizCipi, { borderColor: saydam(r.brandGold, 0.7) }]}>
          <SkYazi rol="bolum" renk={r.altinMetin}>{dt('sicil.gild.title')}</SkYazi>
        </View>
      ) : null}
    </View>
  );
};

const erisimEtiketi = (s: SicilSatiri): string => {
  const parcalar = [s.ad, dt(SICIL_HAT_TANIMI[s.hat].adKey)];
  if (s.kaynakEtiketi !== null) parcalar.push(s.kaynakEtiketi);
  if (s.yaldizli) parcalar.push(dt('sicil.gild.title'));
  return parcalar.join(', ');
};

/**
 * SAHİP OLMAK ≠ KAZANMAK (iOS `SicilNotrOzet`). Envanterin geri kalanını
 * NÖTR dille sayar: altın yok, çip yok, kenar yok.
 */
export const SicilNotrOzet: React.FC<{ adet: number }> = ({ adet }) => {
  const r = useTema().renk;
  return (
    <View testID="sicil-notr" style={[styles.notr, { backgroundColor: saydam(r.girdi, 0.6) }]}>
      <Glif ad="square.stack" boy={11} renk={r.soluk} />
      <SkMetin stil={YAZI.sayac} renk={r.soluk}>{dtf('sicil.neutral.count', adet)}</SkMetin>
      <SkMetin stil={YAZI.notr} renk={r.soluk} saydamlik={0.75} tekSatir style={styles.notrKural}>
        {dt('sicil.neutral.rule')}
      </SkMetin>
    </View>
  );
};

const styles = StyleSheet.create({
  kaide: { padding: 12, gap: 8, borderRadius: 8, borderWidth: 1, width: '100%', overflow: 'hidden' },
  baslikSatiri: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bosluk: { flex: 1, minWidth: 0 },
  govde: { gap: 8 },
  bosBaslik: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kapi: { minHeight: 44, paddingHorizontal: 12, justifyContent: 'center', alignItems: 'flex-start' },
  dolu: { gap: 6 },
  kuralAlti: { marginBottom: 2 },
  rozet: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, minHeight: 44, borderRadius: 8 },
  nokta: { width: 6, height: 6, borderRadius: 3 },
  rozetMetni: { gap: 2, flexShrink: 1 },
  yaldizCipi: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999, borderWidth: 1 },
  notr: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, minHeight: 44, borderRadius: 8, width: '100%' },
  notrKural: { flexShrink: 1 },
});
