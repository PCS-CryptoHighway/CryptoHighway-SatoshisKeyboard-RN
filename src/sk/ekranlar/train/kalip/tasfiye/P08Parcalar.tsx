/**
 * TRAIN · P08 (kalıp `tasfiye`) parçaları (R-7) — iOS `SKP08Parcalari` + `SKP08Karnesi` görünümleri (1731cd52).
 *   · `TasfiyeGostergesi`   — çizgiye mesafe bandı (pilot `gauge`): 0 … `SCALE` ATR, uyarı ve veri eşiğinde çentik; renk
 *                              SUNUCUNUN `bant`ından (veri · amber · zarar — yeni renk rolü yok).
 *   · `P08PozisyonKutusu`   — YENİ POZİSYON: LONG/SHORT · TEMİNAT · KALDIRAÇ · BÜYÜKLÜK · LIQ önizleme · ÜCRET · OPEN.
 *   · `P08PozisyonSatiri`   — açık pozisyon: K/Z · GİRİŞ · MARK · LIQ · TEMİNAT · ÜCRET · mesafe + gösterge · durum ·
 *                              FONLAMA + geri sayım · kaldıraç kaydırıcısı · not · CLOSE.
 *   · `P08SonKapanis`       — kare 5 (karnenin tur bölümü): LAST CLOSE + süre · LIQUIDATED/CLOSED · döküm · başa baş · ATR.
 *   · `P08Karnesi`          — karne bölümü: POSITIONS · IFLAS «Campaign over».
 * Hiçbir parça hesap yapmaz (KARAR 61): her sayı `gorunurDurum`, önizleme ya da tur `sonuc`undan (`sunum.ts`).
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { OLCU, renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { SkBilgiDugmesi } from '../../../../bilgi/SkBilgiDugmesi';
import type { SkCanliDeger } from '../../../../bilgi/SkBilgiSayfasi';
import { t, tf } from '../../dil';
import { para, pnl, pnlRolu } from '../../bicim';
import { kisaAd } from '../../defter/sunum';
import type { Tur } from '../../tipler';
import { SkSegmentSecici } from '../../parcalar/SkSegmentSecici';
import { SkKaydirici } from '../../parcalar/SkKaydirici';
import { KarneSatiri } from '../../karne/TrainKarne';
import type { KalipKarnesiProps } from '../../karne/kalipKarnesi';
import { fiyatHane, sure, usd } from '../zamanaYayma/sunum';
import {
  BILGI_KIMLIGI, BOS, YONLER, araHal, atrMetni, bantRolu, beklemeMetni, buyuklukMetni, centikMetni, centikOrani, cizgiMetni,
  durumSatiri, gostergeOrani, kaldiracYazisi, kutuLiqMetni, notMetni, p08KarneSatirlari, sonKapanis, ucretMetni, yonMetni, yuzde,
  acTusMetni, type AcilisBeklemesi, type AcilisOnizlemesi, type Bant, type Gorunur, type KaldiracNotu, type KarneRolu, type Yon,
} from './sunum';

export const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

/** Etiket solda, değer sağda (iOS `SKP08Hucre`). */
const Hucre: React.FC<{ etiket: string; deger: string; rol?: SkRol; testID?: string }> = ({ etiket, deger, rol = 'metin', testID }) => {
  const renk = useRenk();
  return (
    <View style={styles.hucre}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{etiket}</SkYazi>
      <View style={styles.esnek} />
      <SkYazi testID={testID} rol="satirMetni" renk={renk(rol)} mono tekSatir>{deger}</SkYazi>
    </View>
  );
};

// ── Gösterge ──────────────────────────────────────────────────────────────

/** Pilot `gauge`: sol uç = tasfiye çizgisi, sağ uç = `SCALE` ATR ve ötesi; çentikler eşiklerde. */
export const TasfiyeGostergesi: React.FC<{ mesafeAtr: number | null; bant: Bant | null; olcek: number; centikler: number[] }> = ({
  mesafeAtr, bant, olcek, centikler,
}) => {
  const renk = useRenk();
  const [w, setW] = React.useState(0);
  const oran = gostergeOrani(mesafeAtr, olcek);
  return (
    <View testID="p08-gosterge" accessible accessibilityLabel={t('sk.train.p08.tasfiyeye')} accessibilityValue={{ text: atrMetni(mesafeAtr) }} style={styles.gosterge}>
      <View style={[styles.ray, { backgroundColor: renk('cizgi') }]} onLayout={e => setW(e.nativeEvent.layout.width)}>
        <View testID="p08-gosterge-dolgu" style={[styles.dolgu, { width: w * oran, backgroundColor: renk(bantRolu(bant)) }]} />
        {centikler.map(c => {
          const o = centikOrani(c, olcek);
          return o === null ? null : <View key={c} testID="p08-centik" style={[styles.centik, { left: w * o, backgroundColor: renk('zemin') }]} />;
        })}
      </View>
      <View style={styles.centikSatiri}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p08.liq')}</SkYazi>
        {centikler.map(c => {
          const o = centikOrani(c, olcek);
          return o === null ? null : (
            <View key={c} style={[styles.centikEtiketi, { left: w * o - 20 }]}>
              <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{centikMetni(c)}</SkYazi>
            </View>
          );
        })}
        <View style={styles.esnek} />
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{tf('sk.train.p08.olcekUcu', centikMetni(olcek))}</SkYazi>
      </View>
    </View>
  );
};

// ── Kare 1 · YENİ POZİSYON kutusu ─────────────────────────────────────────

export const P08PozisyonKutusu: React.FC<{
  taban: string;
  teminatlar: number[];
  kaldiracAraligi: { min: number; max: number; adim: number };
  ucretEtiketi: string;
  yon: Yon;
  kaldirac: number;
  teminat: number;
  onizleme: AcilisOnizlemesi | null;
  bekleme: AcilisBeklemesi | null;
  mesgul: boolean;
  onizlemeNotu?: string | null;
  karar?: { metin: string; rol: SkRol } | null;
  bilgiCanli: SkCanliDeger[];
  yonSec: (y: Yon) => void;
  teminatSec: (m: number) => void;
  kaldiracDegisiyor: (l: number) => void;
  kaldiracBirakildi: (l: number) => void;
  ac: () => void;
}> = p => {
  const renk = useRenk();
  const o = p.onizleme;
  const sebep = beklemeMetni(p.bekleme);
  return (
    <View testID="p08-kutu" style={[styles.kart, { backgroundColor: renk('kart') }]}>
      <View style={styles.satir}>
        <SkYazi rol="kartBasligi" renk={renk('metin')} tekSatir>{t('sk.train.p08.yeniPozisyon')}</SkYazi>
        <SkBilgiDugmesi kimlik={BILGI_KIMLIGI} canli={p.bilgiCanli} />
        <View style={styles.esnek} />
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p08.izole')}</SkYazi>
      </View>
      <SkSegmentSecici testID="p08-yon" ogeler={YONLER.map(y => ({ deger: y, ad: yonMetni(y) }))} secili={p.yon} acik={!p.mesgul} sec={p.yonSec} />
      <View style={styles.satir}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p08.teminat')}</SkYazi>
        <View style={styles.esnek}>
          <SkSegmentSecici testID="p08-teminat" ogeler={p.teminatlar.map(m => ({ deger: m, ad: usd(m) }))} secili={p.teminat} acik={!p.mesgul} sec={p.teminatSec} />
        </View>
      </View>
      <View style={styles.satir}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p08.kaldirac')}</SkYazi>
        <View style={styles.esnek} />
        <SkYazi testID="p08-kutu-kaldirac" rol="buyukDeger" renk={renk('metin')} mono tekSatir>{kaldiracYazisi(p.kaldirac)}</SkYazi>
      </View>
      <SkKaydirici
        testID="p08-kutu-kaydirici"
        deger={p.kaldirac}
        min={p.kaldiracAraligi.min}
        max={p.kaldiracAraligi.max}
        adim={p.kaldiracAraligi.adim}
        acik={!p.mesgul}
        erisimEtiketi={t('sk.train.p08.kaldirac')}
        erisimDegeri={kaldiracYazisi(p.kaldirac)}
        degisiyor={p.kaldiracDegisiyor}
        birakildi={p.kaldiracBirakildi}
      />
      <Hucre testID="p08-kutu-buyukluk" etiket={t('sk.train.p08.buyukluk')} deger={buyuklukMetni(o, p.taban)} />
      <Hucre testID="p08-kutu-liq" etiket={t('sk.train.p08.liq')} deger={kutuLiqMetni(o)} />
      <Hucre testID="p08-kutu-ucret" etiket={p.ucretEtiketi} deger={o?.acilisUcretiP1x == null ? BOS : ucretMetni(o.acilisUcretiP1x)} rol="zarar" />
      {/* 554 · rol 5: kutunun tek satırları TUŞUN ÜSTÜNDE. */}
      {p.onizlemeNotu ? <SkYuzeyDurumu testID="p08-onizleme-notu" metin={p.onizlemeNotu} renk={renk('soluk')} /> : null}
      {p.karar ? <SkYuzeyDurumu testID="p08-karar" metin={p.karar.metin} renk={renk(p.karar.rol)} /> : null}
      <SkAksiyonTusu testID="p08-ac" bicim="birincil" etiket={acTusMetni(p.yon, p.kaldirac)} acik={p.bekleme === null && !p.mesgul} basildi={p.ac} />
      {sebep ? <SkYuzeyDurumu testID="p08-sebep" metin={sebep} renk={renk('soluk')} /> : null}
    </View>
  );
};

// ── Kare 1–3 · açık pozisyon satırı ────────────────────────────────────────

/** iOS `CountdownSchedule` emsali: funding anına 5 dk'dan çok varken dakikada, yakınken saniyede bir tik (554 K1). */
const useSaat = (hedefMs: number): number => {
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    let z: ReturnType<typeof setTimeout>;
    const tik = () => {
      const n = Date.now();
      setSimdi(n);
      const kalan = hedefMs - n;
      z = setTimeout(tik, kalan > 300_000 ? 60_000 - (n % 60_000) : 1000 - (n % 1000));
    };
    tik();
    return () => clearTimeout(z);
  }, [hedefMs]);
  return simdi;
};

export const P08PozisyonSatiri: React.FC<{
  sembol: string;
  g: Gorunur;
  ucretEtiketi: string;
  kaldiracAraligi: { min: number; max: number; adim: number };
  onizlemeCizgi: number | null;
  canliVar: boolean;
  kaldiracTaslak: number | null;
  not: KaldiracNotu | null;
  mesgul: boolean;
  karar?: { metin: string; rol: SkRol } | null;
  bilgiCanli: SkCanliDeger[];
  kaldiracDegisiyor: (l: number) => void;
  kaldiracBirakildi: (l: number) => void;
  kapat: () => void;
}> = p => {
  const renk = useRenk();
  const { g, canliVar } = p;
  const simdiMs = useSaat(g.funding.sonrakiMs);
  const ara = araHal(g, simdiMs);
  const kilitli = p.mesgul || ara === 'tasfiyeEdiliyor';
  const m = canliVar ? g.mesafe : null;
  const mRol: SkRol = canliVar ? bantRolu(g.bant) : 'soluk';
  const kz = canliVar ? g.kzNetP1x : null;
  const durum = durumSatiri(g, canliVar, ara);
  const nt = notMetni(p.not);
  const l = p.kaldiracTaslak ?? g.kaldirac;
  const kapatAcik = !kilitli && canliVar;
  const borderColor = canliVar && g.uyari === true ? renk('zarar') : 'transparent';
  return (
    <View testID="p08-pozisyon" style={[styles.kart, { backgroundColor: renk('kart'), borderColor }]}>
      <View style={styles.satir}>
        <SkRozet metin={yonMetni(g.yon)} rol={g.yon === 'long' ? 'veri' : 'zarar'} />
        <SkYazi rol="kartBasligi" renk={renk('metin')} tekSatir>{`${kisaAd(p.sembol)} ${kaldiracYazisi(g.kaldirac)}`}</SkYazi>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p08.izole')}</SkYazi>
        <SkBilgiDugmesi kimlik={BILGI_KIMLIGI} canli={p.bilgiCanli} />
        <View style={styles.esnek} />
        <SkYazi testID="p08-kz" rol="buyukDeger" renk={renk(kz === null ? 'soluk' : pnlRolu(kz))} mono tekSatir>{kz === null ? BOS : pnl(kz)}</SkYazi>
      </View>
      <View style={styles.ikiSutun}>
        <View style={styles.sutun}>
          <Hucre etiket={t('sk.m3.piyasa.grafik.giris')} deger={fiyatHane(g.giris, 2)} />
          <Hucre testID="p08-mark" etiket={t('sk.train.p08.mark')} deger={canliVar && g.markFiyat !== null ? fiyatHane(g.markFiyat, 2) : BOS} rol={canliVar ? 'veri' : 'soluk'} />
        </View>
        <View style={styles.sutun}>
          <Hucre testID="p08-liq" etiket={t('sk.train.p08.liq')} deger={cizgiMetni(p.onizlemeCizgi ?? g.tasfiyeFiyati)} rol={p.onizlemeCizgi === null ? 'zarar' : 'amber'} />
          <Hucre etiket={t('sk.train.p08.teminat')} deger={para(g.teminatP1x)} />
        </View>
      </View>
      <Hucre testID="p08-ucret" etiket={p.ucretEtiketi} deger={canliVar && g.ucretP1x !== null ? ucretMetni(g.ucretP1x) : BOS} rol="zarar" />
      <View style={styles.satir}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p08.tasfiyeye')}</SkYazi>
        <View style={styles.esnek} />
        <SkYazi testID="p08-mesafe" rol="buyukDeger" renk={renk(mRol)} mono tekSatir>{m ? yuzde(m.yuzde) : BOS}</SkYazi>
        <SkYazi testID="p08-mesafe-atr" rol="satirMetni" renk={renk(mRol)} mono tekSatir>{m ? atrMetni(m.atr) : ''}</SkYazi>
      </View>
      <TasfiyeGostergesi mesafeAtr={m?.atr ?? null} bant={canliVar ? g.bant : null} olcek={g.olcekAtr} centikler={[g.esikAtr.uyari, g.esikAtr.veri]} />
      {durum ? <SkYuzeyDurumu testID="p08-durum" metin={durum.metin} renk={renk(durum.rol)} /> : null}
      <View style={styles.satir}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.etiket.funding')}</SkYazi>
        <View style={styles.esnek} />
        {ara === 'fundingBekliyor' ? (
          <SkYazi testID="p08-funding" rol="satirMetni" renk={renk('amber')} tekSatir>{t('sk.train.tasfiye.fundingBekliyor')}</SkYazi>
        ) : (
          <SkYazi testID="p08-funding" rol="satirMetni" renk={renk(pnlRolu(g.funding.netP1x))} mono tekSatir>
            {tf('sk.train.p08.fundingSonraki', pnl(g.funding.netP1x), sure(g.funding.sonrakiMs - simdiMs))}
          </SkYazi>
        )}
      </View>
      <View style={styles.satir}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p08.kaldirac')}</SkYazi>
        <View style={styles.esnek} />
        <SkYazi testID="p08-kaldirac" rol="buyukDeger" renk={renk('metin')} mono tekSatir>{kaldiracYazisi(l)}</SkYazi>
      </View>
      <SkKaydirici
        testID="p08-kaydirici"
        deger={l}
        min={p.kaldiracAraligi.min}
        max={p.kaldiracAraligi.max}
        adim={p.kaldiracAraligi.adim}
        acik={!kilitli && canliVar}
        erisimEtiketi={t('sk.train.p08.kaldirac')}
        erisimDegeri={kaldiracYazisi(l)}
        degisiyor={p.kaldiracDegisiyor}
        birakildi={p.kaldiracBirakildi}
      />
      <SkYuzeyDurumu testID="p08-not" metin={nt.metin} renk={renk(nt.rol)} />
      {p.karar ? <SkYuzeyDurumu testID="p08-karar" metin={p.karar.metin} renk={renk(p.karar.rol)} /> : null}
      <SkAksiyonTusu
        testID="p08-kapat"
        etiket={ara === 'tasfiyeEdiliyor' ? t('sk.train.tasfiye.tasfiyeEdiliyor') : t('sk.train.p08.kapat')}
        renk={renk('metin')}
        acik={kapatAcik}
        asgariYukseklik={44}
        basildi={p.kapat}
      />
      {/* İniş d1 Z3: canlı yoksa CLOSE kaydırıcıyla aynı kuralla kilitli + sebep (sunucu da 409 der). */}
      {!canliVar && ara !== 'tasfiyeEdiliyor' ? <SkYuzeyDurumu testID="p08-kapat-sebep" metin={t('sk.train.p08.akisYok')} renk={renk('soluk')} /> : null}
    </View>
  );
};

// ── Kare 5 · son kapanış + karne bölümü ───────────────────────────────────

const KARNE_ROLU: Readonly<Record<KarneRolu, SkRol>> = { metin: 'metin', soluk: 'soluk', veri: 'veri', zarar: 'zarar' };

/** Kapanan P08 pozisyonunun kartı (pilot kare 5) — karnenin tur bölümünde (iOS `SKKarne` › `SKP08SonKapanis`). */
export const P08SonKapanis: React.FC<{ tur: Pick<Tur, 'sonuc'>; ucretOrani: number | null }> = ({ tur, ucretOrani }) => {
  const renk = useRenk();
  const k = tur.sonuc ? sonKapanis(tur.sonuc, ucretOrani) : null;
  if (!k) return null;
  return (
    <View testID="p08-son-kapanis" style={styles.karne}>
      <View style={styles.satir}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{k.baslik}</SkYazi>
        <View style={styles.esnek} />
        <SkYazi testID="p08-son-sure" rol="etiket" renk={renk('soluk')} mono tekSatir>{k.sure}</SkYazi>
      </View>
      <View style={styles.satir}>
        <SkRozet testID="p08-son-rozet" metin={k.rozet} rol={KARNE_ROLU[k.rozetRolu]} />
        <SkYazi rol="satirMetni" renk={renk('metin')} mono tekSatir>{k.ozet}</SkYazi>
      </View>
      {k.satirlar.map((s, i) => s.ek ? (
        // Z1: değer rolünde metin + ` · ` + veri rolünde parça (pilot BAŞA BAŞ «0.41 ATR»), tek satır.
        <View key={i} style={styles.satir}>
          <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{s.etiket}</SkYazi>
          <View style={styles.esnek} />
          <SkYazi rol="satirMetni" renk={renk(KARNE_ROLU[s.rol])} mono tekSatir>
            {`${s.deger} · `}
            <SkYazi rol="satirMetni" renk={renk('veri')} mono>{s.ek}</SkYazi>
          </SkYazi>
        </View>
      ) : (
        <KarneSatiri key={i} etiket={s.etiket} deger={s.deger} rol={KARNE_ROLU[s.rol]} />
      ))}
    </View>
  );
};

/** P08 karne bölümü (iOS `SKKalipKarnesi` › `case "P08"`): POSITIONS · IFLAS «Campaign over» rozeti. */
export const P08Karnesi: React.FC<KalipKarnesiProps> = ({ karne }) => {
  const s = p08KarneSatirlari(karne);
  return (
    <View testID="p08-karne" style={styles.karne}>
      {s.map((x, i) => x.deger === '' ? (
        <View key={i} style={styles.satir}><SkRozet metin={x.etiket} rol={KARNE_ROLU[x.rol]} /></View>
      ) : (
        <KarneSatiri key={i} etiket={x.etiket} deger={x.deger} rol={KARNE_ROLU[x.rol]} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  kart: { gap: 8, padding: 12, borderRadius: OLCU.cipKosesi, borderWidth: 1, borderColor: 'transparent' },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hucre: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  ikiSutun: { flexDirection: 'row', gap: 12 },
  sutun: { flex: 1, gap: 4 },
  gosterge: { gap: 4 },
  ray: { height: 6, borderRadius: 3, overflow: 'hidden' },
  dolgu: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 3 },
  centik: { position: 'absolute', top: 0, bottom: 0, width: 1.5 },
  centikSatiri: { flexDirection: 'row', alignItems: 'center', height: 14 },
  centikEtiketi: { position: 'absolute', width: 40, alignItems: 'center' },
  karne: { gap: 6 },
});
