/**
 * Uyanışın üst yaprakları (A-8) — iOS `SKUyanisRoot` (şerit, fiyat satırı) +
 * `SKUyanisSatirlari` (giriş satırları, istem, SK·AI satırı).
 *
 * CANLI / OFFLINE: fiyat yalnız A-2'nin deposundan (`market:price_update`).
 * LIVE = soket açık + taze BTC (15 sn) · OFFLINE = adres yok, soket kapalı ya
 * da bayat · CONNECTING = arada. SIM yok; LIVE değilken fiyat yerine "—".
 */
import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useCanliFiyat } from '../../../providers/Price/hooks';
import { SkBilgiDugmesi } from '../../bilgi/SkBilgiDugmesi';
import { adresVar } from '../servis/istemci';
import { beslemeDurumu, seritAnahtari, type BeslemeDurumu } from '../cekirdek/kurallar';
import { fiyatMetni } from '../cekirdek/bicim';
import { seciliParaDili } from '../../para/sanalDolar';
import { ZAMANLAR, AI_HARF_MS } from '../cekirdek/vuruslar';
import { aiHarfi, yazilan } from '../cekirdek/yazim';
import { ut } from '../metin';
import { fx } from '../../fx/fx';
import { Imlec, Nabiz, Rozet, UYazi, alfa, dinamik, r, useKadans } from './parcalar';

/** Beslemeyi okuyan yaprakların ortak kancası (iOS `SKBeslemeOkuyucu`). */
export const useBesleme = (): { durum: BeslemeDurumu; fiyat: number | null } => {
  const a = useCanliFiyat('BTC');
  return { durum: beslemeDurumu(a.durum, adresVar()), fiyat: a.fiyat };
};

// ── Şerit ("● Live data · Virtual $") ──────────────────────────────────────
export const Serit: React.FC = () => {
  const { durum } = useBesleme();
  const c = r();
  return (
    <View style={[s.serit, { backgroundColor: alfa(c.zemin.slice(0, 7), 0.85), borderBottomColor: c.cizgi }]} accessible accessibilityRole="text">
      <View style={s.satir}>
        <View
          style={[
            s.nokta,
            dinamik({ backgroundColor: durum === 'cevrimdisi' ? c.soluk : c.veri, opacity: durum === 'baglaniyor' ? 0.3 : durum === 'cevrimdisi' ? 0.6 : 1 }),
          ]}
        />
        <UYazi rol="etiket" renk={c.soluk} tekSatir>{ut(seritAnahtari(durum))}</UYazi>
      </View>
      <UYazi rol="etiket" renk={c.soluk}>·</UYazi>
      <UYazi rol="etiket" renk={c.soluk} tekSatir>{ut('uyanis.serit.sanal')}</UYazi>
      <SkBilgiDugmesi kimlik="landing.prototype" />
    </View>
  );
};

// ── Fiyat satırı (awake'ten itibaren) ──────────────────────────────────────
/** Fiyat tıkı: yükselişte perde 1,12, düşüşte 0,88, kazanç 0,08; iki tık arası ≥ 280 ms. */
const FIYAT_TIKI_MS = 280;
let sonFiyatTiki = 0;

export const FiyatSatiri: React.FC<{ sesli: boolean }> = ({ sesli }) => {
  const { durum, fiyat } = useBesleme();
  const c = r();
  const onceki = useRef<number | null>(null);
  const yon = useRef<'up' | 'down'>('up');
  useEffect(() => {
    const eski = onceki.current;
    onceki.current = fiyat;
    if (eski == null || fiyat == null || eski === fiyat) return;
    yon.current = fiyat > eski ? 'up' : 'down';
    if (!sesli || durum !== 'canli') return;
    const an = Date.now();
    if (an - sonFiyatTiki <= FIYAT_TIKI_MS) return;
    sonFiyatTiki = an;
    fx.ses('tick', { kazanc: 0.08, perde: fiyat > eski ? 1.12 : 0.88 });
  }, [fiyat, sesli, durum]);
  const canli = durum === 'canli';
  return (
    <View style={[s.fiyat, { backgroundColor: c.kart, borderColor: c.cizgi }]}>
      <UYazi rol="etiket" renk={c.soluk} tekSatir>{ut('uyanis.fiyat.parite')}</UYazi>
      <UYazi rol="buyukDeger" renk={canli && yon.current === 'down' ? c.zarar : c.veri} tekSatir mono style={s.fiyatDeger}>
        {canli ? fiyatMetni(fiyat, seciliParaDili()) : '—'}
      </UYazi>
      <View style={s.satir}>
        {durum === 'canli' ? (
          <Rozet metin={ut('uyanis.rozet.canli')} renk={c.veri} bicim="cerceve" nokta />
        ) : (
          <Rozet metin={durum === 'cevrimdisi' ? ut('uyanis.rozet.cevrimdisi') : '…'} renk={c.soluk} bicim="ciplak" />
        )}
        <SkBilgiDugmesi kimlik="landing.price" />
      </View>
    </View>
  );
};

// ── Giriş satırları (intro) — harf harf, prototip `typed` ──────────────────
export const GirisSatirlari: React.FC<{ introBaslangic: number; introTamam: boolean; uyandi: boolean; introda: boolean; simdi: () => number }> = ({
  introBaslangic, introTamam, uyandi, introda, simdi,
}) => {
  // Kadans: intro sürerken kare hızına yakın (yazım akıcı); bitince durur.
  useKadans(33, !introTamam);
  const c = r();
  const gecen = simdi() - introBaslangic;
  const s1 = ut('uyanis.satir1');
  const s2 = ut('uyanis.satir2');
  const y1 = introTamam ? s1 : yazilan(s1, ZAMANLAR.satir1BaslamaMs, ZAMANLAR.satir1BitisMs, gecen);
  const y2 = introTamam ? s2 : yazilan(s2, ZAMANLAR.satir1BitisMs, ZAMANLAR.satir2BitisMs, gecen);
  const satir = (m: string, imlec: boolean) => (
    <View style={s.yazimSatiri}>
      <UYazi rol="govde" renk={c.metin} style={dinamik({ textShadowColor: alfa(c.vurgu, 0.45), textShadowRadius: 5 })}>{m}</UYazi>
      {imlec && <Imlec />}
    </View>
  );
  return (
    <View style={s.giris} accessible accessibilityLabel={`${s1} ${s2}`}>
      {satir(y1, introda && Array.from(y1).length < Array.from(s1).length)}
      {satir(y2, Array.from(y1).length === Array.from(s1).length && !uyandi)}
    </View>
  );
};

// ── İstem ("Tap the keyboard") ─────────────────────────────────────────────
export const Istem: React.FC = () => {
  const c = r();
  return (
    <Nabiz>
      <UYazi rol="istem" renk={c.metin} tekSatir style={dinamik({ textShadowColor: alfa(c.vurgu, 0.55), textShadowRadius: 7 })}>
        {ut('uyanis.istem')}
      </UYazi>
    </Nabiz>
  );
};

/** SK·AI rozeti (iOS: rozet rolü · veri %60 · köşe 2). */
export const SkAiRozeti: React.FC = () => {
  const c = r();
  return (
    <View style={[s.ai, { borderColor: alfa(c.veri, 0.6) }]}>
      <UYazi rol="rozet" renk={alfa(c.veri, 0.6)} tekSatir>SK·AI</UYazi>
    </View>
  );
};

// ── SK·AI satırı (awake) ───────────────────────────────────────────────────
export const AISatiri: React.FC<{ uyanikBaslangic: number; anahtar: string; simdi: () => number }> = ({ uyanikBaslangic, anahtar, simdi }) => {
  const c = r();
  const metin = ut(anahtar);
  const toplam = Array.from(metin).length;
  const bitisMs = ZAMANLAR.aiGecikmesiMs + toplam * AI_HARF_MS;
  const gecen = Math.min(bitisMs, simdi() - uyanikBaslangic);
  useKadans(AI_HARF_MS, gecen < bitisMs);
  const n = aiHarfi(gecen, toplam);
  if (n <= 0) return null;
  return (
    <View style={s.aiSatir} accessible accessibilityLabel={metin}>
      <SkAiRozeti />
      <View style={[s.yazimSatiri, s.esnek]}>
        <UYazi rol="govde" renk={c.veri}>{Array.from(metin).slice(0, n).join('')}</UYazi>
        {n < toplam && <Imlec />}
      </View>
      <SkBilgiDugmesi kimlik="landing.ai" />
    </View>
  );
};

const s = StyleSheet.create({
  serit: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderBottomWidth: 1 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  nokta: { width: 6, height: 6, borderRadius: 3 },
  fiyat: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6, borderWidth: 1 },
  fiyatDeger: { flexShrink: 1, textAlign: 'center' },
  giris: { minHeight: 56, gap: 4, alignSelf: 'stretch' },
  yazimSatiri: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  ai: { borderWidth: 1, borderRadius: 2, height: 18, paddingHorizontal: 6, justifyContent: 'center' },
  aiSatir: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, alignSelf: 'stretch' },
  esnek: { flex: 1 },
});
