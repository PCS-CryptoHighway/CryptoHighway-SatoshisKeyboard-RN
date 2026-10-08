/**
 * OPEN POSITIONS (A-9; iOS `SKPozisyonPaneli` · `SKPozisyonKarti` ·
 * `SKKapanisKarnesi` · `SKClassicPozisyonSatiri`).
 *
 * "OPEN POSITIONS" · ⓘ terminal.position · boş: "No open position. The
 * keyboard is cool and waiting." · her açık SK_1 pozisyon bir kart: ↑ LONG
 * BTC · 1.0x · FUN | pnl / pnl % (veri/zarar) · entry · mark · size · liq ·
 * costs paid · borrow so far · [trailing stop at] · TP / SL / TRAIL %
 * yerinde düzenleme (UPDATE ORDERS) · CLOSE.
 *
 * YAPRAK (§6): kart fiyatı kendi okur; işaret 250 ms'de bir SAF fonksiyonla
 * (`markPosition`, sunucunun kural dosyasının kopyası) — YALNIZ GÖRÜNTÜ;
 * LIVE değilken DURUR. Para değiştiren sayı sunucudan (§4.6): karne
 * sunucunun kapanışıdır.
 *
 * CLOSE (§2.6 · §9 D4 · D7): basışta kapanış; cevap = karne. 409
 * POSITION_STATE_CHANGED → aynı kayıt kayıttan; 409 PRICE_OFFLINE → pozisyon
 * AÇIK kalır, tek satır. OFFLINE'da tuş sönük ve NEDENİ kartta yazar.
 *
 * KARNE (KARAR 10 · §9 D6/D7): kapanan kayıt AYNI yerde aşama değiştirir:
 * kart → karne (brüt → maliyet → net · başa baş · hareket · ödeme · referans)
 * → "Down to the record ›" ile satır kartına iner. İkinci ekran yok.
 *
 * CH_13: tek liste (§4.2) 1.3 döneminden kalan satırı da getirir; SK
 * formülüyle işaretlenmez, tetik ve CLOSE yok, tek satır "Classic position".
 */
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { his } from '../kabuk/his';
import { useUstBarTazele } from '../kabuk/ustBarOzeti';
import { rdl } from './tema';
import { tT, tTf } from './dil';
import { fiyat, kaldiracYazisi, yuzde } from './bicim';
import { isaretli, metin as dolarMetni, seciliParaDili } from '../para/sanalDolar';
import { HATA_METNI } from './hata';
import { kapatAcik } from './makine';
import { tetikIstegiKur, useTerminal } from './servis';
import { markPosition, nextTrailAnchor, trailStopPrice } from './kural/perps.rules';
import { dtodanKuralPozisyonu } from './grafik/cizgiler';
import { kisaKod } from './kural/kanon';
import type { Ch13PozisyonDTO, KapaliIslemDTO, Sk1PozisyonDTO } from './sozlesme';
import { useTerminalBesleme } from './SkPazarListesi';
import { Bosluk, GirdiAlani, Kart, KotasyonSatiri, Satir, Yazi, YuzeyDegeri, YuzeyDurumu, YuzeyEtiketi } from './bilesen/temel';
import { SkAksiyonTusu } from './bilesen/SkAksiyonTusu';
import { SkTerminalBilgi } from './bilesen/SkTerminalBilgi';

/** Kart işaretinin kadansı (iOS `TimelineView(.animation(minimumInterval: 0.25))`). */
export const ISARET_ARALIGI_MS = 250;
/** Likidasyona kalan mesafe bu oranın altına inince BİR kez amber uyarı (§9 D5). */
export const LIK_UYARI_ORANI = 0.25;

export const SkPozisyonPaneli: React.FC = () => {
  const pozisyonlar = useTerminal(s => s.pozisyonlar);
  const karne = useTerminal(s => s.karne);
  const tazele = useUstBarTazele();

  // C11: kapanış hangi yoldan gelirse gelsin (manuel · gözcü WS · kayıttan) ödeme değişti.
  const karneId = karne?.id;
  useEffect(() => {
    if (karneId) tazele();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [karneId]);

  return (
    <Kart testID="sk-terminal-pozisyonlar">
      <Satir>
        <YuzeyEtiketi metin={tT('sk.terminal.poz.baslik', 'OPEN POSITIONS')} />
        <Bosluk />
        <SkTerminalBilgi kimlik="terminal.position" />
      </Satir>
      {karne ? <SkKapanisKarnesi kayit={karne} /> : null}
      {pozisyonlar.length === 0
        ? !karne && <YuzeyDurumu testID="sk-terminal-poz-bos" metin={tT('sk.terminal.poz.bos', 'No open position. The keyboard is cool and waiting.')} />
        : pozisyonlar.map(p =>
            p.rulesVersion === 'SK_1' ? <SkPozisyonKarti key={p.id} pozisyon={p} /> : <ClassicSatiri key={p.id} pozisyon={p} />,
          )}
    </Kart>
  );
};

const SkPozisyonKarti: React.FC<{ pozisyon: Sk1PozisyonDTO }> = ({ pozisyon }) => {
  const r = rdl();
  const { hal, fiyat: canliFiyat } = useTerminalBesleme(pozisyon.marketId);
  const canli = hal === 'canli';
  const kart = useTerminal(s => s.kartlar[pozisyon.id]);
  const kapatilabilir = useTerminal(s => kapatAcik(s, pozisyon.id, canli));
  const kapat = useTerminal(s => s.kapat);
  const tetikUygula = useTerminal(s => s.tetikUygula);

  // 250 ms görüntü saati — LIVE değilken durur.
  const [simdi, setSimdi] = useState(() => Date.now());
  useEffect(() => {
    if (!canli) return;
    const t = setInterval(() => setSimdi(Date.now()), ISARET_ARALIGI_MS);
    return () => clearInterval(t);
  }, [canli]);

  // Yerel trailing çapası (YALNIZ görüntü; sunucununki bağlayıcı, ≤ 1 yazma/s).
  const yerelCapa = useRef<number | null>(null);
  const kural = dtodanKuralPozisyonu(pozisyon, Math.max(yerelCapa.current ?? 0, pozisyon.trailAnchor ?? pozisyon.entryPrice))!;
  if (canli && canliFiyat !== null && pozisyon.trailPct != null) yerelCapa.current = nextTrailAnchor(kural, canliFiyat);
  const isaret = canli && canliFiyat !== null ? markPosition(kural, canliFiyat, simdi) : null;

  // Tetik alanları (sunucu değeriyle dolar, sunucu değişince yeniden).
  const metin = (v: number | null) => (v === null ? '' : String(v));
  const [tp, setTp] = useState(metin(pozisyon.tp));
  const [sl, setSl] = useState(metin(pozisyon.sl));
  const [tr, setTr] = useState(metin(pozisyon.trailPct));
  useEffect(() => {
    setTp(metin(pozisyon.tp));
    setSl(metin(pozisyon.sl));
    setTr(metin(pozisyon.trailPct));
  }, [pozisyon.tp, pozisyon.sl, pozisyon.trailPct]);

  const [uyarildi, setUyarildi] = useState(false);
  const kalanOran = isaret
    ? (() => {
        const tam = Math.abs(pozisyon.entryPrice - isaret.liqPrice);
        return tam > 0 ? Math.abs(isaret.price - isaret.liqPrice) / tam : null;
      })()
    : null;
  const likYakin = !uyarildi && kalanOran !== null && kalanOran < LIK_UYARI_ORANI;
  useEffect(() => {
    if (likYakin) setUyarildi(true);
  }, [likYakin]);

  const long = pozisyon.side === 'long';
  const yonRengi = long ? r.veri : r.zarar;
  const odenen = pozisyon.costsSoFar.open + pozisyon.costsSoFar.impact + pozisyon.costsSoFar.slipEntry;
  const trail = trailStopPrice(kural);
  const mesgul = kart !== undefined && kart.asama !== 'acik';
  const pnlRengi = (isaret?.pnlNet ?? 0) < 0 ? r.zarar : r.veri;

  return (
    <Kart zemin="girdi" testID={`sk-terminal-poz-${pozisyon.id}`}>
      <Satir aralik={8} style={styles.ust}>
        <View style={styles.daral}>
          <Yazi rol="satirMetni" renk={yonRengi} tekSatir sayi style={styles.kalin}>
            {`${long ? '↑' : '↓'} ${tT(long ? 'sk.terminal.long' : 'sk.terminal.short')} ${pozisyon.marketId} · ${kaldiracYazisi(pozisyon.leverage, seciliParaDili())} · ${pozisyon.mode === 'ranked' ? 'RANKED' : 'FUN'}`}
          </Yazi>
          {/* iOS `SKPozisyonPaneli` (tur 14): ad sunucunun özetinden; özet yoksa satır yok (kaldıraçtan "+0" türetilmez). */}
          {pozisyon.keyboard ? (
            <Yazi rol="satirMetni" renk={r.soluk} tekSatir>
              {pozisyon.keyboard.name}
            </Yazi>
          ) : null}
        </View>
        <View style={styles.sag}>
          <YuzeyDegeri testID="sk-terminal-poz-pnl" metin={isaret ? isaretli(isaret.pnlNet, seciliParaDili()) : '—'} renk={pnlRengi} />
          <Yazi rol="satirMetni" renk={pnlRengi} tekSatir sayi>
            {isaret ? yuzde(isaret.pnlPct, seciliParaDili()) : ''}
          </Yazi>
        </View>
      </Satir>

      <View style={styles.liste}>
        <Satir aralik={16}>
          <View style={styles.yarim}><KotasyonSatiri etiket={tT('sk.terminal.poz.entry', 'entry')} deger={fiyat(pozisyon.entryPrice, seciliParaDili())} /></View>
          <View style={styles.yarim}><KotasyonSatiri etiket={tT('sk.terminal.poz.mark', 'mark')} deger={isaret ? fiyat(isaret.price, seciliParaDili()) : '—'} /></View>
        </Satir>
        <Satir aralik={16}>
          <View style={styles.yarim}><KotasyonSatiri etiket={tT('sk.terminal.poz.size', 'size')} deger={dolarMetni(pozisyon.sizeUsd, seciliParaDili())} /></View>
          <View style={styles.yarim}>
            <KotasyonSatiri etiket={tT('sk.terminal.poz.liq', 'liq')} deger={fiyat(isaret?.liqPrice ?? pozisyon.liqPrice, seciliParaDili())} bilgi="terminal.liquidation" degerRengi={r.zarar} />
          </View>
        </Satir>
        <Satir aralik={16}>
          <View style={styles.yarim}><KotasyonSatiri etiket={tT('sk.terminal.poz.odenen', 'costs paid')} deger={dolarMetni(odenen, seciliParaDili())} bilgi="terminal.costs" /></View>
          <View style={styles.yarim}><KotasyonSatiri etiket={tT('sk.terminal.poz.odunc', 'borrow so far')} deger={isaret ? dolarMetni(isaret.borrow, seciliParaDili()) : '—'} bilgi="terminal.costs" /></View>
        </Satir>
        {trail !== null ? (
          <KotasyonSatiri etiket={tT('sk.terminal.poz.trail', 'trailing stop at')} deger={fiyat(trail, seciliParaDili())} bilgi="terminal.orders" />
        ) : null}
      </View>

      {likYakin && isaret ? (
        <YuzeyDurumu metin={tTf('sk.terminal.poz.likYakin', fiyat(Math.abs(isaret.price - isaret.liqPrice), seciliParaDili()))} renk={r.amber} />
      ) : null}

      <Satir aralik={6} style={styles.ust}>
        <View style={styles.ucte}>
          <YuzeyEtiketi metin="TP" />
          <GirdiAlani testID="sk-terminal-poz-tp" deger={tp} degisti={setTp} yerTutucu={tT('sk.terminal.fiyat', 'price')} />
        </View>
        <View style={styles.ucte}>
          <YuzeyEtiketi metin="SL" />
          <GirdiAlani testID="sk-terminal-poz-sl" deger={sl} degisti={setSl} yerTutucu={tT('sk.terminal.fiyat', 'price')} />
        </View>
        <View style={styles.ucte}>
          <YuzeyEtiketi metin={tT('sk.terminal.poz.trailPct', 'TRAIL %')} />
          <GirdiAlani testID="sk-terminal-poz-trail" deger={tr} degisti={setTr} yerTutucu="%" />
        </View>
      </Satir>

      <View style={styles.eylemler}>
        <Satir aralik={4}>
          <SkAksiyonTusu
            testID="sk-terminal-poz-guncelle"
            etiket={tT('sk.terminal.poz.guncelle', 'UPDATE ORDERS')}
            bicim={{ tur: 'birincil' }}
            acik={!mesgul}
            basildi={() => tetikUygula(pozisyon.id, tetikIstegiKur({ tp, sl, trailPct: tr }, pozisyon))}
          />
          <SkTerminalBilgi kimlik="terminal.orders" />
        </Satir>
        <Satir aralik={4}>
          <SkAksiyonTusu
            testID="sk-terminal-poz-kapat"
            etiket={tT('sk.terminal.poz.kapat', 'CLOSE')}
            renk={r.amber}
            bicim={{ tur: 'tus', golge: 5 }}
            esnek={false}
            acik={kapatilabilir}
            basildi={() => kapat(pozisyon.id, canli)}
          />
          <SkTerminalBilgi kimlik="terminal.close" />
        </Satir>
      </View>

      {kart?.hata ? (
        <YuzeyDurumu testID="sk-terminal-poz-durum" metin={tT(HATA_METNI[kart.hata.tur])} renk={r.amber} />
      ) : !canli ? (
        // OFFLINE'da CLOSE sönük — NEDENİ burada (§4.5: pozisyon donuk, fiyat uydurulmaz).
        <YuzeyDurumu testID="sk-terminal-poz-durum" metin={tT('sk.terminal.poz.cevrimdisi', 'Feed offline · position frozen until prices return')} />
      ) : null}
    </Kart>
  );
};

const ClassicSatiri: React.FC<{ pozisyon: Ch13PozisyonDTO }> = ({ pozisyon }) => {
  const r = rdl();
  const long = pozisyon.side === 'long';
  return (
    <Kart zemin="girdi" testID={`sk-terminal-classic-${pozisyon.id}`} style={styles.siki}>
      <Satir>
        <Yazi rol="satirMetni" renk={long ? r.veri : r.zarar} tekSatir sayi style={styles.kalin}>
          {`${long ? '↑' : '↓'} ${tT(long ? 'sk.terminal.long' : 'sk.terminal.short')} ${pozisyon.marketId} · ${kaldiracYazisi(pozisyon.leverage, seciliParaDili())}`}
        </Yazi>
        <Bosluk />
        <Yazi rol="rozet" renk={r.soluk} tekSatir>
          CH_13
        </Yazi>
      </Satir>
      <KotasyonSatiri etiket={tT('sk.terminal.poz.entry', 'entry')} deger={pozisyon.entryPrice === null ? '—' : fiyat(pozisyon.entryPrice, seciliParaDili())} />
      <YuzeyDurumu metin={tT('sk.terminal.poz.classic', 'Classic position · managed in the Classic view')} />
    </Kart>
  );
};

/**
 * Kapanış sebebi → dil anahtarı + EN yedek (prototip `TradeHistory.tsx` `REASON`;
 * iOS 8cb4367c `SKKapanisSebebi` = Server `TerminalKapanisSebebi`, 7 sebep).
 */
export const KAPANIS_SEBEBI: Readonly<Record<string, readonly [anahtar: string, yedek: string]>> = {
  manual: ['sk.terminal.sebep.manual', 'closed'],
  liquidation: ['sk.terminal.sebep.liquidation', 'liquidated'],
  'stop-loss': ['sk.terminal.sebep.sl', 'stop-loss'],
  'take-profit': ['sk.terminal.sebep.tp', 'take-profit'],
  'trailing-stop': ['sk.terminal.sebep.trail', 'trailing stop'],
  'trial-ended': ['sk.terminal.sebep.trialEnded', 'trial ended'],
  'legend-lost': ['sk.terminal.sebep.legendLost', 'keyboard lost'],
};

/** Kapanış sebebi → oyuncu dili. Bilinmeyen sebep (yeni sunucu değeri) ham kalır: uydurma etiket yazılmaz. */
export const sebepMetni = (sebep: string): string => {
  const k = KAPANIS_SEBEBI[sebep];
  return k ? tT(k[0], k[1]) : sebep;
};

/** KARAR 10 karnesi: brüt → maliyet → net · başa baş · hareket · ödeme · referans. */
export const SkKapanisKarnesi: React.FC<{ kayit: KapaliIslemDTO }> = ({ kayit }) => {
  const r = rdl();
  const karneDus = useTerminal(s => s.karneDus);
  const likidasyon = kayit.reason === 'liquidation';
  const long = kayit.side === 'long';
  const pnlRengi = kayit.pnlNetUsd < 0 ? r.zarar : r.veri;
  return (
    <Kart zemin="girdi" cerceve={likidasyon ? r.zarar : undefined} testID="sk-terminal-karne">
      <Satir aralik={8} style={styles.ust}>
        <View style={styles.daral}>
          <Yazi rol="satirMetni" renk={long ? r.veri : r.zarar} tekSatir sayi style={styles.kalin}>
            {`${long ? '↑' : '↓'} ${tT(long ? 'sk.terminal.long' : 'sk.terminal.short')} ${kayit.marketId} · ${kaldiracYazisi(kayit.leverage, seciliParaDili())}`}
          </Yazi>
          <Yazi rol="satirMetni" renk={likidasyon ? r.zarar : r.soluk} tekSatir>
            {sebepMetni(kayit.reason)}
          </Yazi>
        </View>
        <View style={styles.sag}>
          <YuzeyDegeri metin={isaretli(kayit.pnlNetUsd, seciliParaDili())} renk={pnlRengi} />
          <Yazi rol="satirMetni" renk={pnlRengi} tekSatir sayi>
            {yuzde(kayit.pnlPct, seciliParaDili())}
          </Yazi>
        </View>
      </Satir>
      <View style={styles.liste}>
        <KotasyonSatiri etiket={tT('sk.terminal.karne.brut', 'Gross')} deger={isaretli(kayit.gross, seciliParaDili())} />
        <KotasyonSatiri etiket={tT('sk.terminal.karne.ucret', 'Costs')} deger={'-' + dolarMetni(kayit.costs.total, seciliParaDili())} bilgi="terminal.costs" />
        {likidasyon ? (
          // KARAR 3 dipnotu: çıkış ücreti kaybedilen teminattan, görünür.
          <KotasyonSatiri etiket={tT('sk.terminal.karne.kapanisUcreti', 'Close fee · from lost collateral')} deger={dolarMetni(kayit.costs.close, seciliParaDili())} />
        ) : null}
        <KotasyonSatiri etiket={tT('sk.terminal.karne.net', 'Net')} deger={isaretli(kayit.pnlNetUsd, seciliParaDili())} degerRengi={pnlRengi} />
        <KotasyonSatiri etiket={tT('sk.terminal.karne.basaBas', 'Break-even move')} deger={yuzde(kayit.breakEvenMovePct, seciliParaDili())} />
        <KotasyonSatiri etiket={tT('sk.terminal.karne.hareket', 'Price move')} deger={yuzde(kayit.movePct, seciliParaDili())} />
        <KotasyonSatiri etiket={tT('sk.terminal.karne.odeme', 'Paid out')} deger={dolarMetni(kayit.payoutUsd, seciliParaDili())} />
        <KotasyonSatiri
          etiket={tT('sk.terminal.karne.referans', 'Reference')}
          deger={kisaKod(kayit) ?? tT('sk.terminal.kayit.imzasiz', 'unsigned')}
          bilgi="terminal.history"
        />
      </View>
      <Satir>
        <View style={styles.daral}>
          <YuzeyDurumu metin={tT('sk.terminal.karne.sirada', 'Next: the record below keeps this trade, signed.')} />
        </View>
        <Pressable
          testID="sk-terminal-karne-indir"
          accessibilityRole="button"
          onPress={() => {
            his('light');
            karneDus();
          }}
          style={styles.indir}
        >
          <Yazi rol="dugme" renk={r.vurgu} tekSatir>
            {tT('sk.terminal.karne.indir', 'Down to the record ›')}
          </Yazi>
        </Pressable>
      </Satir>
    </Kart>
  );
};

const styles = StyleSheet.create({
  ust: { alignItems: 'flex-start' },
  daral: { flex: 1, gap: 4 },
  sag: { alignItems: 'flex-end', gap: 4 },
  kalin: { fontWeight: '700' },
  liste: { gap: 4 },
  yarim: { flex: 1 },
  ucte: { flex: 1, gap: 4 },
  eylemler: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  siki: { gap: 4 },
  indir: { minHeight: 44, justifyContent: 'center' },
});
