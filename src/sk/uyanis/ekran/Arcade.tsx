/**
 * ARCADE (A-8) — iOS `SKUyanisArcadeSahnesi.swift`: arcade-call · arcade-locked
 * · arcade-result + ESC alevi. Kaynak `ArcadeStage.tsx`. Tur, havuz (yalnız
 * gerçek girişler), kilit/kapanış fiyatı ve uzlaşma SUNUCUDAN; istemci çizer.
 *
 * KAPALI HÂL: uç yoksa (404) dürüst kapalı kart — tek satır neden + "Open the
 * terminal"; sahte tur çizilmez, ⓘ `arcade.round` gösterilmez (hazır olmayan
 * özelliğin vaadi okutulmaz — L238).
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Line, Polyline } from 'react-native-svg';
import { SkBilgiDugmesi } from '../../bilgi/SkBilgiDugmesi';
import { useUyanisServis } from '../servis/servisler';
import { sonuclandi, type ArcadeDurum, type ArcadeTur } from '../servis/tipler';
import { katilimla, odemeKati, type ArcadeTaraf } from '../cekirdek/kurallar';
import { arcadeSaat, fiyatMetni, kat } from '../cekirdek/bicim';
import { isaretli as isaretliDolar, metin as dolarMetni, seciliParaDili } from '../../para/sanalDolar';
import { ut, utf } from '../metin';
import { fx } from '../../fx/fx';
import type { UyanisAkisi } from '../akis';
import { useAkis } from '../useAkis';
import { AksiyonTusu, Alev, Giris, Kart, SessizDugme, UYazi, alfa, dinamik, r, useKadans } from './parcalar';
import { TUS_INDEKSI, GENISLIK } from '../../klavye/duzen';
import { OLCU } from '../../kabuk/tema';

const tarafRengi = (t: string | null | undefined) => {
  const c = r();
  return t === 'up' ? c.veri : t === 'down' ? c.zarar : c.soluk;
};
/** Yön sözü katalog etiketidir (`sk.arcade.up/down` → UP/DOWN · YUKARI/AŞAĞI); cümle etiketi ekranda göründüğü sözle anar (KARAR 88 a · KARAR 58 b; iOS `SKArcadeYon.ad`). */
const tarafMetni = (t: string) => ut(t === 'up' ? 'sk.arcade.up' : 'sk.arcade.down');

/** "Open the terminal" — uyanışın tek çıkışı (birincil biçim). */
export const TerminalTusu: React.FC<{ akis: UyanisAkisi }> = ({ akis }) => (
  <AksiyonTusu
    testID="sk-terminal-ac"
    bicim="birincil"
    etiket={ut('uyanis.arcade.terminal')}
    basildi={() => {
      fx.ses('click');
      akis.terminaliAc();
    }}
  />
);

const GeriSayim: React.FC<{ bitis: number | null; anahtar: string; simdi: () => number }> = ({ bitis, anahtar, simdi }) => {
  useKadans(100);
  const kalan = Math.round((bitis ?? simdi()) - simdi());
  return <UYazi rol="satirMetni" renk={r().vurgu} tekSatir mono>{utf(anahtar, arcadeSaat(kalan))}</UYazi>;
};

// ── ARCADE-CALL ────────────────────────────────────────────────────────────
export const ArcadeCagrisi: React.FC<{ akis: UyanisAkisi; simdi: () => number }> = ({ akis, simdi }) => {
  const c = r();
  const acik = useUyanisServis(s => s.arcadeAcik) === true;
  const tur = useAkis(akis, d => d.arcadeTur);
  if (!acik) return <ArcadeKapaliKarti akis={akis} />;
  if (!tur) return <UYazi rol="satirMetni" renk={c.soluk} style={s.orta}>{ut('uyanis.arcade.bekliyor')}</UYazi>;
  return <ArcadeTurKarti akis={akis} tur={tur} simdi={simdi} />;
};

const ArcadeKapaliKarti: React.FC<{ akis: UyanisAkisi }> = ({ akis }) => {
  const c = r();
  const sonuc = useAkis(akis, d => d.strikeSonucu);
  const probeNotu = useAkis(akis, d => d.probeNotu);
  return (
    <Kart>
      <View style={s.dikey12}>
        <UYazi rol="etiket" renk={c.soluk} tekSatir>{ut('uyanis.arcade.baslik')}</UYazi>
        <UYazi rol="satirMetni" renk={c.metin} style={s.orta}>{ut('uyanis.arcade.kapali')}</UYazi>
        {/* Yalnız DOĞRU olan: VOID bittiyse gold vaat edilmez. */}
        {sonuc && sonuclandi(sonuc) && (
          <UYazi rol="satirMetni" renk={c.soluk} style={s.orta}>
            {ut(sonuc.gold > 0 ? 'uyanis.arcade.kapali.alt' : 'uyanis.arcade.kapali.alt.goldsuz')}
          </UYazi>
        )}
        {__DEV__ && probeNotu && <UYazi rol="satirMetni" renk={c.soluk} style={s.orta}>{probeNotu}</UYazi>}
        <TerminalTusu akis={akis} />
      </View>
    </Kart>
  );
};

const ArcadeTurKarti: React.FC<{ akis: UyanisAkisi; tur: ArcadeTur; simdi: () => number }> = ({ akis, tur, simdi }) => {
  const c = r();
  const miktar = useAkis(akis, d => d.arcadeMiktar);
  const giris = useAkis(akis, d => d.arcadeGiris);
  const not = useAkis(akis, d => d.arcadeNotu);
  const bilgi = useAkis(akis, d => d.arcadeBilgi);
  const kilitAni = useAkis(akis, d => d.arcadeKilitAni);
  const girdi = tur.myEntryId != null;
  const toplam = tur.pools.up + tur.pools.down;
  const pay = toplam > 0 ? tur.pools.up / toplam : 0.5;
  /** Seçili miktarla o tarafa girilse ödeme katı; girildiyse sunucunun havuzuyla. */
  const katSayisi = (t: ArcadeTaraf) => odemeKati(girdi ? tur.pools : katilimla(tur.pools, t, miktar), t);
  const durumSatiri = (): string => {
    if (not) return ut(not);
    if (bilgi) return bilgi;
    if (girdi && giris) return utf('uyanis.arcade.icindesin', tarafMetni(giris.side), dolarMetni(giris.stake, seciliParaDili()));
    if (!tur.live) return ut('uyanis.strike.bekler');
    return ut('uyanis.arcade.sec');
  };
  return (
    <Kart>
      <View style={s.dikey12}>
        <View style={s.baslikSatiri}>
          <View style={s.satir6}>
            <UYazi rol="etiket" renk={c.soluk} tekSatir>{ut('uyanis.arcade.baslik')}</UYazi>
            <SkBilgiDugmesi kimlik="arcade.round" />
          </View>
          <GeriSayim bitis={kilitAni} anahtar="uyanis.arcade.baslar" simdi={simdi} />
        </View>
        <View style={s.havuzKap}>
          <View style={s.baslikSatiri}>
            <UYazi rol="satirMetni" renk={c.veri} mono tekSatir>{tarafMetni('up') + ' ' + dolarMetni(tur.pools.up, seciliParaDili())}</UYazi>
            <View style={s.satir6}>
              <UYazi rol="satirMetni" renk={c.soluk} mono tekSatir>{utf('uyanis.arcade.havuz', dolarMetni(toplam, seciliParaDili()))}</UYazi>
              <SkBilgiDugmesi kimlik="arcade.pool" />
            </View>
            <UYazi rol="satirMetni" renk={c.zarar} mono tekSatir>{tarafMetni('down') + ' ' + dolarMetni(tur.pools.down, seciliParaDili())}</UYazi>
          </View>
          <View style={[s.havuz, { backgroundColor: c.zarar }]}>
            <View style={[s.havuzUp, { backgroundColor: c.veri, width: `${pay * 100}%` }]} />
          </View>
        </View>
        <View style={s.satir12}>
          {(['up', 'down'] as const).map(t => (
            <AksiyonTusu
              key={t}
              testID={`sk-arcade-${t}`}
              etiket={tarafMetni(t)}
              ikon={t === 'up' ? '▲' : '▼'}
              ikonYanda
              altYazi={utf('uyanis.arcade.kat', kat(katSayisi(t), seciliParaDili()))}
              renk={tarafRengi(t)}
              golge={6}
              asgariYukseklik={72}
              acik={!girdi && tur.live}
              secili={girdi && giris?.side === t}
              basildi={() => akis.arcadeSec(t)}
            />
          ))}
        </View>
        <View style={s.miktarSatiri}>
          <View style={s.satir8}>
            {tur.stakes.map(m => {
              const secili = miktar === m;
              return (
                <Pressable
                  key={m}
                  accessibilityRole="button"
                  accessibilityState={{ selected: secili, disabled: girdi }}
                  disabled={girdi}
                  onPress={() => {
                    fx.his('light');
                    akis.arcadeMiktarSec(m);
                  }}
                  style={[s.cip, dinamik({ backgroundColor: secili ? c.vurgu : 'transparent', borderColor: secili ? c.vurgu : c.cizgi, opacity: girdi ? 0.4 : 1 })]}
                >
                  <UYazi rol="rozet" renk={secili ? c.vurguUstu : c.vurgu} tekSatir mono>{dolarMetni(m, seciliParaDili())}</UYazi>
                </Pressable>
              );
            })}
          </View>
          <UYazi rol="etiket" renk={c.soluk} tekSatir>{utf('uyanis.arcade.giris', String(tur.entryGold))}</UYazi>
        </View>
        <UYazi rol="satirMetni" renk={not ? c.zarar : girdi ? c.veri : c.soluk} style={[s.orta, s.asgari20]}>{durumSatiri()}</UYazi>
      </View>
    </Kart>
  );
};

// ── ARCADE-LOCKED ──────────────────────────────────────────────────────────
export const ArcadeKilitli: React.FC<{ akis: UyanisAkisi; simdi: () => number }> = ({ akis, simdi }) => {
  const c = r();
  const g = useAkis(akis, d => d.arcadeGiris);
  const iz = useAkis(akis, d => d.arcadeFiyatIzi);
  const kapanis = useAkis(akis, d => d.arcadeKapanisAni);
  if (!g) return null;
  const kilit = g.lockPrice ?? null;
  const simdiFiyat = g.live ? g.price ?? null : null;
  const kazanan = kilit != null && simdiFiyat != null && simdiFiyat !== kilit ? (simdiFiyat > kilit ? 'up' : 'down') : null;
  const sutun = (anahtar: string, deger: string, renk: string, hiza: 'flex-start' | 'center' | 'flex-end') => (
    <View style={dinamik({ flex: 1, alignItems: hiza, gap: 2 })}>
      <UYazi rol="etiket" renk={c.soluk} tekSatir>{ut(anahtar)}</UYazi>
      <UYazi rol="satirMetni" renk={renk} mono tekSatir>{deger}</UYazi>
    </View>
  );
  return (
    <Kart cerceve={c.vurgu}>
      <View style={s.dikey12}>
        <View style={s.baslikSatiri}>
          <View style={s.satir6}>
            <UYazi rol="etiket" renk={c.soluk} tekSatir>{ut('uyanis.arcade.kilitli')}</UYazi>
            <SkBilgiDugmesi kimlik="arcade.round" />
          </View>
          <GeriSayim bitis={kapanis} anahtar="uyanis.arcade.kapanir" simdi={simdi} />
        </View>
        <View style={s.baslikSatiri}>
          {sutun('uyanis.arcade.kilit', kilit != null ? fiyatMetni(kilit, seciliParaDili()) : ut('uyanis.arcade.kilitleniyor'), c.metin, 'flex-start')}
          {sutun('uyanis.arcade.simdi', simdiFiyat != null ? fiyatMetni(simdiFiyat, seciliParaDili()) : ut('uyanis.rozet.cevrimdisi'), tarafRengi(kazanan), 'center')}
          {sutun('uyanis.arcade.sen', tarafMetni(g.side) + ' ' + dolarMetni(g.stake, seciliParaDili()) + (g.multiple != null ? ' ' + kat(g.multiple, seciliParaDili()) : ''), c.metin, 'flex-end')}
        </View>
        <KivilcimCizgisi noktalar={iz} taban={kilit} />
        <UYazi rol="satirMetni" renk={kazanan == null ? c.soluk : kazanan === g.side ? c.veri : c.zarar} tekSatir style={s.kalin}>
          {ut(kazanan == null ? 'uyanis.arcade.duz' : kazanan === g.side ? 'uyanis.arcade.kazaniyor' : 'uyanis.arcade.kaybediyor')}
        </UYazi>
        {g.streakDays != null && (
          <View style={s.satir6}>
            <Alev />
            <UYazi rol="satirMetni" renk={c.vurgu}>{utf('uyanis.arcade.seri', String(g.streakDays))}</UYazi>
            <SkBilgiDugmesi kimlik="bar.streak" />
          </View>
        )}
      </View>
    </Kart>
  );
};

/** Prototip `Sparkline`: canlı fiyat izi, kilit fiyatı kesikli taban. */
export const KivilcimCizgisi: React.FC<{ noktalar: number[]; taban: number | null }> = ({ noktalar, taban }) => {
  const c = r();
  const [w, h] = [300, 72];
  const hepsi = taban != null ? noktalar.concat(taban) : noktalar;
  if (hepsi.length === 0) return <View style={{ height: h }} />;
  const en = Math.min(...hepsi), ust = Math.max(...hepsi);
  const aralik = Math.max(ust - en, 1e-9);
  const y = (v: number) => h - ((v - en) / aralik) * (h - 4) - 2;
  const son = noktalar[noktalar.length - 1];
  const renk = taban != null && son != null ? (son > taban ? c.veri : son < taban ? c.zarar : c.vurgu) : c.vurgu;
  return (
    <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" accessibilityElementsHidden>
      {taban != null && <Line x1={0} y1={y(taban)} x2={w} y2={y(taban)} stroke={alfa(c.soluk, 0.6)} strokeWidth={1} strokeDasharray="4 4" />}
      {noktalar.length > 1 && (
        <Polyline
          points={noktalar.map((v, i) => `${(i / (noktalar.length - 1)) * w},${y(v)}`).join(' ')}
          fill="none"
          stroke={renk}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      )}
    </Svg>
  );
};

// ── ARCADE-RESULT ──────────────────────────────────────────────────────────
export const ArcadeSonucu: React.FC<{ akis: UyanisAkisi }> = ({ akis }) => {
  const c = r();
  const g = useAkis(akis, d => d.arcadeGiris);
  if (!g) return null;
  const kazandi = g.outcome === 'win';
  const kaybetti = g.outcome === 'loss';
  const cerceve = g.status === 'VOID' ? c.cizgi : kazandi ? c.veri : kaybetti ? c.zarar : c.vurgu;
  return (
    <Giris olcek={1.25} style={s.genis}>
      <Kart cerceve={cerceve} kalin>
        <View style={s.dikey8}>
          <UYazi rol="etiket" renk={c.soluk} tekSatir>{ut('uyanis.arcade.sonuc')}</UYazi>
          {kazandi && g.jackpot === true && <UYazi rol="tus" renk={c.vurgu} tekSatir>{ut('uyanis.arcade.ikramiye')}</UYazi>}
          {g.profit != null && (
            <UYazi rol="sonucDegeri" renk={kazandi ? c.veri : kaybetti ? c.zarar : c.vurgu} tekSatir mono>{isaretliDolar(g.profit, seciliParaDili())}</UYazi>
          )}
          <UYazi rol="satirMetni" renk={c.metin} style={s.orta}>{aciklama(g)}</UYazi>
          {g.lockPrice != null && g.closePrice != null && (
            <UYazi rol="satirMetni" renk={c.soluk} tekSatir mono>{utf('uyanis.arcade.kilitten', fiyatMetni(g.lockPrice, seciliParaDili()), fiyatMetni(g.closePrice, seciliParaDili()))}</UYazi>
          )}
          <View style={s.satir12}>
            <TerminalTusu akis={akis} />
            <SessizDugme etiket={ut('uyanis.arcade.sonraki')} renk={c.vurgu} cerceve={c.cizgi} basildi={() => akis.sonrakiTur()} />
          </View>
        </View>
      </Kart>
    </Giris>
  );
};

export const aciklama = (g: ArcadeDurum): string => {
  if (g.status === 'VOID') return ut('uyanis.arcade.void');
  if (g.outcome === 'refund') return ut('uyanis.arcade.iade');
  if (!g.winningSide) return '';
  // Tek kaynak: Server i18n `arcade:gitti` aynası (KARAR 88 a, iOS 143).
  return utf(g.outcome === 'win' && g.jackpot === true ? 'sk.arcade.gitti.kucuk' : 'sk.arcade.gitti', tarafMetni(g.winningSide));
};

// ── ESC tuşundaki alev ("Day N") ───────────────────────────────────────────
export const ArcadeAlev: React.FC<{ gun: number; klavye: { x: number; y: number; w: number; h: number }; koken: { x: number; y: number } }> = ({ gun, klavye, koken }) => {
  const c = r();
  const t = TUS_INDEKSI.Escape;
  if (klavye.w <= 0 || !t) return null;
  const olcek = klavye.w / GENISLIK;
  const x = klavye.x - koken.x + t.merkezX * olcek;
  const y = klavye.y - koken.y + t.merkezY * olcek - t.yukseklik * olcek * 0.9;
  return (
    <View pointerEvents="none" style={[s.alev, { left: x - 40, top: y - 24 }]} accessibilityElementsHidden>
      <Giris olcek={0.01}>
        <View style={s.ortaHiza}>
          <Alev boy={20} />
          <UYazi rol="rozet" renk={c.vurgu} tekSatir style={dinamik({ textShadowColor: alfa(c.vurgu, 0.6), textShadowRadius: 4 })}>
            {utf('uyanis.arcade.gun', String(gun))}
          </UYazi>
        </View>
      </Giris>
    </View>
  );
};

const s = StyleSheet.create({
  dikey8: { alignItems: 'center', gap: 8 },
  dikey12: { alignItems: 'center', gap: 12 },
  satir12: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch', justifyContent: 'center' },
  satir8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  satir6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  orta: { textAlign: 'center' },
  baslikSatiri: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch', gap: 8 },
  havuz: { height: 8, borderRadius: 4, overflow: 'hidden', alignSelf: 'stretch' },
  havuzUp: { height: 8, borderRadius: 4 },
  miktarSatiri: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch', gap: 8 },
  cip: { minHeight: OLCU.hedef, paddingHorizontal: 8, borderRadius: 2, borderWidth: 1, justifyContent: 'center' },
  alev: { position: 'absolute', width: 80, alignItems: 'center' },
  havuzKap: { alignSelf: 'stretch', gap: 4 },
  asgari20: { minHeight: 20 },
  kalin: { fontWeight: '700' },
  genis: { alignSelf: 'stretch' },
  ortaHiza: { alignItems: 'center' },
});
