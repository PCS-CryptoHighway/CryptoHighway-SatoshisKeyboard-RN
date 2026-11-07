/**
 * MANIPULATION kartları (A-25; iOS `SKManipulationEkrani` + `SKManipPiyasaKarti`
 * + `SKManipBileti` + `SKManipDefterKarti`).
 *
 * Alarm şeridi · enstrüman şeridi · piyasa kartı (mum + pump/dump) · bilet ·
 * pozisyonlar · defter + limit emir · şerit · günün board'u. Her sayı
 * sunucudan; balina = gerçek büyük işlem (anonim), defter = gerçek emirler
 * (boşsa "EMPTY BOOK"), şerit adsız. Kaldıraç, gold bedeli, likidasyon
 * sunucunun kuralı: açılan pozisyonda gösterilir, istemcide önizleme YOK.
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useStore } from 'zustand';
import { useTema } from '../tema';
import { his } from '../kabuk/his';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import * as B from './bicim';
import { isaretli as isaretliDolar, metin as dolarMetni, seciliParaDili } from '../para/sanalDolar';
import { carpanMetni } from '../sayi/sayi';
import { piyasaT } from './metin';
import { durumSatiri, hataMetni } from './durum';
import { MumGrafigi } from './MumGrafigi';
import { PIkon } from './ikonlar';
import {
  PAyrac,
  PBirincilTus,
  PDeger,
  PDurum,
  PDurumRozeti,
  PEtiket,
  PGirdi,
  PHata,
  PIkincilTus,
  PKart,
  PRozet,
  PSaydamZemin,
  PSatir,
  PSecimCipi,
  PYazi,
  oranRengi,
  pnlRengi,
} from './parcalar';
import {
  TEMINATLAR,
  biletKapaliSebebi,
  sayiOku,
  type ManipDeposu,
} from './manipModeli';
import type { Balina, BoardSatiri, DefterKademesi, Enstruman, LansmanDetayi, Pozisyon, SeritSatiri } from './tipler';

const yonMetni = (long: boolean) => (long ? piyasaT('sk.m3.piyasa.bilet.long', 'LONG') : piyasaT('sk.m3.piyasa.bilet.short', 'SHORT'));
const tarafMetni = (al: boolean) => (al ? piyasaT('sk.m3.piyasa.emir.al', 'BUY') : piyasaT('sk.m3.piyasa.emir.sat', 'SELL'));

// ── Alarm şeridi ─────────────────────────────────────────────────────────

/** Son 30 sn: gerçek büyük işlem varsa rozet, yoksa "sakin defter" tek satırı. */
export const AlarmSeridi: React.FC<{ alarm: Balina | null; ticker: string; simdi: number }> = ({ alarm, ticker, simdi }) => {
  const t = useTema();
  return (
    <View style={stiller.satir6}>
      {alarm ? (
        <>
          <PRozet
            testID="sk-manip-alarm"
            metin={`${alarm.movePct >= 0 ? piyasaT('sk.m3.piyasa.alarm.alim', 'WHALE BUY') : piyasaT('sk.m3.piyasa.alarm.satim', 'WHALE SELL')} ${ticker} ${B.oranYuzde(alarm.movePct, seciliParaDili())}`}
            renk={alarm.movePct >= 0 ? t.renk.amber : t.renk.zarar}
            nokta
          />
          <PYazi rol="etiket" renk={t.renk.soluk}>
            {B.once(B.gecenSn(alarm.at, simdi))}
          </PYazi>
        </>
      ) : (
        <PYazi testID="sk-manip-sakin" rol="etiket" renk={t.renk.soluk} style={stiller.esnek}>
          {piyasaT('sk.m3.piyasa.alarm.sakin', 'QUIET BOOK · NO WHALE, PUMP OR DUMP IN 30 S')}
        </PYazi>
      )}
      <View style={stiller.bosluk} />
      <SkBilgiDugmesi kimlik="manip.whale" />
    </View>
  );
};

// ── Enstrüman şeridi ─────────────────────────────────────────────────────

export const EnstrumanSeridi: React.FC<{ enstrumanlar: Enstruman[]; seciliId: string | null; sec: (id: string) => void }> = ({
  enstrumanlar,
  seciliId,
  sec,
}) => {
  const t = useTema();
  return (
    <View style={stiller.dikey6}>
      <PEtiket metin="INSTRUMENTS" dilAnahtari="sk.m3.piyasa.enstrumanlar" bilgi="manip.copies" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={stiller.satir6}>
        {enstrumanlar.map(e => {
          const secili = e.id === seciliId;
          return (
            <Pressable
              key={e.id}
              testID={`sk-manip-enstruman-${e.id}`}
              accessibilityRole="button"
              accessibilityLabel={`${e.ticker} ${e.name}`}
              accessibilityState={{ selected: secili }}
              onPress={() => {
                his('secim');
                sec(e.id);
              }}
              style={[
                stiller.enstrumanCipi,
                { backgroundColor: t.renk.girdi, borderColor: secili ? t.renk.vurgu : t.renk.cizgi },
                secili ? stiller.cerceve2 : stiller.cerceve1,
              ]}
            >
              {secili ? <PSaydamZemin renk={t.renk.vurgu} oran={0.15} /> : null}
              <View style={stiller.satir4}>
                <PYazi rol="dugme" renk={secili ? t.renk.vurgu : t.renk.metin}>
                  {B.ticker(e.ticker)}
                </PYazi>
                {e.myPosition ? <View style={[stiller.nokta, { backgroundColor: t.renk.vurgu }]} /> : null}
              </View>
              <View style={stiller.satir6}>
                <PYazi rol="etiket" renk={t.renk.soluk} rakam>
                  {B.dolarFiyat(e.priceUsd, seciliParaDili())}
                </PYazi>
                <PYazi rol="satirMetni" renk={oranRengi(t.renk, e.change1h)} rakam>
                  {B.oranYuzde(e.change1h, seciliParaDili())}
                </PYazi>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

// ── Piyasa kartı ─────────────────────────────────────────────────────────

/** Prototip `DumpCracks`: statik çatlak yolu, kare saati yok. */
const CamCatlagi: React.FC<{ renk: string }> = ({ renk }) => (
  <View pointerEvents="none" style={StyleSheet.absoluteFill} testID="sk-manip-catlak">
    <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <Path
        d="M50 0 L46.5 20 L53.5 32 L44.5 50 L51.5 70 L47 100 M46.5 20 L30 27 L15 13 M53.5 32 L75 40 L90 30 M44.5 50 L27.5 63 M51.5 70 L72.5 80"
        stroke={renk}
        strokeOpacity={0.6}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
        fill="none"
      />
    </Svg>
  </View>
);

/** Prototip `WhaleBanner`: gerçek büyük işlem, anonim; 30 sn. */
const BalinaBandi: React.FC<{ alarm: Balina; ticker: string }> = ({ alarm, ticker }) => {
  const t = useTema();
  const yukari = alarm.movePct >= 0;
  const renk = yukari ? t.renk.amber : t.renk.zarar;
  return (
    <View pointerEvents="none" testID="sk-manip-balina-bandi" style={stiller.bantKap}>
      <View style={[stiller.bant, { backgroundColor: t.renk.kart, borderColor: renk }]}>
        <PIkon ad={yukari ? 'arrow.up.right' : 'arrow.down.right'} boy={22} renk={renk} daire />
        <View style={stiller.esnek}>
          <PYazi rol="rozet" renk={renk}>
            {`${piyasaT('sk.m3.piyasa.alarm.baslik', 'WHALE ALARM')} · ${ticker}`}
          </PYazi>
          <PYazi rol="satirMetni" renk={t.renk.metin} rakam>
            {`${yukari ? piyasaT('sk.m3.piyasa.alarm.aldi', 'BOUGHT') : piyasaT('sk.m3.piyasa.alarm.satti', 'SOLD')} ${dolarMetni(alarm.sizeUsd, seciliParaDili())} ${piyasaT('sk.m3.piyasa.alarm.tekSeferde', 'AT ONCE')}`}
          </PYazi>
        </View>
        <PYazi rol="buyukDeger" renk={renk} rakam>
          {B.oranYuzde(alarm.movePct, seciliParaDili())}
        </PYazi>
      </View>
    </View>
  );
};

export const PiyasaKarti: React.FC<{
  enstruman: Enstruman;
  detay: LansmanDetayi | null;
  alarm: Balina | null;
  pumping: boolean;
  dumping: boolean;
}> = ({ enstruman: e, detay, alarm, pumping, dumping }) => {
  const t = useTema();
  const change5m = detay?.change5m ?? 0;
  return (
    <PKart
      testID="sk-manip-piyasa"
      baslik={B.ticker(e.ticker)}
      bilgi="manip.market"
      rozet={<PRozet metin={e.name} renk={t.renk.soluk} bicim="ciplak" />}
    >
      <View style={stiller.satir8}>
        {pumping ? <PIkon ad="flame.fill" boy={18} renk={t.renk.kor} /> : null}
        {dumping ? <PIkon ad="bolt.slash.fill" boy={18} renk={t.renk.zarar} /> : null}
        <PDeger testID="sk-manip-fiyat" metin={B.dolarFiyat(detay?.curve.priceUsd ?? e.priceUsd, seciliParaDili())} />
        <View style={stiller.bosluk} />
        <View style={stiller.sagaYasli}>
          <View style={stiller.satir4}>
            <PYazi rol="etiket" renk={t.renk.soluk}>
              {piyasaT('sk.m3.piyasa.grafik.1sa', '1H')}
            </PYazi>
            <PYazi rol="satirMetni" renk={oranRengi(t.renk, e.change1h)} rakam>
              {B.oranYuzde(e.change1h, seciliParaDili())}
            </PYazi>
          </View>
          <View style={stiller.satir4}>
            <PYazi rol="etiket" renk={t.renk.soluk}>
              {piyasaT('sk.m3.piyasa.grafik.5dk', '5M')}
            </PYazi>
            <PYazi rol="satirMetni" renk={oranRengi(t.renk, change5m)} rakam>
              {B.oranYuzde(change5m, seciliParaDili())}
            </PYazi>
          </View>
        </View>
      </View>
      <View style={stiller.satir6}>
        <PDurumRozeti durum={e.status} />
        <PRozet metin={`${piyasaT('sk.m3.piyasa.mcap', 'MCAP')} ${dolarMetni(e.marketCapUsd, seciliParaDili())}`} renk={t.renk.soluk} bicim="ciplak" />
        <PRozet metin={`${piyasaT('sk.m3.piyasa.hacim', 'VOL')} ${dolarMetni(e.volumeUsd, seciliParaDili())}`} renk={t.renk.soluk} bicim="ciplak" />
      </View>
      <View style={stiller.grafik}>
        <MumGrafigi testID="sk-manip-mum" mumlar={detay?.candles ?? []} yukseklik={190} />
        {dumping ? <CamCatlagi renk={t.renk.zarar} /> : null}
        {alarm ? <BalinaBandi alarm={alarm} ticker={e.ticker} /> : null}
      </View>
    </PKart>
  );
};

// ── Bilet ────────────────────────────────────────────────────────────────

const TarafTusu: React.FC<{ long: boolean; secili: boolean; sec: () => void }> = ({ long, secili, sec }) => {
  const t = useTema();
  const renk = long ? t.renk.veri : t.renk.zarar;
  return (
    <Pressable
      testID={`sk-manip-taraf-${long ? 'long' : 'short'}`}
      accessibilityRole="button"
      accessibilityState={{ selected: secili }}
      onPress={() => {
        his('medium');
        sec();
      }}
      style={[stiller.tarafTusu, t.rol.tusKutu, { borderColor: renk, backgroundColor: t.renk.girdi }, secili ? null : stiller.secilmemis]}
    >
      {secili ? <PSaydamZemin renk={renk} oran={0.15} kose={t.olcu.tusKosesi} /> : null}
      <PIkon ad={long ? 'arrowtriangle.up.fill' : 'arrowtriangle.down.fill'} boy={12} renk={renk} />
      <PYazi rol="tus" renk={renk}>
        {yonMetni(long)}
      </PYazi>
    </Pressable>
  );
};

export const Bilet: React.FC<{ depo: ManipDeposu; enstruman: Enstruman }> = ({ depo, enstruman }) => {
  const t = useTema();
  const h = useStore(depo);
  const kapali = biletKapaliSebebi(h, enstruman);
  return (
    <PKart
      testID="sk-manip-bilet"
      baslik="MARKET ORDER"
      dilAnahtari="sk.m3.piyasa.bilet"
      bilgi="manip.position"
      rozet={<PRozet metin={B.ticker(enstruman.ticker)} renk={t.renk.soluk} bicim="ciplak" />}
    >
      <View style={stiller.satir8}>
        <TarafTusu long secili={h.long} sec={() => h.ayarla({ long: true })} />
        <TarafTusu long={false} secili={!h.long} sec={() => h.ayarla({ long: false })} />
      </View>
      <PEtiket metin="MARGIN" dilAnahtari="sk.m3.piyasa.teminat" />
      <View style={stiller.satir6}>
        {TEMINATLAR.map(m => (
          <PSecimCipi key={m} testID={`sk-manip-teminat-${m}`} metin={dolarMetni(m, seciliParaDili())} secili={h.teminat === m} sec={() => h.ayarla({ teminat: m })} />
        ))}
      </View>
      <PHata metin={h.hata ? hataMetni(h.hata) : null} />
      <PBirincilTus
        testID="sk-manip-ac"
        metin={`${h.long ? piyasaT('sk.m3.piyasa.bilet.longAc', 'OPEN LONG') : piyasaT('sk.m3.piyasa.bilet.shortAc', 'OPEN SHORT')} · ${dolarMetni(h.teminat, seciliParaDili())}`}
        acik={kapali === null}
        sebep={kapali ? hataMetni(kapali) : null}
        yukleniyor={h.yukleniyor}
        bas={() => {
          h.pozisyonAc();
        }}
      />
    </PKart>
  );
};

// ── Pozisyonlar ──────────────────────────────────────────────────────────

const PozisyonSatiri: React.FC<{ p: Pozisyon; ticker: string; yukleniyor: boolean; kapat: () => void }> = ({ p, ticker, yukleniyor, kapat }) => {
  const t = useTema();
  const pnl = p.unrealizedUsd ?? 0;
  return (
    <View testID={`sk-manip-pozisyon-${p.id}`} style={[stiller.pozisyon, { borderColor: t.renk.cizgi }]}>
      <View style={stiller.satir6}>
        <PYazi rol="kartBasligi" renk={p.side === 'long' ? t.renk.veri : t.renk.zarar}>
          {`${yonMetni(p.side === 'long')} ${B.ticker(ticker)}`}
        </PYazi>
        <PYazi rol="etiket" renk={t.renk.soluk} rakam>
          {`${B.kaldirac(p.leverage, seciliParaDili())} · ${dolarMetni(p.marginUsd, seciliParaDili())}`}
        </PYazi>
        <View style={stiller.bosluk} />
        <PDeger metin={isaretliDolar(pnl, seciliParaDili())} renk={pnlRengi(t.renk, pnl)} />
      </View>
      {/* KARAR 75 (b): terminal pozisyon satırıyla aynı rol — kaldıracı veren klavyenin adı (sunucunun); null → ad yok. */}
      {p.keyboard ? (
        <PYazi testID={`sk-manip-pozisyon-klavye-${p.id}`} rol="satirMetni" renk={t.renk.soluk}>
          {p.keyboard.name}
        </PYazi>
      ) : null}
      <PSatir etiket={piyasaT('sk.m3.piyasa.pozisyon.giris', 'ENTRY')} deger={B.dolarFiyat(p.entry, seciliParaDili())} />
      <PSatir etiket={piyasaT('sk.m3.piyasa.pozisyon.mark', 'MARK')} deger={p.markPrice !== null ? B.dolarFiyat(p.markPrice, seciliParaDili()) : '—'} />
      <PSatir etiket={piyasaT('sk.m3.piyasa.pozisyon.liq', 'LIQUIDATION')} deger={B.dolarFiyat(p.liq, seciliParaDili())} renk={t.renk.zarar} />
      <PSatir
        etiket={piyasaT('sk.m3.piyasa.pozisyon.bedel', 'COST')}
        deger={`${B.adet(p.gold, seciliParaDili())} ${piyasaT('sk.birim.gold', 'gold')}`}
      />
      <PIkincilTus testID={`sk-manip-kapat-${p.id}`} metin={piyasaT('sk.m3.piyasa.pozisyon.kapat', 'CLOSE')} yukleniyor={yukleniyor} bas={kapat} />
    </View>
  );
};

/**
 * Kapanan satırın etiketi (iOS `SKManipBileti.kapanisEtiketi`, tur 16 · Blok 87). Sunucunun
 * kapattığı pozisyon — deneme bitti (`trial-ended`) ya da Satoshi's Keyboard tahtı el
 * değiştirdi (`legend-lost`, Server Blok 83, KARAR 75 b) — CLOSED yerine piyasanın kendi
 * m3 anahtarını taşır (`piyasa.pozisyon.denemeBitti` · `.klavyeKaybedildi`: TRIAL ENDED ·
 * KEYBOARD LOST / DENEME BİTTİ · KLAVYE KAYBEDİLDİ), terminalin sebep adını değil.
 * Büyütmeyi `etiket` rolü yapar (`harf/Metin`, metnin kendi diliyle — iOS `buyukHarf(.dil)`).
 */
const kapanisEtiketi = (p: Pick<Pozisyon, 'status' | 'closeReason'>): string => {
  if (p.status === 'LIQUIDATED') return piyasaT('sk.m3.piyasa.pozisyon.likide', 'LIQUIDATED');
  if (p.closeReason === 'trial-ended') return piyasaT('sk.m3.piyasa.pozisyon.denemeBitti', 'TRIAL ENDED');
  if (p.closeReason === 'legend-lost') return piyasaT('sk.m3.piyasa.pozisyon.klavyeKaybedildi', 'KEYBOARD LOST');
  return piyasaT('sk.m3.piyasa.pozisyon.kapandi', 'CLOSED');
};

export const PozisyonlarKarti: React.FC<{ depo: ManipDeposu }> = ({ depo }) => {
  const t = useTema();
  const h = useStore(depo);
  const ticker = (inst: string) => h.enstrumanlar.find(e => e.id === inst)?.ticker ?? '';
  const acik = h.pozisyonlar.filter(p => p.status === 'OPEN');
  const kapanan = h.pozisyonlar.filter(p => p.status !== 'OPEN').slice(0, 4);
  return (
    <PKart testID="sk-manip-pozisyonlar" baslik="YOUR POSITIONS" dilAnahtari="sk.m3.piyasa.pozisyonlar" bilgi="manip.position">
      {acik.length === 0 ? <PDurum metin={piyasaT('sk.m3.piyasa.pozisyon.yok', 'NO OPEN POSITION')} /> : null}
      {acik.map(p => (
        <PozisyonSatiri
          key={p.id}
          p={p}
          ticker={ticker(p.instrument)}
          yukleniyor={h.yukleniyor}
          kapat={() => {
            h.pozisyonKapat(p.id);
          }}
        />
      ))}
      {kapanan.length > 0 ? <PAyrac /> : null}
      {kapanan.map(p => (
        <View key={p.id} style={stiller.satir6}>
          <View style={stiller.esnek}>
            <PYazi testID={`sk-manip-kapanis-${p.id}`} rol="etiket" renk={t.renk.soluk}>
              {`${kapanisEtiketi(p)} · ${yonMetni(p.side === 'long')} ${B.ticker(ticker(p.instrument))}`}
            </PYazi>
          </View>
          <PYazi rol="satirMetni" renk={pnlRengi(t.renk, p.pnlUsd ?? 0)} rakam>
            {isaretliDolar(p.pnlUsd ?? 0, seciliParaDili())}
          </PYazi>
        </View>
      ))}
    </PKart>
  );
};

// ── Defter + limit emir ──────────────────────────────────────────────────

const Kademe: React.FC<{ k: DefterKademesi; oran: number; alis: boolean }> = ({ k, oran, alis }) => {
  const t = useTema();
  const renk = alis ? t.renk.veri : t.renk.zarar;
  return (
    <View style={stiller.kademe}>
      <View style={stiller.kademeCubukYeri} pointerEvents="none">
        <View style={[stiller.kademeCubuk, { width: `${Math.max(0.5, oran * 100)}%`, backgroundColor: renk }]} />
      </View>
      <PYazi rol="satirMetni" renk={renk} rakam>
        {B.fiyat(k.price, seciliParaDili())}
      </PYazi>
      <View style={stiller.bosluk} />
      <PYazi rol="satirMetni" renk={t.renk.soluk} rakam>
        {B.adet(k.size, seciliParaDili())}
      </PYazi>
    </View>
  );
};

export const DefterKarti: React.FC<{ depo: ManipDeposu }> = ({ depo }) => {
  const t = useTema();
  const h = useStore(depo);
  const d = h.defter;
  const emirGecerli = sayiOku(h.emirFiyat) > 0 && sayiOku(h.emirAdet) > 0;
  const enBuyuk = d ? Math.max(...[...d.asks, ...d.bids].map(k => k.size), 1e-9) : 1;
  return (
    <PKart
      testID="sk-manip-defter"
      baslik="ORDER BOOK"
      dilAnahtari="sk.m3.piyasa.defter"
      bilgi="manip.book"
      rozet={<PRozet metin={piyasaT('sk.m3.piyasa.defter.gercek', 'REAL ORDERS ONLY')} renk={t.renk.soluk} bicim="ciplak" />}
    >
      {d ? (
        <View style={stiller.dikey2}>
          {d.empty ? (
            <PDurum testID="sk-manip-defter-bos" metin={piyasaT('sk.m3.piyasa.defter.bos', 'EMPTY BOOK · NO OPEN LIMIT ORDERS')} />
          ) : (
            d.asks
              .slice(0, 8)
              .reverse()
              .map((k, i) => <Kademe key={`a${i}`} k={k} oran={k.size / enBuyuk} alis={false} />)
          )}
          <View style={[stiller.orta, { borderColor: t.renk.cizgi }]}>
            <PYazi testID="sk-manip-egri-fiyati" rol="satirMetni" renk={t.renk.vurgu} rakam kalin>
              {B.dolarFiyat(d.curvePriceUsd, seciliParaDili())}
            </PYazi>
            <PYazi rol="etiket" renk={t.renk.soluk}>
              {piyasaT('sk.m3.piyasa.defter.egri', 'CURVE')}
            </PYazi>
            <View style={stiller.bosluk} />
            {d.spread !== null ? (
              <PYazi rol="etiket" renk={t.renk.soluk} rakam>
                {`${piyasaT('sk.m3.piyasa.defter.makas', 'SPREAD')} ${B.oranYuzde(d.spread, seciliParaDili(), 2)}`}
              </PYazi>
            ) : null}
          </View>
          {d.empty ? null : d.bids.slice(0, 8).map((k, i) => <Kademe key={`b${i}`} k={k} oran={k.size / enBuyuk} alis />)}
        </View>
      ) : (
        <PDurum metin={durumSatiri(h.durum) ?? piyasaT('sk.m3.piyasa.durum.yukleniyor', 'READING THE SERVER…')} />
      )}

      <PAyrac />
      <PEtiket metin="LIMIT ORDER" dilAnahtari="sk.m3.piyasa.emir" />
      <View style={stiller.satir6}>
        <PSecimCipi testID="sk-manip-emir-al" metin={tarafMetni(true)} secili={h.emirAlis} sec={() => h.ayarla({ emirAlis: true })} />
        <PSecimCipi testID="sk-manip-emir-sat" metin={tarafMetni(false)} secili={!h.emirAlis} sec={() => h.ayarla({ emirAlis: false })} />
      </View>
      <View style={stiller.satir6}>
        <PGirdi
          testID="sk-manip-emir-fiyat"
          yerTutucu={piyasaT('sk.m3.piyasa.emir.fiyat', 'PRICE $')}
          metin={h.emirFiyat}
          degistir={s => h.ayarla({ emirFiyat: s })}
          ondalik
        />
        <PGirdi
          testID="sk-manip-emir-adet"
          yerTutucu={piyasaT('sk.m3.piyasa.emir.adet', 'SIZE · TOKENS')}
          metin={h.emirAdet}
          degistir={s => h.ayarla({ emirAdet: s })}
          ondalik
        />
      </View>
      <PIkincilTus
        testID="sk-manip-emir-ver"
        metin={piyasaT('sk.m3.piyasa.emir.ver', 'PLACE LIMIT ORDER')}
        acik={emirGecerli}
        sebep={piyasaT('sk.m3.piyasa.emir.eksik', 'Enter a price and a size first.')}
        yukleniyor={h.yukleniyor}
        bas={() => {
          h.emirVer();
        }}
      />
      {h.benim && h.benim.openOrders.length > 0 ? (
        <>
          <PEtiket metin="YOUR OPEN ORDERS" dilAnahtari="sk.m3.piyasa.emir.acik" />
          {h.benim.openOrders.map(e => (
            <View key={e.id} style={stiller.satir6}>
              <PRozet metin={tarafMetni(e.side === 'BUY')} renk={e.side === 'BUY' ? t.renk.veri : t.renk.zarar} bicim="ciplak" />
              <PYazi rol="satirMetni" renk={t.renk.metin} rakam style={stiller.esnek}>
                {`${B.adet(e.remaining, seciliParaDili())} @ ${B.dolarFiyat(e.price, seciliParaDili())}`}
              </PYazi>
              <Pressable
                testID={`sk-manip-emir-iptal-${e.id}`}
                accessibilityRole="button"
                accessibilityLabel={piyasaT('sk.m3.piyasa.emir.iptal', 'CANCEL ORDER')}
                onPress={() => {
                  his('light');
                  h.emirIptal(e.id);
                }}
                style={stiller.iptal}
              >
                <PIkon ad="xmark" boy={14} renk={t.renk.soluk} />
              </Pressable>
            </View>
          ))}
        </>
      ) : null}
    </PKart>
  );
};

// ── Şerit ────────────────────────────────────────────────────────────────

export const SeritKarti: React.FC<{ rows: SeritSatiri[] }> = ({ rows }) => {
  const t = useTema();
  return (
    <PKart
      testID="sk-manip-serit"
      baslik="TAPE"
      dilAnahtari="sk.m3.piyasa.serit"
      bilgi="manip.records"
      rozet={<PRozet metin={piyasaT('sk.m3.piyasa.serit.adsiz', 'NO NAMES')} renk={t.renk.soluk} bicim="ciplak" />}
    >
      <View style={stiller.dikey2}>
        {rows.length === 0 ? <PDurum testID="sk-manip-serit-bos" metin={piyasaT('sk.m3.piyasa.serit.bos', 'EMPTY · NO TRADES YET')} /> : null}
        {rows.slice(0, 12).map((r, i) => {
          const an = B.tarih(r.at);
          return (
            <View key={`${r.at}${i}`} style={stiller.seritSatiri}>
              {r.mine ? <PSaydamZemin renk={t.renk.vurgu} oran={0.08} kose={9} /> : null}
              <PYazi rol="etiket" renk={t.renk.soluk} rakam>
                {an ? B.saat(an) : '—'}
              </PYazi>
              <PYazi rol="satirMetni" renk={r.side === 'buy' ? t.renk.veri : t.renk.zarar} rakam>
                {B.fiyat(r.price, seciliParaDili())}
              </PYazi>
              <View style={stiller.bosluk} />
              <PYazi rol="satirMetni" renk={t.renk.soluk} rakam>
                {dolarMetni(r.quoteUsd, seciliParaDili())}
              </PYazi>
              <PYazi rol="etiket" renk={t.renk.soluk} style={stiller.mekan}>
                {r.venue === 'book' ? piyasaT('sk.m3.piyasa.serit.defter', 'BOOK') : piyasaT('sk.m3.piyasa.defter.egri', 'CURVE')}
              </PYazi>
              {r.mine ? <PRozet metin={piyasaT('sk.m3.piyasa.sen', 'YOU')} renk={t.renk.vurgu} bicim="dolgu" /> : null}
            </View>
          );
        })}
      </View>
    </PKart>
  );
};

// ── Board ────────────────────────────────────────────────────────────────

/** Günün gerçekleşen kâr/zararı — adlar ve sıralama sunucudan. */
export const BoardKarti: React.FC<{ board: { rows: BoardSatiri[]; me: BoardSatiri | null } | null }> = ({ board }) => {
  const t = useTema();
  return (
    <PKart testID="sk-manip-board" baslik="TODAY'S MANIPULATION BOARD" dilAnahtari="sk.m3.piyasa.board" bilgi="manip.board">
      {board ? (
        <View style={stiller.dikey4}>
          {board.me ? (
            <PSatir
              etiket={piyasaT('sk.m3.piyasa.board.sen', 'YOU')}
              deger={`#${board.me.rank} · ${isaretliDolar(board.me.pnlUsd, seciliParaDili())}`}
              renk={pnlRengi(t.renk, board.me.pnlUsd)}
            />
          ) : (
            <PDurum metin={piyasaT('sk.m3.piyasa.board.siralanmadi', 'NOT RANKED YET · CLOSE A POSITION TO ENTER')} />
          )}
          {board.rows.length === 0 ? (
            <PDurum testID="sk-manip-board-bos" metin={piyasaT('sk.m3.piyasa.board.bos', 'EMPTY · NO REALIZED TRADES TODAY')} />
          ) : (
            board.rows.slice(0, 5).map(r => (
              <View key={r.rank} style={stiller.satir6}>
                <PYazi rol="satirMetni" renk={t.renk.soluk} rakam>{`#${r.rank}`}</PYazi>
                <PYazi rol="satirMetni" renk={t.renk.metin} style={stiller.esnek}>
                  {r.username}
                </PYazi>
                <PYazi rol="etiket" renk={t.renk.soluk} rakam>{carpanMetni(r.trades, seciliParaDili(), { min: 0, max: 0 })}</PYazi>
                <PYazi rol="satirMetni" renk={pnlRengi(t.renk, r.pnlUsd)} rakam>
                  {isaretliDolar(r.pnlUsd, seciliParaDili())}
                </PYazi>
              </View>
            ))
          )}
        </View>
      ) : (
        <PDurum metin={piyasaT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED')} />
      )}
    </PKart>
  );
};

const stiller = StyleSheet.create({
  satir4: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  satir6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satir8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dikey2: { gap: 2 },
  dikey4: { gap: 4 },
  dikey6: { gap: 6 },
  esnek: { flex: 1 },
  bosluk: { flex: 1 },
  sagaYasli: { alignItems: 'flex-end', gap: 2 },
  nokta: { width: 6, height: 6, borderRadius: 3 },
  enstrumanCipi: { minHeight: 44, borderRadius: 4, paddingHorizontal: 12, paddingVertical: 4, justifyContent: 'center', gap: 2 },
  grafik: { height: 190 },
  bantKap: { position: 'absolute', top: 0, left: 0, right: 0, padding: 6 },
  bant: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 4, borderWidth: 1 },
  tarafTusu: { flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 2 },
  pozisyon: { gap: 4, padding: 8, borderWidth: 1, borderRadius: 4 },
  kademe: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4, minHeight: 18 },
  kademeCubukYeri: { ...StyleSheet.absoluteFillObject, alignItems: 'flex-end' },
  kademeCubuk: { height: '100%', borderRadius: 9, opacity: 0.15 },
  cerceve1: { borderWidth: 1 },
  cerceve2: { borderWidth: 2 },
  secilmemis: { opacity: 0.6 },
  orta: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 2, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth },
  iptal: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  seritSatiri: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4, minHeight: 18 },
  mekan: { width: 44, textAlign: 'right' },
});
