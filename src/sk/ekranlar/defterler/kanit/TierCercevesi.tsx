/**
 * KADEME ÇERÇEVESİ (küçük boy) + EŞYA İKONU — iOS `Components/Common/TierFrameView.swift`
 * (`.small`, `.inline`) ve `ItemIcon.swift`in PROOF SKINS'te kullanılan hâli (A-17).
 *
 * Çerçeve = deponun KENDİ tier dili; yeni görsel icat edilmedi: zemin
 * (`backgroundColor`), kenar (`frameBorderColor`, kalınlık tier'a göre),
 * paragon/ancient köşe taşları, primal'in kırmızı-altın kenarı, kimlik
 * hattı motifleri (bushido ensō + mühür noktası · tetsu demir şerit ·
 * tempest şimşek).
 *
 * Android farkları (bilinçli, kayıtlı):
 *   · Işık katmanı BULANIKLAŞTIRILMAZ (iOS `.blur(4)`) — aynı alfa, düz katman.
 *   · Primal kenarı STATİKTİR: iOS `AngularGradient` dönüşü + nabız
 *     `repeatForever` ister; bu rafın hareket bütçesi "döngü yok" der
 *     (`KanitRafiView` künyesi) ve RN'de ölçülmemiş bir maliyettir.
 *   · Eşya görseli iOS'ta YEREL varlıktan (`ItemIcon.localAsset`) çizilir;
 *     RN pakette eşya görseli yok → sunucunun `imageUrl`i, o da yoksa nötr
 *     kutu glifi (iOS `item-default`ın yeri).
 */
import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';
import { renkDizesi, useTema } from '../../../tema';
import { Glif } from '../sicil/Glif';
import type { EsyaKademesi } from '../sicil/envanter';
import type { KimlikHatti } from './kanitKozmetikleri';
import { KADEME_CERCEVE_RENGI, KADEME_ZEMINI, KIMLIK_AKSANI, KOSE_TASI_RENGI, MOTIF_RENGI } from './kimlikRenkleri';

/** iOS `TierFrameSize.small`. */
const BOY = { dim: 40, kose: 8, tas: 6 } as const;
/** iOS `ItemTier.borderWidthForSize`. */
export const KADEME_KENARI: Record<EsyaKademesi, number> = { STANDARD: 2, PARAGON: 2.5, ANCIENT: 3, PRIMAL_ANCIENT: 4 };
/** iOS `TierFrameView.glowOpacity`. */
const ISIK: Record<EsyaKademesi, number> = { STANDARD: 0, PARAGON: 0.35, ANCIENT: 0.45, PRIMAL_ANCIENT: 0.55 };

/** iOS `GemDiamond` — eşkenar dörtgen + üst sağ parıltı (beyaz %35). */
const Tas: React.FC<{ cx: number; cy: number; renk: string }> = ({ cx, cy, renk }) => {
  const h = BOY.tas / 2;
  return (
    <>
      <Polygon points={`${cx},${cy - h} ${cx + h},${cy} ${cx},${cy + h} ${cx - h},${cy}`} fill={renk} />
      <Polygon points={`${cx},${cy - h} ${cx + h},${cy} ${cx},${cy}`} fill="white" fillOpacity={0.35} />
    </>
  );
};

type CerceveProps = {
  tier: EsyaKademesi;
  motif?: KimlikHatti | null;
  saydamlik?: number;
  children: React.ReactNode;
};

export const TierCercevesi: React.FC<CerceveProps> = ({ tier, motif = null, saydamlik = 1, children }) => {
  const r = useTema().renk;
  const primal = tier === 'PRIMAL_ANCIENT';
  const kenarRengi = primal ? r.brandRed : renkDizesi(KADEME_CERCEVE_RENGI[tier]);
  const kenar = KADEME_KENARI[tier];
  const toplam = primal ? BOY.dim + 8 : BOY.dim + (tier === 'STANDARD' ? 0 : 4);
  const o = (toplam - BOY.dim) / 2; // çerçevenin sol üst köşesi
  const m = toplam / 2; // merkez
  const ic = BOY.dim - kenar * 2;
  // Primal'in nabız katmanı (0,25↔0,6) statik: yalnız tier ışığı (0,55) kalır.
  const isikAlfa = ISIK[tier];
  const d = BOY.dim;
  return (
    <View testID={`kanit-cerceve-${tier}`} style={{ width: toplam, height: toplam, opacity: saydamlik }}>
      <Svg width={toplam} height={toplam} style={StyleSheet.absoluteFill}>
        {tier !== 'STANDARD' ? (
          <Rect
            x={o - 3}
            y={o - 3}
            width={d + 6}
            height={d + 6}
            rx={BOY.kose + 2}
            fill={kenarRengi}
            fillOpacity={isikAlfa}
          />
        ) : null}
        <Rect x={o} y={o} width={d} height={d} rx={BOY.kose} fill={renkDizesi(KADEME_ZEMINI[tier])} />
      </Svg>
      <View style={[styles.icerik, { left: o + kenar, top: o + kenar, width: ic, height: ic, borderRadius: Math.max(0, BOY.kose - 2) }]}>
        {children}
      </View>
      <Svg width={toplam} height={toplam} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Rect
          x={o + kenar / 2}
          y={o + kenar / 2}
          width={d - kenar}
          height={d - kenar}
          rx={BOY.kose}
          fill="none"
          stroke={kenarRengi}
          strokeWidth={kenar}
        />
        {tier === 'PARAGON' || tier === 'ANCIENT'
          ? [
              [-1, -1],
              [1, -1],
              [-1, 1],
              [1, 1],
            ].map(([x, y]) => (
              <Tas key={`${x}${y}`} cx={m + (x * d) / 2} cy={m + (y * d) / 2} renk={renkDizesi(KOSE_TASI_RENGI[tier])} />
            ))
          : null}
        {primal ? (
          <>
            <Tas cx={m - d / 2} cy={m - d / 2} renk={r.brandRed} />
            <Tas cx={m + d / 2} cy={m - d / 2} renk={r.brandGold} />
            <Tas cx={m - d / 2} cy={m + d / 2} renk={r.brandGold} />
            <Tas cx={m + d / 2} cy={m + d / 2} renk={r.brandRed} />
          </>
        ) : null}
        {motif ? <Motif motif={motif} m={m} /> : null}
      </Svg>
    </View>
  );
};

/** iOS `TierFrameView` motif katmanları (yalnız kimlik parçasının açık çerçevesinde). */
const Motif: React.FC<{ motif: KimlikHatti; m: number }> = ({ motif, m }) => {
  const r = useTema().renk;
  const d = BOY.dim;
  const nokta = (renk: string, cap: number, dx: number, dy: number) => (
    <Circle cx={m + dx} cy={m + dy} r={cap / 2} fill={renk} />
  );
  if (motif === 'bushido') {
    // Ensō: %6–%96 kırpılmış daire, −60° döndürülmüş.
    const yaricap = (d * 0.92) / 2;
    const cevre = 2 * Math.PI * yaricap;
    return (
      <>
        <Circle
          cx={m}
          cy={m}
          r={yaricap}
          fill="none"
          stroke={renkDizesi(MOTIF_RENGI.ensoKagit, 0.55)}
          strokeWidth={Math.max(1.5, d * 0.035)}
          strokeLinecap="round"
          strokeDasharray={[cevre * 0.9, cevre]}
          strokeDashoffset={-cevre * 0.06}
          transform={`rotate(-60 ${m} ${m})`}
        />
        {nokta(renkDizesi(MOTIF_RENGI.muhurKirmizi), Math.max(3, d * 0.09), d * 0.36, d * 0.36)}
      </>
    );
  }
  if (motif === 'tetsu') {
    const g = d * 0.26;
    const y = Math.max(2, d * 0.06);
    return (
      <>
        <Rect
          x={m + d * 0.3 - g / 2}
          y={m - d * 0.36 - y / 2}
          width={g}
          height={y}
          rx={2}
          fill={renkDizesi(MOTIF_RENGI.demirGri, 0.85)}
        />
        {nokta(renkDizesi(KIMLIK_AKSANI.tetsu), Math.max(3, d * 0.08), -d * 0.36, d * 0.36)}
      </>
    );
  }
  // tempest — `TempestBoltShape`: sağ üst → orta → sağa kırık → sol alt.
  const w = d * 0.3;
  const h = d * 0.34;
  const x0 = m + d * 0.3 - w / 2;
  const y0 = m - d * 0.3 - h / 2;
  return (
    <>
      <Path
        d={`M${x0 + w} ${y0} L${x0 + w / 2} ${y0 + h * 0.4} L${x0 + w * 0.7} ${y0 + h * 0.55} L${x0} ${y0 + h}`}
        fill="none"
        stroke={renkDizesi(KIMLIK_AKSANI.tempest, 0.7)}
        strokeWidth={Math.max(1.5, d * 0.035)}
        strokeLinecap="square"
      />
      {nokta(r.menekse, Math.max(3, d * 0.08), -d * 0.36, d * 0.36)}
    </>
  );
};

type IkonProps = {
  imageUrl: string | null;
  boy: number;
  /** iOS `ItemIcon(gilded:)` — sol altta altın yıldız. */
  yaldizli?: boolean;
  testID?: string;
};

/** iOS `ItemIcon` — sunucu görseli ya da nötr kutu; yaldızlıysa sol altta yıldız. */
export const EsyaIkonu: React.FC<IkonProps> = ({ imageUrl, boy, yaldizli = false, testID }) => {
  const r = useTema().renk;
  return (
    <View testID={testID} style={{ width: boy, height: boy }}>
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.gorsel} resizeMode="contain" />
      ) : (
        <View style={styles.yerTutucu}>
          <Glif ad="kutu" boy={boy * 0.7} renk={r.solukIkincil} />
        </View>
      )}
      {yaldizli ? (
        <View testID="kanit-yaldiz-yildiz" style={styles.yildiz}>
          <Glif ad="star.fill" boy={9} renk={r.altinMetin} />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  icerik: { position: 'absolute', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  gorsel: { width: '100%', height: '100%' },
  yerTutucu: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  yildiz: { position: 'absolute', left: -2, bottom: -2 },
});
