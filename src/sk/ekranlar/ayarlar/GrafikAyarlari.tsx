/**
 * A-15 · GRAPHICS — iOS `Components/Settings/GraphicsSettingsView` (567 satır).
 *
 * DISPLAY (cihaz paneli + FPS tavanı + render ölçeği + FPS sayacı) · QUALITY
 * PRESET (altı kart; seçili kart tam dökümü açar; `custom`a düşünce son
 * seçilenin dökümü açık kalır — iOS "layout sabitliği") · EFFECTS (sekiz kanal
 * + şiddet). Değerlerin evi `efekt.ts` (iOS anahtarlarıyla).
 *
 * DÜRÜSTLÜK: bir kontrol yalnız onu OKUYAN bir Android katmanı varsa açıktır
 * (`tuketiciVarMi`). Yoksa yerinde durur, KİLİTLİ ve soluktur, tek satır
 * durumu NOT AVAILABLE — iOS'un "sahte ayar yok" sözü Android'de de tutar.
 * Bugün (ölçüldü) hiçbir kanalın tüketicisi yok → panel salt okunur.
 *
 * Cihaz: native panel pikseli ölçülür (`Dimensions` × yoğunluk). Yenileme
 * TAVANI RN'den okunamaz (yerel modül yok) → UNMEASURED (ZeroLaw), "%d Hz"
 * cümlesinde "—"; tahmin yazılmaz. Şiddet iOS'ta kaydırıcı; burada ±5'lik
 * adım (aynı aralık 50–130, aynı adım).
 */
import React, { useEffect, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { aT, aTf } from './dil';
import { AnahtarSatiri, AyarEkrani, AyarKarti, Ayrac, BolumBasligi, DurumSatiri, Yazi } from './bilesenler';
import {
  KALITELER,
  ON_AYARLAR,
  OZEL,
  tuketiciVarMi,
  useEfektAyarlari,
  type EfektKanali,
  type Kalite,
  type Kanallar,
} from './efekt';
import { bildirilen, SIFIR } from './kurallar';
import { oranMetni, seciliParaDili } from '../../sayi/sayi';

/** RN'den okunamayan yenileme tavanı (bir yerel modül doğarsa burası değişir). */
export const ekranTavaniHz = (): number | null => null;

/** `1080 × 2400 px · @2.625x` (iOS `nativeBounds` + `scale`). */
export const panelOlcusu = (): string => {
  const { width, height, scale } = Dimensions.get('screen');
  const kisa = Math.round(Math.min(width, height) * scale);
  const uzun = Math.round(Math.max(width, height) * scale);
  return `${kisa} × ${uzun} px · @${Number(scale.toFixed(3))}x`;
};

const KANAL_SATIRLARI: { kanal: keyof Kanallar | 'motion'; ad: string }[] = [
  { kanal: 'pops', ad: 'pops' },
  { kanal: 'flashes', ad: 'flash' },
  { kanal: 'screenShake', ad: 'shake' },
  { kanal: 'glow', ad: 'glow' },
  { kanal: 'slash', ad: 'slash' },
  { kanal: 'ambient', ad: 'ambient' },
  { kanal: 'celebrations', ad: 'celebrations' },
  { kanal: 'motion', ad: 'motion' },
];

const MATRIS: { kanal: keyof Kanallar; ad: string }[] = [
  { kanal: 'pops', ad: 'pops' },
  { kanal: 'flashes', ad: 'flash' },
  { kanal: 'screenShake', ad: 'shake' },
  { kanal: 'glow', ad: 'glow' },
  { kanal: 'slash', ad: 'slash' },
  { kanal: 'ambient', ad: 'ambient' },
  { kanal: 'celebrations', ad: 'celebrate' },
];

const ON_AYAR_KANALLARI: EfektKanali[] = [...MATRIS.map(m => m.kanal), 'intensity', 'maxFPS', 'renderScale'];
const yuzde = (x: number) => oranMetni(Math.round(x * 100), seciliParaDili(), 0);

export const GrafikAyarlari: React.FC = () => {
  const t = useTema();
  const d = useEfektAyarlari();
  const yukle = useEfektAyarlari(s => s.yukle);
  const [acilan, setAcilan] = useState<string | null>(null);
  const eksik = aT('sk.caravan.official.eksik');

  useEffect(() => {
    yukle();
  }, [yukle]);
  // Layout sabitliği — yüklenen ön ayarın dökümü, `custom`a geçişte de açık kalsın.
  useEffect(() => {
    if (d.yuklendi && d.quality !== OZEL && acilan === null) setAcilan(d.quality);
  }, [d.yuklendi, d.quality, acilan]);

  const hz = ekranTavaniHz();
  const fpsAciklama =
    d.maxFPS === 60 ? aT('settings.graphics.fps.60')
      : d.maxFPS === 30 ? aT('settings.graphics.fps.30')
        : aTf('settings.graphics.fps.native', '', bildirilen(hz));
  const olcek = Math.round(d.renderScale * 100);
  const olcekAciklama = aT(olcek === 75 ? 'settings.graphics.scale.75' : olcek === 50 ? 'settings.graphics.scale.50' : 'settings.graphics.scale.100');
  const onAyarAcik = ON_AYAR_KANALLARI.some(tuketiciVarMi);
  const ozel = d.quality === OZEL;

  return (
    <AyarEkrani baslik={aT('page.graphics')} testID="ayar-grafik">
      {/* ── DISPLAY ── */}
      <BolumBasligi baslik={aT('settings.graphics.section.display')} />
      <AyarKarti>
        <SpecSatiri etiket={aT('settings.graphics.spec.refreshCeiling')} deger={hz ? `${hz} Hz` : SIFIR.unmeasured} testID="ayar-grafik-hz" />
        <Ayrac />
        <SpecSatiri etiket={aT('settings.graphics.spec.nativePanel')} deger={panelOlcusu()} testID="ayar-grafik-panel" />
        <Ayrac />
        <Yazi rol="kartBasligi">{aT('settings.graphics.frameRateLimit')}</Yazi>
        <Segment
          testID="ayar-grafik-fps"
          kanal="maxFPS"
          secenekler={[[0, aT('settings.graphics.native')], [60, '60'], [30, '30']]}
          secili={d.maxFPS}
          sec={v => d.ayarla('maxFPS', v)}
          eksik={eksik}
        />
        <Yazi rol="satirMetni" renk="soluk">{fpsAciklama}</Yazi>
        <Ayrac />
        <Yazi rol="kartBasligi">{aT('settings.graphics.renderScale')}</Yazi>
        <Segment
          testID="ayar-grafik-olcek"
          kanal="renderScale"
          secenekler={[100, 75, 50].map(v => [v, oranMetni(v, seciliParaDili(), 0)] as [number, string])}
          secili={olcek}
          sec={v => d.ayarla('renderScale', v / 100)}
          eksik={eksik}
        />
        <Yazi rol="satirMetni" renk="soluk">{olcekAciklama}</Yazi>
        <Ayrac />
        <AnahtarSatiri
          testID="ayar-grafik-sayac"
          baslik={aT('settings.graphics.fpsCounter')}
          alt={aT('settings.graphics.fpsCounter.detail')}
          acik={d.fpsCounter}
          degisti={v => d.ayarla('fpsCounter', v)}
          kilitli={!tuketiciVarMi('fpsCounter')}
          durum={eksik}
        />
      </AyarKarti>

      {/* ── QUALITY PRESET ── */}
      <BolumBasligi baslik={aT('settings.graphics.section.preset')} />
      {!onAyarAcik ? <DurumSatiri testID="ayar-grafik-onayar-durum" metin={eksik} /> : null}
      {ozel ? (
        <View testID="ayar-grafik-ozel" style={[stil.ozel, { borderColor: t.renk.amber, borderRadius: t.olcu.kartKosesi }]}>
          <Yazi rol="satirMetni" renk="amber">{aT('settings.graphics.custom')}</Yazi>
        </View>
      ) : null}
      <View style={[stil.kartlar, onAyarAcik ? null : stil.soluk]}>
        {KALITELER.map(q => (
          <OnAyarKarti
            key={q}
            q={q}
            secili={d.quality === q}
            dokumAcik={d.quality === q || (ozel && acilan === q)}
            kilitli={!onAyarAcik}
            sec={() => {
              setAcilan(q);
              d.onAyarSec(q);
            }}
          />
        ))}
      </View>

      {/* ── EFFECTS ── */}
      <BolumBasligi baslik={aT('settings.graphics.section.effects')} />
      <AyarKarti>
        {KANAL_SATIRLARI.map((k, i) => (
          <React.Fragment key={k.kanal}>
            {i > 0 ? <Ayrac /> : null}
            <AnahtarSatiri
              testID={`ayar-grafik-fx-${k.kanal}`}
              baslik={aT(`settings.graphics.fx.${k.ad}`)}
              alt={aT(`settings.graphics.fx.${k.ad}.detail`)}
              acik={d[k.kanal]}
              degisti={v => d.ayarla(k.kanal, v)}
              kilitli={!tuketiciVarMi(k.kanal)}
              durum={eksik}
            />
          </React.Fragment>
        ))}
        <Ayrac />
        <Yazi rol="kartBasligi">{aT('settings.graphics.intensity')}</Yazi>
        <Siddet deger={d.intensity} kilitli={!tuketiciVarMi('intensity')} eksik={eksik} ayarla={v => d.ayarla('intensity', v)} />
        <Yazi rol="satirMetni" renk="soluk">{aT('settings.graphics.intensity.detail')}</Yazi>
      </AyarKarti>
      <Yazi rol="satirMetni" renk="solukIkincil" style={stil.dipnot}>{aT('settings.graphics.footer')}</Yazi>
    </AyarEkrani>
  );
};

const SpecSatiri: React.FC<{ etiket: string; deger: string; testID: string }> = ({ etiket, deger, testID }) => (
  <View style={stil.spec}>
    <Yazi rol="etiket" renk="soluk" tekSatir style={stil.esnek}>{etiket}</Yazi>
    <Yazi testID={testID} rol="satirMetni" tekSatir style={stil.mono}>{deger}</Yazi>
  </View>
);

/** iOS kapsül segmented — zaten seçili olana basınca his YOK (olmayan değişikliği onaylamaz). */
const Segment: React.FC<{
  testID: string;
  kanal: EfektKanali;
  secenekler: [number, string][];
  secili: number;
  sec: (v: number) => void;
  eksik: string;
}> = ({ testID, kanal, secenekler, secili, sec, eksik }) => {
  const t = useTema();
  const kilitli = !tuketiciVarMi(kanal);
  return (
    <View style={stil.dikey6}>
      <View style={[stil.segment, kilitli ? stil.soluk : null]}>
        {secenekler.map(([v, etiket]) => {
          const on = v === secili;
          return (
            <Pressable
              key={v}
              testID={`${testID}-${v}`}
              accessibilityRole="button"
              accessibilityState={{ selected: on, disabled: kilitli }}
              disabled={kilitli}
              onPress={() => {
                if (on) return;
                his('secim');
                sec(v);
              }}
              style={[stil.segmentTus, on ? { borderColor: t.renk.vurgu, backgroundColor: t.renk.vurgu } : { borderColor: t.renk.cizgi }]}
            >
              <Yazi rol="rozet" renk={on ? 'vurguUstu' : 'soluk'} tekSatir>{etiket}</Yazi>
            </Pressable>
          );
        })}
      </View>
      {kilitli ? <Yazi testID={`${testID}-durum`} rol="satir" renk="soluk" tekSatir>{eksik}</Yazi> : null}
    </View>
  );
};

const Siddet: React.FC<{ deger: number; kilitli: boolean; eksik: string; ayarla: (v: number) => void }> = ({ deger, kilitli, eksik, ayarla }) => {
  const t = useTema();
  // iOS `Slider(in: 0.5...1.3, step: 0.05)`
  const adim = (yon: 1 | -1) => {
    const v = Math.round((deger + yon * 0.05) * 100) / 100;
    if (v < 0.5 - 1e-9 || v > 1.3 + 1e-9) return;
    // iOS Slider.onChange yalnız markCustom() — haptiksiz.
    ayarla(v);
  };
  return (
    <View style={stil.dikey6}>
      <View style={[stil.siddet, kilitli ? stil.soluk : null]}>
        <Pressable testID="ayar-grafik-siddet-eksi" accessibilityRole="button" disabled={kilitli} onPress={() => adim(-1)} style={[stil.adim, { borderColor: t.renk.cizgi }]}>
          <Yazi rol="tus">−</Yazi>
        </Pressable>
        <View style={[stil.cubuk, { backgroundColor: t.renk.cizgi }]}>
          <View style={[stil.dolgu, { width: `${((deger - 0.5) / 0.8) * 100}%`, backgroundColor: t.renk.vurgu }]} />
        </View>
        <Pressable testID="ayar-grafik-siddet-arti" accessibilityRole="button" disabled={kilitli} onPress={() => adim(1)} style={[stil.adim, { borderColor: t.renk.cizgi }]}>
          <Yazi rol="tus">+</Yazi>
        </Pressable>
        <Yazi testID="ayar-grafik-siddet" rol="satirMetni" renk="vurgu" style={[stil.mono, stil.siddetYuzde]}>{yuzde(deger)}</Yazi>
      </View>
      {kilitli ? <Yazi testID="ayar-grafik-siddet-durum" rol="satir" renk="soluk" tekSatir>{eksik}</Yazi> : null}
    </View>
  );
};

const OnAyarKarti: React.FC<{ q: Kalite; secili: boolean; dokumAcik: boolean; kilitli: boolean; sec: () => void }> = ({
  q, secili, dokumAcik, kilitli, sec,
}) => {
  const t = useTema();
  const o = ON_AYARLAR[q];
  return (
    <Pressable
      testID={`ayar-grafik-onayar-${q}`}
      accessibilityRole="button"
      accessibilityState={{ selected: secili, disabled: kilitli }}
      disabled={kilitli}
      onPress={() => {
        his('secim');
        sec();
      }}
      style={[t.rol.kart, stil.onAyar, secili ? { borderColor: t.renk.vurguCerceve } : null]}
    >
      <View style={stil.onAyarUst}>
        <View style={stil.esnek}>
          <Yazi rol="kartBasligi">{aT(`settings.graphics.preset.${q}`)}</Yazi>
          <Yazi rol="satirMetni" renk="soluk">{aT(`settings.graphics.preset.sub.${q}`)}</Yazi>
        </View>
        {/* Enerji: beş nokta, dolu sayı tüketim sırası (ultra 6 → beşi dolu). */}
        <View style={stil.enerji} accessibilityLabel={`${o.energyRank}`}>
          {[0, 1, 2, 3, 4].map(i => (
            <View key={i} style={[stil.nokta, { backgroundColor: i < o.energyRank ? t.renk.vurgu : t.renk.cizgi }]} />
          ))}
        </View>
        <Yazi rol="kartBasligi" renk={secili ? 'vurgu' : 'solukIkincil'}>{secili ? '●' : '○'}</Yazi>
      </View>
      {dokumAcik ? (
        <View testID={`ayar-grafik-dokum-${q}`} style={stil.dikey8}>
          <View style={stil.cipler}>
            <Cip etiket={aT('settings.graphics.chip.intensity')} deger={yuzde(o.intensity)} />
            <Cip etiket={aT('settings.graphics.chip.ambient')} deger={o.maxFPS === 0 ? aT('settings.graphics.native') : `${o.maxFPS} FPS`} />
            <Cip etiket={aT('settings.graphics.chip.scale')} deger={yuzde(o.renderScale)} />
          </View>
          <View style={stil.matris}>
            {MATRIS.map(m => (
              <Yazi key={m.kanal} rol="satir" renk={o.config[m.kanal] ? 'kazanc' : 'solukIkincil'}>
                {`${o.config[m.kanal] ? '✓' : '✕'} ${aT(`settings.graphics.ch.${m.ad}`)}`}
              </Yazi>
            ))}
          </View>
          {Array.from({ length: o.dokum }, (_, i) => (
            <Yazi key={i} rol="satirMetni" renk="soluk">{`• ${aT(`settings.graphics.preset.d.${q}.${i + 1}`)}`}</Yazi>
          ))}
        </View>
      ) : null}
    </Pressable>
  );
};

const Cip: React.FC<{ etiket: string; deger: string }> = ({ etiket, deger }) => {
  const t = useTema();
  return (
    <View style={[stil.cip, { backgroundColor: t.renk.vurgu10, borderRadius: t.olcu.cipKosesi }]}>
      <Yazi rol="etiket" renk="soluk" tekSatir>{etiket}</Yazi>
      <Yazi rol="rozet" renk="vurgu" tekSatir>{deger}</Yazi>
    </View>
  );
};

const stil = StyleSheet.create({
  esnek: { flex: 1 },
  mono: { fontVariant: ['tabular-nums'] },
  spec: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  segment: { flexDirection: 'row', gap: 6 },
  segmentTus: { flex: 1, minHeight: 36, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 999 },
  soluk: { opacity: 0.5 },
  dikey6: { gap: 6 },
  dikey8: { gap: 8 },
  dolgu: { height: '100%' },
  ozel: { borderWidth: 1, padding: 12 },
  kartlar: { gap: 8 },
  onAyar: { gap: 8 },
  onAyarUst: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  enerji: { flexDirection: 'row', gap: 2 },
  nokta: { width: 4, height: 4, borderRadius: 2 },
  cipler: { flexDirection: 'row', gap: 6 },
  cip: { paddingHorizontal: 8, paddingVertical: 4, alignItems: 'center' },
  matris: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 4 },
  siddet: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  adim: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cubuk: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  siddetYuzde: { width: 48, textAlign: 'right' },
  dipnot: { paddingTop: 12 },
});
