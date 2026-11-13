/**
 * TRAIN · P07 parçaları (R-6) — iOS `SKP07Parcalari.swift` (`SKDefterMerdiveni` · `SKTahminSutunu` · `SKP07SayacOrtusu`) +
 * `SKP07Karnesi.swift` (`SKP07TurDefteri` · `SKP07Iz` · `SKP07Karnesi`) görünümleri (iOS 1731cd52).
 *
 * Mini merdiven DERİNLİK çizimidir, fiyat grafiği değil: `react-native-svg` (A5 kararı: Skia eklenmez; KARAR 142 yazılı
 * istisnası «likidite merdiveni derinlik çizimi»). Noktalar ve eksen SUNUCUNUN (S-P07 önizlemesi, [0, 1]); bileşen toplamaz,
 * ölçek seçmez — yalnız yerleştirir (`likidite/sunum.yer`). Kesik çizgi = `TUTAR`. Dokunuş → en yakın basamak.
 * Defter yoksa «OFFLINE» (eski defter çizilmez). Kare 3/4 satırları saf katmandan (`likidite/karne.ts`).
 */
import React from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Svg, { Line, Polyline } from 'react-native-svg';
import { SkRozet } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../ekran/tema';
import { kisa as kisaDolar } from '../../../para/sanalDolar';
import { seciliParaDili, yuzdeSabit } from '../../../sayi/sayi';
import { fx } from '../../../fx/fx';
import { t } from '../dil';
import { kisaAd } from '../defter/sunum';
import { KILITLI_OPAKLIK } from '../parcalar/SkSegmentSecici';
import type { LikiditeOnizlemeDto } from '../sozlesme/sunucu';
import * as S from '../likidite/sunum';
import * as K from '../likidite/karne';
import type { HamNesne, Sefer, Tur } from '../tipler';

type Olcek = LikiditeOnizlemeDto['olcek'];
type Parite = LikiditeOnizlemeDto['pariteler'][number];
type Nokta = { x: number; y: number };

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

/** Pilot `mini(cv, sym)`: log-x kümülatif alış merdiveni (veri), kesik `TUTAR` (amber), tahmin çizgisi (amber, 2). */
export const DefterMerdiveni: React.FC<{ noktalar: readonly Nokta[] | null; olcek: Olcek | null; tahmin: number | null; dokun?: ((b: number) => void) | null; testID?: string }> = ({
  noktalar, olcek, tahmin, dokun, testID = 'p07-merdiven',
}) => {
  const renk = useRenk();
  const [w, setW] = React.useState(0);
  const h = Math.max(0, S.MERDIVEN_YUKSEKLIGI - S.ALT_PAY);
  const basamaklar = olcek?.basamaklar ?? [];
  const dil = seciliParaDili();
  const yer = (x: number, y: number) => S.yer(x, y, w, h);
  const bas = (e: GestureResponderEvent) => {
    if (!dokun || noktalar === null || !(w > 0)) return;
    const b = S.enYakinBasamak(e.nativeEvent.locationX / w, basamaklar);
    if (b === null) return;
    fx.his('light');
    dokun(b);
  };
  const tx = tahmin === null ? null : S.basamakX(tahmin, basamaklar);
  const secili = olcek ? S.eksenEtiketSecimi(olcek.etiketler.length, w, S.UCLAR_ESIGI) : [];
  const son = olcek?.etiketler[olcek.etiketler.length - 1]?.yuzde;
  return (
    <Pressable testID={testID} onPress={bas} disabled={!dokun || noktalar === null} accessible={false} importantForAccessibility="no-hide-descendants"
      onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)} style={styles.merdiven}>
      {w > 0 && olcek ? (
        <Svg width={w} height={h}>
          {olcek.etiketler.map(e => {
            const x = yer(e.x, 0).x;
            return <Line key={`g${e.yuzde}`} x1={x} y1={0} x2={x} y2={h} stroke={renk('cizgi')} strokeWidth={1} />;
          })}
          <Line testID="p07-tutar-cizgisi" x1={0} y1={yer(0, olcek.tutarY).y} x2={w} y2={yer(0, olcek.tutarY).y} stroke={renk('amber')} strokeWidth={1} strokeDasharray="3,3" />
          {noktalar && noktalar.length ? (
            <Polyline testID="p07-merdiven-cizgisi" points={noktalar.map(n => { const p = yer(n.x, n.y); return `${p.x},${p.y}`; }).join(' ')} fill="none" stroke={renk('veri')} strokeWidth={1.5} />
          ) : null}
          {tx !== null ? <Line testID="p07-tahmin-cizgisi" x1={yer(tx, 0).x} y1={0} x2={yer(tx, 0).x} y2={h} stroke={renk('amber')} strokeWidth={2} /> : null}
        </Svg>
      ) : null}
      {noktalar === null ? (
        <SkYazi testID="p07-merdiven-offline" rol="rozet" renk={renk('amber')} tekSatir style={styles.offline}>{t('sk.train.p07.cevrimdisiKisa')}</SkYazi>
      ) : null}
      {olcek && w > 0 ? secili.map(i => {
        const e = olcek.etiketler[i];
        return (
          <SkYazi key={`e${e.yuzde}`} rol="satir" renk={renk('soluk')} tekSatir style={[styles.eksen, { left: yer(e.x, 0).x - 20, top: h }]}>
            {S.eksenEtiketi(e.yuzde, e.yuzde === son, dil)}
          </SkYazi>
        );
      }) : null}
    </Pressable>
  );
};

/** Pilot `.kol`: bir parite — ad · 24 saat hacmi · merdiven · ▲ TAHMİN ▼ · GERÇEK. Defter yok → merdiven OFFLINE, ▲▼ kapalı. */
export const TahminSutunu: React.FC<{
  sembol: string; parite: Parite | null; olcek: Olcek | null; merdiven: readonly number[]; tahmin: number | null; acik: boolean; sec: (b: number) => void;
}> = ({ sembol, parite, olcek, merdiven, tahmin, acik, sec }) => {
  const renk = useRenk();
  const dil = seciliParaDili();
  const degisebilir = acik && !!parite?.defter;
  // iOS `adimTusu`: 1 pt çizgi çerçeve · köşe 4 · en az 32 pt · işaret `.rozet` veri rengi; kilitliyken soluk ve dokunulmaz.
  const adimTusu = (isaret: string, yon: number) => (
    <Pressable testID={`p07-adim-${sembol}-${yon > 0 ? 'yukari' : 'asagi'}`} disabled={!degisebilir} accessibilityRole="button"
      accessibilityLabel={t(yon > 0 ? 'sk.train.p07.daha' : 'sk.train.p07.dahaAz')}
      onPress={() => { fx.his('light'); const b = S.adim(tahmin, yon, merdiven); if (b !== null) sec(b); }}
      style={[styles.adim, { borderColor: renk('cizgi') }, !degisebilir && styles.kilitli]}>
      <SkYazi rol="rozet" renk={renk('veri')} tekSatir>{isaret}</SkYazi>
    </Pressable>
  );
  return (
    <View testID={`p07-sutun-${sembol}`} style={[styles.sutun, { backgroundColor: renk('kart') }]}>
      <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>
        {kisaAd(sembol)}<SkYazi rol="satirMetni" renk={renk('soluk')}>/USDT</SkYazi>
      </SkYazi>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p07.hacim')}</SkYazi>
      <SkYazi rol="satirMetni" renk={renk('metin')} mono tekSatir>{parite?.hacim ? kisaDolar(parite.hacim.hacimUsd, dil) : '—'}</SkYazi>
      <DefterMerdiveni testID={`p07-merdiven-${sembol}`} noktalar={parite?.defter?.cizgi ?? null} olcek={olcek} tahmin={tahmin}
        dokun={degisebilir ? b => { if (merdiven.includes(b)) sec(b); } : null} />
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p07.tahmin')}</SkYazi>
      {adimTusu('▲', 1)}
      <SkYazi testID={`p07-tahmin-${sembol}`} rol="buyukDeger" renk={renk(tahmin === null ? 'soluk' : 'amber')} mono tekSatir style={styles.orta}>
        {tahmin === null ? '?' : yuzdeSabit(-tahmin, dil, S.tahminHanesi(tahmin))}
      </SkYazi>
      {adimTusu('▼', -1)}
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p07.gercek')}</SkYazi>
      <SkYazi rol="satirMetni" renk={renk('soluk')} tekSatir style={styles.orta}>—</SkYazi>
    </View>
  );
};

/** Pilot `#t-sayac`: kilitten sonra satış sayacı; hedef sunucunun anı; 0'da sonuç gelmediyse «READING THE BOOK…». */
export const SayacOrtusu: React.FC<{ hedefMs: number }> = ({ hedefMs }) => {
  const renk = useRenk();
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    const id = setInterval(() => setSimdi(Date.now()), 250);
    return () => clearInterval(id);
  }, []);
  const evre = S.sayacEvresi(hedefMs - simdi);
  return (
    <View testID="p07-sayac" style={[StyleSheet.absoluteFill, styles.ortuKap, { backgroundColor: renk('zemin', 0.85) }]}>
      <View style={[styles.ortuKart, { backgroundColor: renk('kart') }]}>
        {evre.tur === 'sayiyor' ? (
          <>
            <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p07.sayac')}</SkYazi>
            <SkYazi testID="p07-sayac-n" rol="buyukDeger" renk={renk('metin')} mono tekSatir>{String(evre.n)}</SkYazi>
          </>
        ) : (
          <SkYazi testID="p07-okunuyor" rol="buyukDeger" renk={renk('metin')} tekSatir>{t('sk.train.p07.okunuyor')}</SkYazi>
        )}
        <SkYazi rol="satirMetni" renk={renk('soluk')} style={styles.ortala}>{t('sk.train.p07.sayacNotu')}</SkYazi>
      </View>
    </View>
  );
};

// ── Kare 3/4 · tur defteri (iOS `SKP07TurDefteri`) ──────────────────────────

const rolRengi = (r: K.Rol): SkRol => r;

const SatirGorunumu: React.FC<{ s: K.Satir }> = ({ s }) => {
  const renk = useRenk();
  return (
    <View style={styles.satir}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{s.etiket}</SkYazi>
      <View style={styles.esnek} />
      <SkYazi rol="satirMetni" renk={renk('metin')} mono tekSatir>
        {s.deger.map((p, i) => <SkYazi key={i} rol="satirMetni" renk={renk(rolRengi(p.rol))} mono>{p.metin}</SkYazi>)}
      </SkYazi>
    </View>
  );
};

/** Pilot `iz` (:478): üst çizgi, tahmin (vurgu) ve gerçek (zarar) işaretleri, altında ölçek. */
const IzGorunumu: React.FC<{ iz: K.Iz; olcek: readonly K.Olcek[] }> = ({ iz, olcek }) => {
  const renk = useRenk();
  const [w, setW] = React.useState(0);
  const secili = S.eksenEtiketSecimi(olcek.length, w, S.UCLAR_ESIGI);
  return (
    <View testID="p07-iz" style={styles.iz} onLayout={e => setW(e.nativeEvent.layout.width)} accessible={false} importantForAccessibility="no-hide-descendants">
      <View style={[styles.izCizgi, { backgroundColor: renk('cizgi') }]} />
      <View testID="p07-iz-tahmin" style={[styles.izIsaret, { left: w * iz.tahmin - 1, backgroundColor: renk('vurgu') }]} />
      <View testID="p07-iz-gercek" style={[styles.izIsaret, { left: w * iz.gercek - 1, backgroundColor: renk('zarar') }]} />
      {w > 0 ? secili.map(i => (
        <SkYazi key={olcek[i].metin} rol="satir" renk={renk('soluk')} tekSatir style={[styles.izEtiket, { left: w * olcek[i].konum - 20 }]}>{olcek[i].metin}</SkYazi>
      )) : null}
    </View>
  );
};

export const TurDefteriGorunumu: React.FC<{ d: K.TurDefteri }> = ({ d }) => {
  const renk = useRenk();
  const puan = d.ozet[0]?.deger[0];
  return (
    <View testID="p07-tur-defteri" style={styles.dikey8}>
      <View style={styles.satir}>
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{d.baslik}</SkYazi>
        <View style={styles.esnek} />
        <SkYazi rol="etiket" renk={renk('soluk')} mono tekSatir>{d.dolum}</SkYazi>
      </View>
      {d.pariteler.map(p => (
        <View key={p.sembol} testID="p07-parite-karti" style={[styles.kart, { borderColor: renk('cizgi') }]}>
          <View style={styles.satir}>
            <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{kisaAd(p.sembol)}</SkYazi>
            {p.makas ? <SkYazi rol="etiket" renk={renk('soluk')} mono tekSatir>{p.makas}</SkYazi> : null}
            <View style={styles.esnek} />
            <SkRozet testID="p07-puan" metin={p.puan.metin} rol={rolRengi(p.puan.rol)} />
          </View>
          {p.satirlar.map((s, i) => <SatirGorunumu key={i} s={s} />)}
        </View>
      ))}
      <View style={styles.dikey4}>{d.ozet.map((s, i) => <SatirGorunumu key={i} s={s} />)}</View>
      <SkYazi rol="satirMetni" renk={renk('soluk')} mono>{d.kilit}</SkYazi>
      <View testID="p07-iz-karti" style={[styles.kart, { borderColor: renk('cizgi') }]}>
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{t('sk.train.p07.karne.izBaslik')}</SkYazi>
        {d.pariteler.map(p => (
          <View key={p.sembol} style={styles.dikey4}>
            {p.satirlar[0] ? (
              <View style={styles.satir}>
                <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{kisaAd(p.sembol)}</SkYazi>
                <View style={styles.esnek} />
                <SkYazi rol="satirMetni" renk={renk('metin')} mono tekSatir>
                  {p.satirlar[0].deger.map((x, i) => <SkYazi key={i} rol="satirMetni" renk={renk(rolRengi(x.rol))} mono>{x.metin}</SkYazi>)}
                </SkYazi>
              </View>
            ) : null}
            {p.iz ? <IzGorunumu iz={p.iz} olcek={d.olcek} /> : null}
          </View>
        ))}
        <SkYazi rol="satirMetni" renk={renk('soluk')} tekSatir>
          <SkYazi rol="satirMetni" renk={renk('vurgu')}>▮ </SkYazi>{`${t('sk.train.p07.karne.izTahmin')} · `}
          <SkYazi rol="satirMetni" renk={renk('zarar')}>▮ </SkYazi>{t('sk.train.p07.karne.izGercek')}
        </SkYazi>
      </View>
      <View style={styles.satir}>
        <SkRozet testID="p07-tamam" metin={d.tamam} rol="veri" />
        <View style={styles.esnek} />
        {puan ? <SkYazi rol="buyukDeger" renk={renk('metin')} mono tekSatir>{puan.metin}</SkYazi> : null}
      </View>
    </View>
  );
};

/** Kapanan P07 turunun defteri (iOS `SKKarne` › `SKP07TurDefteri`): seferin kapanan turlarının puanları sırasıyla, ders sabitleri. */
export const P07TurBolumu: React.FC<{ tur: Tur; sefer: Sefer; sabitler: Readonly<Record<string, { deger: unknown } | undefined>> }> = ({ tur, sefer, sabitler }) => {
  const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  const d = tur.sonuc ? K.turDefteri(tur.sonuc, {
    sira: tur.sira, sembol: tur.sembol, hedefTur: sefer.hedefTur,
    seferPuanlari: sefer.turlar.filter(x => x.durum === 'KAPANDI').sort((a, b) => a.sira - b.sira).flatMap(x => { const p = sayi(x.sonuc?.puan); return p === null ? [] : [p]; }),
    kaymaTaban: sayi(sabitler.KAYMA_TABAN?.deger), kilitSn: sayi(sabitler.KILIT_SN?.deger), merdiven: K.merdivenOku(sabitler.MERDIVEN?.deger),
  }, seciliParaDili()) : null;
  return d ? <TurDefteriGorunumu d={d} /> : null;
};

/** P07 karne bölümü (iOS `SKKalipKarnesi` › `SKP07Karnesi`): TOTAL SCORE. */
export const P07Karnesi: React.FC<{ karne: HamNesne }> = ({ karne }) => <P07KarneSatirlari satirlar={K.karneSatirlari(karne, seciliParaDili())} />;

/** P07 karne bölümü (iOS `SKP07Karnesi`): TOTAL SCORE. */
export const P07KarneSatirlari: React.FC<{ satirlar: readonly K.Satir[] }> = ({ satirlar }) => (
  <View testID="p07-karne" style={styles.dikey4}>{satirlar.map((s, i) => <SatirGorunumu key={i} s={s} />)}</View>
);

const styles = StyleSheet.create({
  merdiven: { height: S.MERDIVEN_YUKSEKLIGI, width: '100%' },
  offline: { position: 'absolute', left: 4, top: 4 },
  eksen: { position: 'absolute', width: 40, textAlign: 'center' },
  sutun: { flex: 1, gap: 4, padding: 6, borderRadius: 6 },
  kilitli: { opacity: KILITLI_OPAKLIK },
  adim: { minHeight: 32, borderWidth: 1, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  orta: { textAlign: 'center', alignSelf: 'stretch' },
  ortuKap: { alignItems: 'center', justifyContent: 'center' },
  ortuKart: { alignItems: 'center', gap: 6, padding: 12, borderRadius: 6, maxWidth: 300 },
  ortala: { textAlign: 'center' },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  dikey4: { gap: 4 },
  dikey8: { gap: 8 },
  kart: { gap: 4, padding: 8, borderWidth: 1, borderRadius: 8 },
  iz: { height: 18, width: '100%' },
  izCizgi: { position: 'absolute', left: 0, right: 0, top: 6, height: 1 },
  izIsaret: { position: 'absolute', top: 2, width: 2, height: 9 },
  izEtiket: { position: 'absolute', top: 10, width: 40, textAlign: 'center' },
});
