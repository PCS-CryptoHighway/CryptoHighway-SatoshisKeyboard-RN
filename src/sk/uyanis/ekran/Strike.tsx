/**
 * STRIKE (A-8) — iOS `SKUyanisStrike.swift` (teklif) + `SKUyanisStrikeSahnesi.swift`
 * (canlı · sonuç · döküm · leaderboard). Kaynak `StrikeStage.tsx` ·
 * `LeaderboardSlide.tsx` · `Ring.tsx`.
 *
 * PROTOTİPTEN BİLEREK SAPAN (iOS ile aynı, sunucu sözleşmesi KARAR 3 + 10):
 *  · "Costs are on us" YOK: canlı kartta gerçek ücret satırı; sonuçta KARAR 10
 *    dökümü (piyasanın verdiği → maliyet → net · BTC hareketi · başa baş).
 *  · Alan sunucunun penceresi ("last 24 h"); kimse yoksa dürüst boş. Uydurma
 *    sohbet satırı YOK. "N players live" sunucu `null` derse çizilmez (tekil/çoğul
 *    `SKUyanis.stringsdict`, iOS 143).
 *  · Kapalı tuş NEDENİNİ söyler (canlı fiyat yok · strike ucu kapalı).
 */
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SkBilgiDugmesi } from '../../bilgi/SkBilgiDugmesi';
import { bilgiSayfasiAc, type SkCanliDeger } from '../../bilgi/SkBilgiSayfasi';
import { useUyanisServis } from '../servis/servisler';
import { sonuclandi, type CuzdanDurumu, type StrikeAcilisi, type StrikeAlan, type StrikeMaliyet, type StrikeSonucu } from '../servis/tipler';
import { STRIKE, STRIKE_ALAN_PENCERE_SAAT, STRIKE_HATA_METNI } from '../cekirdek/kurallar';
import { bps, fiyatMetni, isoMs, kaldirac, pnlRengi, saatMetni, yuvarla, yuzde, type PnlRengi } from '../cekirdek/bicim';
import { oranMetni } from '../../sayi/sayi';
import { isaretli as isaretliDolar, metin as dolarMetni, seciliParaDili } from '../../para/sanalDolar';
import { ucogul, ut, utf } from '../metin';
import { fx } from '../../fx/fx';
import type { UyanisAkisi } from '../akis';
import { useAkis } from '../useAkis';
import { useBesleme } from './Ust';
import { useKullaniciAdi } from './kullaniciAdi';
import { AksiyonTusu, Giris, Halka, Kart, Nabiz, SessizDugme, UYazi, alfa, r, useKadans } from './parcalar';

const renkAdi = (p: PnlRengi) => {
  const c = r();
  return p === 'veri' ? c.veri : p === 'zarar' ? c.zarar : p === 'metin' ? c.metin : c.soluk;
};

/** ⓘ `strike.costs` LIVE VALUES — sayı yalnız sunucudan. */
const maliyetCanli = (a: StrikeAcilisi): SkCanliDeger[] => [
  { etiket: ut('uyanis.strike.ucret.oran'), deger: bps(a.feeBps, seciliParaDili()) },
  { etiket: ut('uyanis.strike.ucret.acilis'), deger: dolarMetni(a.openFee, seciliParaDili()) },
];

// ── STRIKE-OFFER ───────────────────────────────────────────────────────────
export const StrikeTeklifi: React.FC<{ akis: UyanisAkisi; simdi: () => number }> = ({ akis, simdi }) => {
  const c = r();
  const not = useAkis(akis, d => d.strikeNotu);
  const servis = useUyanisServis(s => s.strikeAcik) === true;
  const { durum } = useBesleme();
  const acik = durum === 'canli' && servis;
  // Halka: 15 sn tur, 50 ms kadans; her tur başında hafif tık.
  const [halkaBas, setHalkaBas] = useState(simdi);
  useKadans(50); // halka 50 ms kadansla yeniden çizilir (`useClockNow(50)`)
  const gecen = simdi() - halkaBas;
  useEffect(() => {
    const t = setInterval(() => {
      setHalkaBas(simdi());
      fx.ses('tick', { kazanc: 0.3 });
    }, STRIKE.halkaMs);
    return () => clearInterval(t);
  }, [simdi]);
  return (
    <View style={s.dikey}>
      {not && <UYazi rol="satirMetni" renk={c.zarar} style={s.orta}>{ut(STRIKE_HATA_METNI[not])}</UYazi>}
      <View style={s.satir12}>
        <AksiyonTusu testID="sk-strike-long" etiket={ut('uyanis.strike.long')} ikon="↑" altYazi={ut('uyanis.strike.long.alt')} renk={c.veri}
          golge={8} genislik={144} yukseklik={96} acik={acik} basildi={() => akis.strikeSec('long')} />
        <Halka cap={52} kalan={1 - gecen / STRIKE.halkaMs} renk={c.vurgu} iz={alfa(c.vurgu, 0.38)} />
        <AksiyonTusu testID="sk-strike-short" etiket={ut('uyanis.strike.short')} ikon="↓" altYazi={ut('uyanis.strike.short.alt')} renk={c.zarar}
          golge={8} genislik={144} yukseklik={96} acik={acik} basildi={() => akis.strikeSec('short')} />
      </View>
      {!acik && (
        <UYazi rol="satirMetni" renk={c.soluk} style={s.orta}>{ut(durum !== 'canli' ? 'uyanis.strike.bekler' : 'uyanis.strike.kapali')}</UYazi>
      )}
      <View style={s.satir8}>
        <UYazi rol="satirMetni" renk={c.soluk} style={s.orta}>{ut('uyanis.strike.alt')}</UYazi>
        <SkBilgiDugmesi kimlik="strike.offer" />
      </View>
    </View>
  );
};

// ── STRIKE-LIVE ────────────────────────────────────────────────────────────
export const StrikeCanliSahne: React.FC<{ akis: UyanisAkisi; simdi: () => number }> = ({ akis, simdi }) => {
  const c = r();
  const a = useAkis(akis, d => d.strikeAcilisi);
  return (
    <View style={s.dikey}>
      <View style={s.satir8}>
        <View style={[s.denemeRozet, { borderColor: c.vurgu }]}>
          <UYazi rol="rozet" renk={c.vurgu} tekSatir>{ut('uyanis.strike.deneme') + (a ? ' ' + kaldirac(a.leverage, seciliParaDili()) : '')}</UYazi>
        </View>
        <SkBilgiDugmesi kimlik="strike.trial" />
      </View>
      {a ? (
        <>
          <StrikeCanliKart akis={akis} acilis={a} simdi={simdi} />
          <View style={[s.satir8, s.ust24]}>
            <UYazi rol="satirMetni" renk={c.soluk} style={s.orta}>{utf('uyanis.strike.ucret', bps(a.feeBps, seciliParaDili()), dolarMetni(a.openFee, seciliParaDili()))}</UYazi>
            <SkBilgiDugmesi kimlik="strike.costs" canli={maliyetCanli(a)} />
          </View>
        </>
      ) : (
        <Nabiz style={s.dikey24}>
          <UYazi rol="istem" renk={c.vurgu} tekSatir>{ut('uyanis.strike.donusum')}</UYazi>
        </Nabiz>
      )}
    </View>
  );
};

const StrikeCanliKart: React.FC<{ akis: UyanisAkisi; acilis: StrikeAcilisi; simdi: () => number }> = ({ akis, acilis, simdi }) => {
  const c = r();
  const canliIsaret = useAkis(akis, d => d.strikeCanli);
  const kombo = useAkis(akis, d => d.kombo);
  const kapaniyor = useAkis(akis, d => d.kapaniyor);
  const not = useAkis(akis, d => d.strikeNotu);
  const bitis = useAkis(akis, d => d.strikeBitis);
  const long = acilis.side === 'long';
  const canli = canliIsaret?.live === true;
  const o = isoMs(acilis.openedAt), e = isoMs(acilis.endsAt);
  const sureMs = o != null && e != null ? e - o : 15_000;
  return (
    <Kart cerceve={c.cizgi} kose={6} ic={12}>
      <View style={s.canliKart}>
        <View style={s.esnek}>
          <UYazi rol="rozet" renk={long ? c.veri : c.zarar} tekSatir>{(long ? '↑ ' : '↓ ') + ut(long ? 'uyanis.strike.long' : 'uyanis.strike.short') + ' BTC'}</UYazi>
          <UYazi rol="satirMetni" renk={c.soluk} tekSatir>{ut('uyanis.strike.giris') + ' ' + fiyatMetni(acilis.entryPrice, seciliParaDili())}</UYazi>
          <UYazi rol="satirMetni" renk={c.soluk} tekSatir>{ut('uyanis.strike.boyut') + ' ' + dolarMetni(acilis.size, seciliParaDili())}</UYazi>
        </View>
        <View style={s.ortaSutun}>
          <UYazi rol="sonucDegeri" renk={canli ? renkAdi(pnlRengi(canliIsaret?.pnlNet)) : c.soluk} tekSatir mono>
            {canli ? isaretliDolar(canliIsaret?.pnlNet ?? 0, seciliParaDili()) : '—'}
          </UYazi>
          <View style={s.satir6}>
            {canli && canliIsaret?.pnlPct != null ? (
              <UYazi rol="satirMetni" renk={renkAdi(pnlRengi(canliIsaret.pnlPct))} mono>{yuzde(canliIsaret.pnlPct, seciliParaDili())}</UYazi>
            ) : (
              <UYazi rol="rozet" renk={c.soluk} tekSatir>{ut('uyanis.rozet.cevrimdisi')}</UYazi>
            )}
            <SkBilgiDugmesi kimlik="strike.pnl" />
          </View>
          {/* Kombo satırı yer tutar (prototip `h-5`): kart zıplamaz. */}
          <UYazi rol="rozet" renk={c.vurgu} tekSatir>{kombo >= 3 ? `${ut('uyanis.strike.kombo')} ${kombo}x` : ' '}</UYazi>
        </View>
        <View style={s.sagSutun}>
          <StrikeSaati bitis={bitis} sureMs={sureMs} simdi={simdi} />
          <SessizDugme testID="sk-strike-kapat" etiket={ut(kapaniyor ? 'uyanis.strike.kapaniyor' : 'uyanis.strike.kapat')} basildi={() => akis.strikeKapat()} />
        </View>
      </View>
      {not ? (
        <UYazi rol="satirMetni" renk={c.zarar} style={[s.orta, s.kartAlti]}>{ut(not === 'fiyatYok' ? 'uyanis.strike.kapanmadi' : STRIKE_HATA_METNI[not])}</UYazi>
      ) : canliIsaret && !canli ? (
        <UYazi rol="satirMetni" renk={c.soluk} style={[s.orta, s.kartAlti]}>{ut('uyanis.strike.canli.yok')}</UYazi>
      ) : null}
    </Kart>
  );
};

/** Kalan süre halkası (`<Ring size={56} />`): son 5 sn zarar renginde. */
const StrikeSaati: React.FC<{ bitis: number | null; sureMs: number; simdi: () => number }> = ({ bitis, sureMs, simdi }) => {
  useKadans(100);
  const c = r();
  const kalan = Math.max(0, bitis == null ? sureMs : bitis - simdi());
  return (
    <Halka cap={56} kalan={kalan / sureMs} renk={kalan < 5000 ? c.zarar : c.vurgu} iz={alfa(c.vurgu, 0.38)}>
      <UYazi rol="satirMetni" renk={c.metin} mono>{String(Math.ceil(kalan / 1000))}</UYazi>
    </Halka>
  );
};

// ── STRIKE-RESULT ──────────────────────────────────────────────────────────
export const StrikeSonucKarti: React.FC<{ akis: UyanisAkisi; sonuc: StrikeSonucu; goldCercevesi: (r: { x: number; y: number; w: number; h: number }) => void }> = ({
  akis, sonuc, goldCercevesi,
}) => {
  const c = r();
  const acilis = useAkis(akis, d => d.strikeAcilisi);
  const won = sonuc.won === true;
  const tamam = sonuclandi(sonuc);
  const duz = tamam && yuvarla(sonuc.pnlNet ?? 0, 2) === 0;
  // Kazandı ∧ alan yok (onay 29 E-1): web `result.noField`, rengi `text-amber-dim` = soluk.
  const alanYok = won && sonuc.field == null;
  const cerceve = !tamam ? c.cizgi : won ? c.veri : duz ? c.vurgu : c.zarar;
  const long = sonuc.side === 'long';
  const rozet = useRef<View>(null);
  const satir = (): string => {
    if (won) {
      const f = sonuc.field;
      // Alan (öteki oyuncuların strike'ları) gelmediyse dürüst "sıralama henüz yok" — kaybeden
      // satırı DEĞİL (onay 29 E-1; web `StrikeStage.tsx` `result.noField`, iOS 302). Web'in
      // `result.ranking` dalı yok: alan sonuçla aynı cevapta gelir, sonradan gelmez.
      if (!f) return utf('uyanis.sonuc.alan.yok', saatMetni(STRIKE_ALAN_PENCERE_SAAT, seciliParaDili()));
      if (f.percentile != null) return utf('uyanis.sonuc.yuzdelik', oranMetni(f.percentile, seciliParaDili(), 0), saatMetni(f.windowHours, seciliParaDili()));
      return utf('uyanis.sonuc.alan.bos', saatMetni(f.windowHours, seciliParaDili()));
    }
    return ut(duz ? 'uyanis.sonuc.duz' : 'uyanis.sonuc.sanal');
  };
  return (
    <Giris olcek={1.35} y={-30} style={s.genis}>
      <Kart cerceve={cerceve} kalin>
        <View style={s.dikey8}>
          <UYazi rol="etiket" renk={c.soluk} tekSatir>
            {utf('uyanis.sonuc.baslik', ut(long ? 'uyanis.strike.long' : 'uyanis.strike.short'), kaldirac(acilis?.leverage ?? 0, seciliParaDili()))}
          </UYazi>
          {tamam && sonuc.pnlNet != null && sonuc.pnlPct != null ? (
            <>
              <UYazi rol="sonucDegeri" renk={won ? c.veri : duz ? c.vurgu : c.zarar} tekSatir mono>
                {isaretliDolar(sonuc.pnlNet, seciliParaDili()) + ' (' + yuzde(sonuc.pnlPct, seciliParaDili()) + ')'}
              </UYazi>
              <View style={s.satir6}>
                <UYazi rol="satirMetni" renk={alanYok ? c.soluk : won ? c.metin : c.vurgu} style={s.orta}>{satir()}</UYazi>
                <SkBilgiDugmesi kimlik="strike.result" />
              </View>
              <StrikeDokumu sonuc={sonuc} />
            </>
          ) : (
            <UYazi rol="satirMetni" renk={c.vurgu} style={s.orta}>{ut('uyanis.sonuc.void')}</UYazi>
          )}
          <View style={s.satir12}>
            {sonuc.gold > 0 && (
              <View
                ref={rozet}
                onLayout={() => rozet.current?.measureInWindow((x, y, w, h) => goldCercevesi({ x, y, w, h }))}
                style={[s.denemeRozet, { borderColor: c.vurgu }]}
              >
                <UYazi rol="rozet" renk={c.vurgu} tekSatir>{utf('uyanis.sonuc.gold', String(sonuc.gold))}</UYazi>
              </View>
            )}
            {!won && (
              <SessizDugme
                testID="sk-strike-rovans"
                hisTuru="medium"
                etiket={ut(duz || !tamam ? 'uyanis.sonuc.tekrar' : 'uyanis.sonuc.rovans')}
                renk={c.zarar}
                cerceve={c.zarar}
                basildi={() => akis.rovans()}
              />
            )}
          </View>
        </View>
      </Kart>
    </Giris>
  );
};

/** KARAR 10 dökümü. */
const StrikeDokumu: React.FC<{ sonuc: StrikeSonucu }> = ({ sonuc }) => {
  const c = r();
  const satir = (anahtar: string, deger: string, renk: string, bilgi?: { kimlik: string; canli: SkCanliDeger[] }) => (
    <View key={anahtar} style={s.dokumSatir}>
      <View style={s.satir6}>
        <UYazi rol="etiket" renk={c.soluk} tekSatir>{ut(anahtar)}</UYazi>
        {bilgi && <SkBilgiDugmesi kimlik={bilgi.kimlik} canli={bilgi.canli} />}
      </View>
      <UYazi rol="satirMetni" renk={renk} mono>{deger}</UYazi>
    </View>
  );
  const maliyet = (m: StrikeMaliyet): SkCanliDeger[] => [{ etiket: ut('uyanis.sonuc.maliyet'), deger: dolarMetni(m.total, seciliParaDili()) }];
  return (
    <View style={s.dokum}>
      {sonuc.gross != null && satir('uyanis.sonuc.brut', isaretliDolar(sonuc.gross, seciliParaDili()), renkAdi(pnlRengi(sonuc.gross)))}
      {sonuc.costs != null && satir('uyanis.sonuc.maliyet', isaretliDolar(-sonuc.costs.total, seciliParaDili()), c.zarar, { kimlik: 'strike.costs', canli: maliyet(sonuc.costs) })}
      {sonuc.pnlNet != null && satir('uyanis.sonuc.net', isaretliDolar(sonuc.pnlNet, seciliParaDili()), renkAdi(pnlRengi(sonuc.pnlNet)))}
      {sonuc.movePct != null && satir('uyanis.sonuc.hareket', yuzde(sonuc.movePct, seciliParaDili(), 3), c.metin)}
      {sonuc.breakEvenMovePct != null && satir('uyanis.sonuc.basabas', yuzde(sonuc.breakEvenMovePct, seciliParaDili(), 3).replace('+', ''), c.metin)}
    </View>
  );
};

// ── LEADERBOARD (sağdan kayan panel) ───────────────────────────────────────
/**
 * Kendi satırı (KARAR 88 c, iOS `SKUyanisStrikeSahnesi.kendiAdi`; M0 `G.wallet ? handle : 'YOU'`):
 * hesap bağlıysa oyuncunun adı, değilse YOU / SEN. Bağlılık kimlik sahnesiyle aynı yüklem
 * (`connected || account.linked`); ad boşsa yedek söz.
 */
export const kendiAdi = (durum: CuzdanDurumu | null | undefined, kullaniciAdi: string | null | undefined): string => {
  const ad = kullaniciAdi?.trim() ?? '';
  if (!durum || !(durum.connected || durum.account.linked) || ad === '') return ut('uyanis.tablo.sen');
  return ad;
};

export const Siralama: React.FC<{ sonuc: StrikeSonucu; alan: StrikeAlan }> = ({ sonuc, alan }) => {
  const c = r();
  const cuzdan = useUyanisServis(x => x.cuzdan);
  const kullaniciAdi = useKullaniciAdi();
  const [sira, setSira] = useState(alan.rankAtZero);
  useEffect(() => {
    // Sıra 0% PnL'in yerinden senin yerine sayar (prototip `CountUp`, 500 ms sonra).
    const t = setTimeout(() => setSira(alan.rankAfter), 500);
    return () => clearTimeout(t);
  }, [alan.rankAfter]);
  return (
    <Giris x={400} style={s.panelKap}>
      <View style={[s.panel, { backgroundColor: c.kart, borderColor: c.cizgi }]} testID="sk-siralama">
        <View style={s.panelBaslik}>
          <UYazi rol="etiket" renk={c.soluk} tekSatir>{utf('uyanis.tablo.baslik', saatMetni(alan.windowHours, seciliParaDili()))}</UYazi>
          <SkBilgiDugmesi kimlik="strike.leaderboard" />
        </View>
        {alan.playersLive != null && (
          <View style={s.satir6}>
            <View style={[s.nokta, { backgroundColor: c.veri }]} />
            <UYazi rol="satirMetni" renk={c.veri}>{ucogul('uyanis.tablo.canli', alan.playersLive)}</UYazi>
          </View>
        )}
        {alan.top.length === 0 ? (
          <View style={s.aralik4}>
            <UYazi rol="satirMetni" renk={c.metin}>{ut('uyanis.tablo.bos')}</UYazi>
            <UYazi rol="satirMetni" renk={c.soluk}>{utf('uyanis.tablo.bos.sebep', saatMetni(alan.windowHours, seciliParaDili()))}</UYazi>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                fx.his('light');
                bilgiSayfasiAc({ kimlik: 'strike.leaderboard', canli: [] });
              }}
              style={s.hedef}
            >
              <UYazi rol="dugme" renk={c.vurgu} tekSatir>{ut('uyanis.tablo.nasil')}</UYazi>
            </Pressable>
          </View>
        ) : (
          <>
            {alan.top.map((t, i) => (
              <View key={i} style={s.tabloSatir}>
                <UYazi rol="satirMetni" renk={c.soluk} mono style={s.sira32}>{`#${i + 1}`}</UYazi>
                <UYazi rol="satirMetni" renk={c.metin} numberOfLines={1} style={s.esnek}>{t.handle}</UYazi>
                <UYazi rol="satirMetni" renk={renkAdi(pnlRengi(t.pnlPct))} mono>{yuzde(t.pnlPct, seciliParaDili())}</UYazi>
              </View>
            ))}
            <UYazi rol="satirMetni" renk={c.soluk} style={s.orta}>⋯</UYazi>
          </>
        )}
        <View style={[s.senSatir, { backgroundColor: alfa(c.vurgu, 0.1), borderColor: c.vurgu }]}>
          <UYazi rol="satirMetni" renk={c.vurgu} mono style={s.kalin}>{`#${sira}`}{alan.rankAfter < alan.rankAtZero ? ' ' : ''}</UYazi>
          {alan.rankAfter < alan.rankAtZero && <UYazi rol="satirMetni" renk={c.veri}>▲</UYazi>}
          <UYazi rol="satirMetni" renk={c.metin} numberOfLines={1} style={s.esnekKalin}>{kendiAdi(cuzdan, kullaniciAdi)}</UYazi>
          {sonuc.pnlPct != null && <UYazi rol="satirMetni" renk={renkAdi(pnlRengi(sonuc.pnlPct))} mono>{yuzde(sonuc.pnlPct, seciliParaDili())}</UYazi>}
        </View>
      </View>
    </Giris>
  );
};

const s = StyleSheet.create({
  dikey: { alignItems: 'center', gap: 12, alignSelf: 'stretch' },
  dikey8: { alignItems: 'center', gap: 8 },
  satir12: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  satir8: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  satir6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  orta: { textAlign: 'center' },
  denemeRozet: { borderWidth: 1, borderRadius: 2, height: 18, paddingHorizontal: 8, justifyContent: 'center' },
  canliKart: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ortaSutun: { alignItems: 'center', gap: 2 },
  sagSutun: { flex: 1, alignItems: 'flex-end', gap: 4 },
  kartAlti: { marginTop: 8 },
  dokumSatir: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  panelKap: { position: 'absolute', right: 12, bottom: 12, left: 12, alignItems: 'flex-end' },
  panel: { maxWidth: 340, width: '100%', padding: 12, borderRadius: 8, borderWidth: 1, gap: 6 },
  panelBaslik: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nokta: { width: 6, height: 6, borderRadius: 3 },
  tabloSatir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  senSatir: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 2, borderWidth: 1 },
  hedef: { minHeight: 44, justifyContent: 'center' },
  ust24: { marginTop: 24 },
  dikey24: { paddingVertical: 24 },
  dokum: { alignSelf: 'stretch', gap: 4, paddingTop: 4 },
  aralik4: { gap: 4 },
  sira32: { width: 32 },
  esnekKalin: { flex: 1, fontWeight: '700' },
  kalin: { fontWeight: '700' },
  esnek: { flex: 1 },
  genis: { alignSelf: 'stretch' },
});
