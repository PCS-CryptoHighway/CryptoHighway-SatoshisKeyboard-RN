/**
 * TOKEN LAUNCH kartları (A-25; iOS `SKTokenLaunchEkrani` + `SKLaunchDetayi` +
 * `SKLaunchFormu`).
 *
 * Canlı lansmanlar (son 90 dk + kendi lansmanların) · seçili tokenin detayı
 * (mum, bonding curve yolu, ücret, ALIM, çanta, kurucu bloğu, işlemler) ·
 * yeni token formu · senin tokenlerin. Her sayı sunucudan: `holders`,
 * `valueIfSoldNowUsd`, `pnlUsd`, `feeBpsNow`, bedel. Kalabalık/sniper/panik
 * akışı YOK; işlemler adsız, gerçek.
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useStore } from 'zustand';
import { useTema } from '../tema';
import { his } from '../kabuk/his';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import * as B from './bicim';
import { isaretli as isaretliDolar, metin as dolarMetni, seciliParaDili } from '../para/sanalDolar';
import { piyasaT } from './metin';
import { oranMetni } from '../sayi/sayi';
import { hataMetni } from './durum';
import { MumGrafigi } from './MumGrafigi';
import { BaglanmaEgrisi } from './BaglanmaEgrisi';
import {
  PAyrac,
  PBirincilTus,
  PDurum,
  PDurumRozeti,
  PEtiket,
  PGirdi,
  PHata,
  PIkincilTus,
  PKart,
  PMezuniyetCubugu,
  PRozet,
  PSaydamZemin,
  PSatir,
  PSecimCipi,
  PTokenGlifi,
  PYazi,
  oranRengi,
  pnlRengi,
} from './parcalar';
import {
  ALIM_TUTARLARI,
  DEV_BUYLAR,
  VEST_PCTLER,
  benimkiler,
  formGecerli,
  tickerSuz,
  type LaunchDeposu,
} from './launchModeli';
import type { LansmanIslemi, LansmanKarti } from './tipler';

const onceMetni = (iso: string, simdi: number) => `${B.once(B.gecenSn(iso, simdi))} ${piyasaT('sk.m3.piyasa.once', 'AGO')}`;

// ── Canlı lansmanlar ─────────────────────────────────────────────────────

const AkisSatiri: React.FC<{ k: LansmanKarti; secili: boolean; sec: () => void; simdi: number }> = ({ k, secili, sec, simdi }) => {
  const t = useTema();
  return (
    <Pressable
      testID={`sk-launch-akis-${k.id}`}
      accessibilityRole="button"
      accessibilityLabel={`${k.ticker} ${k.name}`}
      accessibilityState={{ selected: secili }}
      onPress={() => {
        his('secim');
        sec();
      }}
      style={[stiller.akisSatiri, { borderColor: secili ? t.renk.vurgu : t.renk.cizgi }, secili ? stiller.cerceve2 : stiller.cerceve1]}
    >
      {secili ? <PSaydamZemin renk={t.renk.vurgu} oran={0.08} /> : null}
      <View style={stiller.satir8}>
        <PTokenGlifi ticker={k.ticker} glyph={k.glyph} />
        <View style={stiller.esnek}>
          <View style={stiller.satir6}>
            <PYazi rol="kartBasligi" renk={t.renk.metin}>
              {B.ticker(k.ticker)}
            </PYazi>
            <PYazi rol="satirMetni" renk={t.renk.soluk} style={stiller.esnekKucul}>
              {k.name}
            </PYazi>
            {k.mine ? <PRozet metin={piyasaT('sk.m3.piyasa.senin', 'YOURS')} renk={t.renk.vurgu} bicim="dolgu" /> : null}
          </View>
          <PYazi rol="etiket" renk={t.renk.soluk} rakam>
            {onceMetni(k.launchedAt, simdi)}
          </PYazi>
        </View>
        <PDurumRozeti durum={k.status} />
      </View>
      <View style={stiller.satir8}>
        <PYazi rol="satirMetni" renk={t.renk.metin} rakam>
          {`${piyasaT('sk.m3.piyasa.mcap', 'MCAP')} ${dolarMetni(k.marketCapUsd, seciliParaDili())}`}
        </PYazi>
        <PYazi testID={`sk-launch-holders-${k.id}`} rol="etiket" renk={t.renk.soluk} rakam>
          {`${k.holders} ${piyasaT('sk.m3.piyasa.holders', 'HOLDERS')}`}
        </PYazi>
        <View style={stiller.bosluk} />
        <PYazi rol="satirMetni" renk={oranRengi(t.renk, k.change5m)} rakam>
          {`${B.oranYuzde(k.change5m, seciliParaDili())} ${piyasaT('sk.m3.piyasa.grafik.5dk', '5M')}`}
        </PYazi>
      </View>
      <PMezuniyetCubugu oran={k.graduation} durum={k.status} />
      <View style={stiller.satir6}>
        <PYazi rol="etiket" renk={t.renk.soluk} rakam>
          {k.status === 'graduated'
            ? piyasaT('sk.m3.piyasa.mezun.havuz', 'ON THE POOL')
            : `${oranMetni(Math.round(k.graduation * 100), seciliParaDili(), 0)} ${piyasaT('sk.m3.piyasa.mezun.egri', 'OF THE CURVE')}`}
        </PYazi>
        {k.antiSniper ? <PRozet metin={piyasaT('sk.m3.piyasa.antiSniper', 'ANTI-SNIPER')} renk={t.renk.soluk} bicim="ciplak" /> : null}
        {k.vestPct > 0 ? (
          <PRozet metin={`${piyasaT('sk.m3.piyasa.vested', 'VESTED')} ${oranMetni(k.vestPct, seciliParaDili())}`} renk={t.renk.soluk} bicim="ciplak" />
        ) : null}
      </View>
    </Pressable>
  );
};

export const AkisKarti: React.FC<{ depo: LaunchDeposu; simdi: number }> = ({ depo, simdi }) => {
  const t = useTema();
  const h = useStore(depo);
  return (
    <PKart
      testID="sk-launch-akis"
      baslik="LIVE LAUNCHES"
      dilAnahtari="sk.m3.piyasa.akis"
      bilgi="launch.feed"
      rozet={<PRozet metin={piyasaT('sk.m3.piyasa.akis.pencere', 'LAST 90 MIN')} renk={t.renk.soluk} bicim="ciplak" />}
    >
      {h.akis.length === 0 ? (
        <PDurum testID="sk-launch-akis-bos" metin={piyasaT('sk.m3.piyasa.akis.bos', 'EMPTY · NO LAUNCH IN THE LAST 90 MIN · BE THE FIRST')} />
      ) : null}
      {h.akis.map(k => (
        <AkisSatiri key={k.id} k={k} secili={k.id === h.seciliId} sec={() => h.sec(k.id)} simdi={simdi} />
      ))}
    </PKart>
  );
};

// ── Detay ────────────────────────────────────────────────────────────────

/** İşlem türü rozeti (prototip `KIND`): YOU · DEV · RUG · LIQUIDATED · POSITION · ANON. */
const IslemTuruRozeti: React.FC<{ i: LansmanIslemi }> = ({ i }) => {
  const t = useTema();
  if (i.mine) return <PRozet metin={piyasaT('sk.m3.piyasa.sen', 'YOU')} renk={t.renk.vurgu} bicim="dolgu" />;
  switch (i.kind) {
    case 'dev':
      return <PRozet metin={piyasaT('sk.m3.piyasa.islem.dev', 'DEV')} renk={t.renk.amber} bicim="ciplak" />;
    case 'rug':
      return <PRozet metin={piyasaT('sk.m3.piyasa.islem.rug', 'RUG')} renk={t.renk.zarar} bicim="dolgu" murekkep={t.renk.zemin} />;
    case 'liquidation':
      return <PRozet metin={piyasaT('sk.m3.piyasa.pozisyon.likide', 'LIQUIDATED')} renk={t.renk.zarar} bicim="ciplak" />;
    case 'position-open':
    case 'position-close':
      return <PRozet metin={piyasaT('sk.m3.piyasa.islem.pozisyon', 'POSITION')} renk={t.renk.soluk} bicim="ciplak" />;
    default:
      return <PRozet metin={piyasaT('sk.m3.piyasa.islem.anonim', 'ANON')} renk={t.renk.soluk} bicim="ciplak" />;
  }
};

const Sutun: React.FC<{ anahtar: string; varsayilan: string; deger: string; bilgi?: string; testID?: string }> = ({
  anahtar,
  varsayilan,
  deger,
  bilgi,
  testID,
}) => {
  const t = useTema();
  return (
    <View style={stiller.sutun}>
      <PEtiket metin={varsayilan} dilAnahtari={anahtar} bilgi={bilgi} />
      <PYazi testID={testID} rol="satirMetni" renk={t.renk.metin} rakam kalin>
        {deger}
      </PYazi>
    </View>
  );
};

export const LaunchDetayi: React.FC<{ depo: LaunchDeposu; kart: LansmanKarti; simdi: number }> = ({ depo, kart, simdi }) => {
  const t = useTema();
  const h = useStore(depo);
  const d = h.detay && h.detay.id === kart.id ? h.detay : null;
  const c = d?.bag ?? null;
  const oyuncuCantasi = c ? c.amount - c.devAmount : 0;
  return (
    <PKart testID="sk-launch-detay" baslik={B.ticker(kart.ticker)} bilgi="launch.status" rozet={<PDurumRozeti durum={kart.status} />}>
      <View style={stiller.satir8}>
        <PTokenGlifi ticker={kart.ticker} glyph={kart.glyph} buyuk />
        <View style={stiller.esnek}>
          <PYazi rol="kartBasligi" renk={t.renk.metin}>
            {kart.name}
          </PYazi>
          <PYazi rol="etiket" renk={t.renk.soluk} rakam>
            {`${kart.mine ? piyasaT('sk.m3.piyasa.detay.senin', 'BY YOU') : piyasaT('sk.m3.piyasa.detay.anonim', 'BY A PLAYER')} · ${onceMetni(kart.launchedAt, simdi)}`}
          </PYazi>
          <PYazi rol="etiket" renk={t.renk.soluk}>
            {piyasaT('sk.m3.piyasa.detay.sanal', 'VIRTUAL TOKEN · NOTHING MINTED')}
          </PYazi>
        </View>
      </View>
      <View style={stiller.satirUst}>
        <Sutun anahtar="sk.m3.piyasa.detay.fiyat" varsayilan="PRICE" deger={B.dolarFiyat(d?.curve.priceUsd ?? kart.priceUsd, seciliParaDili())} bilgi="launch.curve" />
        <Sutun anahtar="sk.m3.piyasa.mcap" varsayilan="MCAP" deger={dolarMetni(kart.marketCapUsd, seciliParaDili())} />
        <Sutun testID="sk-launch-detay-holders" anahtar="sk.m3.piyasa.holders" varsayilan="HOLDERS" deger={String(kart.holders)} />
      </View>

      {d ? (
        <>
          <View style={stiller.satir6}>
            <PYazi rol="satirMetni" renk={t.renk.soluk} rakam>
              {d.curve.graduated
                ? piyasaT('sk.m3.piyasa.mezun.oldu', 'GRADUATED · TRADING ON THE POOL')
                : `${dolarMetni(d.curve.raisedUsd, seciliParaDili())} ${piyasaT('sk.m3.piyasa.mezun.toplandi', 'RAISED OF')} ${dolarMetni(d.curve.graduationUsd, seciliParaDili())}`}
            </PYazi>
            <SkBilgiDugmesi kimlik="launch.graduation" />
          </View>
          <PMezuniyetCubugu oran={d.curve.graduation} durum={kart.status} />
        </>
      ) : null}

      <MumGrafigi testID="sk-launch-mum" mumlar={d?.candles ?? []} yukseklik={150} />

      {d ? (
        <>
          <PEtiket metin="BONDING CURVE" dilAnahtari="sk.m3.piyasa.egri" bilgi="launch.curve" />
          <BaglanmaEgrisi egri={d.curve} serit={d.tape} durum={kart.status} yukseklik={72} />
          <View style={stiller.satir6}>
            <PYazi rol="satirMetni" renk={d.curve.feeBpsNow > 100 ? t.renk.kor : t.renk.metin} rakam>
              {`${piyasaT('sk.m3.piyasa.ucret.simdi', 'FEE NOW')} ${B.bps(d.curve.feeBpsNow, seciliParaDili())}`}
            </PYazi>
            <SkBilgiDugmesi kimlik="launch.sniper" />
            <PYazi rol="etiket" renk={t.renk.soluk} style={stiller.esnekKucul}>
              {piyasaT('sk.m3.piyasa.ucret.yarisi', 'HALF TO THE CREATOR')}
            </PYazi>
            <SkBilgiDugmesi kimlik="launch.fees" />
          </View>
        </>
      ) : null}

      {/* ALIM — tek birincil */}
      <PEtiket metin="BUY" dilAnahtari="sk.m3.piyasa.al" bilgi="launch.curve" />
      <View style={stiller.satir6}>
        {ALIM_TUTARLARI.map(a => (
          <PSecimCipi key={a} testID={`sk-launch-alim-${a}`} metin={dolarMetni(a, seciliParaDili())} secili={h.alimTutari === a} sec={() => h.ayarla({ alimTutari: a })} />
        ))}
      </View>
      <PHata metin={h.hata ? hataMetni(h.hata) : null} />
      <PBirincilTus
        testID="sk-launch-al"
        metin={`${piyasaT('sk.m3.piyasa.al.tus', 'BUY')} ${B.ticker(kart.ticker)} · ${dolarMetni(h.alimTutari, seciliParaDili())}`}
        acik={kart.status !== 'expired'}
        sebep={hataMetni('lansmanBitti')}
        yukleniyor={h.yukleniyor}
        bas={() => {
          h.al().then(ok => ok && his('success')); // iOS SKLaunchDetayi: haptic(.successPop)
        }}
      />

      {/* ÇANTA */}
      {d && c && oyuncuCantasi > 0 ? (
        <>
          <PAyrac />
          <PEtiket metin="YOUR BAG" dilAnahtari="sk.m3.piyasa.canta" bilgi="launch.bags" />
          <PSatir etiket={piyasaT('sk.m3.piyasa.canta.adet', 'TOKENS')} deger={B.adet(oyuncuCantasi, seciliParaDili())} />
          <PSatir etiket={piyasaT('sk.m3.piyasa.canta.maliyet', 'COST')} deger={dolarMetni(c.costUsd, seciliParaDili())} />
          <PSatir
            testID="sk-launch-canta-simdi"
            etiket={piyasaT('sk.m3.piyasa.canta.simdiSatilsa', 'IF SOLD NOW')}
            deger={`${dolarMetni(c.valueIfSoldNowUsd, seciliParaDili())} (${isaretliDolar(c.pnlUsd, seciliParaDili())})`}
            renk={pnlRengi(t.renk, c.pnlUsd)}
          />
          <View style={stiller.satir6}>
            {[0.25, 0.5, 1].map(o => (
              <PIkincilTus
                key={o}
                testID={`sk-launch-sat-${o * 100}`}
                style={stiller.esnek}
                metin={`${piyasaT('sk.m3.piyasa.canta.sat', 'SELL')} ${oranMetni(o * 100, seciliParaDili(), 0)}`}
                renk={t.renk.zarar}
                yukleniyor={h.yukleniyor}
                bas={() => {
                  h.sat(o);
                }}
              />
            ))}
          </View>
        </>
      ) : null}

      {/* KURUCU */}
      {d && d.creatorIsYou ? (
        <>
          <PAyrac />
          <PEtiket metin="YOUR LAUNCH" dilAnahtari="sk.m3.piyasa.lansman" bilgi="launch.fees" />
          {d.creatorFees ? (
            <View style={stiller.satir6}>
              <View style={stiller.esnek}>
                <PSatir
                  etiket={piyasaT('sk.m3.piyasa.lansman.ucret', 'CREATOR FEES')}
                  deger={dolarMetni(d.creatorFees.unpaidUsd, seciliParaDili())}
                  renk={t.renk.vurgu}
                />
              </View>
              <PIkincilTus
                testID="sk-launch-ucret"
                style={stiller.talep}
                metin={
                  d.creatorFees.claimedToday
                    ? piyasaT('sk.m3.piyasa.lansman.talepEdildi', 'CLAIMED TODAY')
                    : piyasaT('sk.m3.piyasa.lansman.talep', 'CLAIM')
                }
                acik={!d.creatorFees.claimedToday && d.creatorFees.unpaidUsd >= 0.01}
                sebep={hataMetni(d.creatorFees.claimedToday ? 'bugunTalepEdildi' : 'talepYok')}
                yukleniyor={h.yukleniyor}
                bas={() => {
                  h.ucretTalepEt().then(n => n !== null && n > 0 && his('success')); // iOS: haptic(.successPop)
                }}
              />
            </View>
          ) : null}
          {c && c.devAmount > 0 ? (
            <>
              <PSatir etiket={piyasaT('sk.m3.piyasa.lansman.canta', 'LAUNCH BAG')} deger={B.adet(c.devAmount, seciliParaDili())} />
              <PIkincilTus
                testID="sk-launch-rug"
                metin={
                  h.rugOnayi
                    ? piyasaT('sk.m3.piyasa.lansman.rugOnay', 'CONFIRM · SELL THE WHOLE LAUNCH BAG')
                    : piyasaT('sk.m3.piyasa.lansman.rug', 'SELL THE LAUNCH BAG')
                }
                renk={t.renk.zarar}
                yukleniyor={h.yukleniyor}
                bas={() => {
                  if (h.rugOnayi) h.sat(1, true);
                  else h.ayarla({ rugOnayi: true });
                }}
              />
              <View style={stiller.satir6}>
                <PYazi rol="etiket" renk={t.renk.soluk} style={stiller.esnekKucul}>
                  {h.rugOnayi
                    ? piyasaT('sk.m3.piyasa.lansman.rugUyari', 'A DROP OF A FIFTH OR MORE IS LOGGED AS RUG')
                    : piyasaT('sk.m3.piyasa.lansman.rugKural', "THE SALE SHOWS ON THE TAPE AS THE CREATOR'S")}
                </PYazi>
                <SkBilgiDugmesi kimlik="launch.rug" />
              </View>
            </>
          ) : (
            <PDurum metin={piyasaT('sk.m3.piyasa.lansman.cantaYok', 'LAUNCH BAG SOLD OR NO DEV BUY')} />
          )}
          {d.vestPct > 0 ? (
            <View style={stiller.satir6}>
              <PYazi rol="etiket" renk={t.renk.soluk} rakam style={stiller.esnekKucul}>
                {`${oranMetni(d.vestPct, seciliParaDili())} ${piyasaT('sk.m3.piyasa.lansman.kilitli', 'OF THE SUPPLY VESTS FOR YOU · NOT SELLABLE YET')}`}
              </PYazi>
              <SkBilgiDugmesi kimlik="launch.vesting" />
            </View>
          ) : null}
        </>
      ) : null}

      {/* İŞLEMLER — adsız, gerçek */}
      {d ? (
        <>
          <PAyrac />
          <PEtiket metin="TRADES · NO NAMES" dilAnahtari="sk.m3.piyasa.islemler" bilgi="manip.records" />
          {d.tape.length === 0 ? <PDurum metin={piyasaT('sk.m3.piyasa.serit.bos', 'EMPTY · NO TRADES YET')} /> : null}
          {d.tape
            .slice(-10)
            .reverse()
            .map(i => (
              <View key={i.seq} style={stiller.satir6}>
                <PYazi rol="etiket" renk={t.renk.soluk} rakam style={stiller.once}>
                  {B.once(B.gecenSn(i.at, simdi))}
                </PYazi>
                <IslemTuruRozeti i={i} />
                <View style={stiller.bosluk} />
                <PYazi rol="satirMetni" renk={i.side === 'buy' ? t.renk.veri : t.renk.zarar} rakam>
                  {`${i.side === 'buy' ? piyasaT('sk.m3.piyasa.emir.al', 'BUY') : piyasaT('sk.m3.piyasa.emir.sat', 'SELL')} ${dolarMetni(i.quoteUsd, seciliParaDili())}`}
                </PYazi>
              </View>
            ))}
        </>
      ) : null}
    </PKart>
  );
};

// ── Form ─────────────────────────────────────────────────────────────────

export const LaunchFormu: React.FC<{ depo: LaunchDeposu }> = ({ depo }) => {
  const t = useTema();
  const h = useStore(depo);
  return (
    <PKart
      testID="sk-launch-form"
      baslik="NEW VIRTUAL TOKEN"
      dilAnahtari="sk.m3.piyasa.form"
      bilgi="launch.page"
      rozet={<PRozet metin={piyasaT('sk.m3.piyasa.form.sanal', 'VIRTUAL TOKENS')} renk={t.renk.veri} />}
    >
      <PEtiket metin="NAME" dilAnahtari="sk.m3.piyasa.form.ad" />
      <View style={stiller.satir6}>
        <PGirdi
          testID="sk-launch-form-ad"
          yerTutucu={piyasaT('sk.m3.piyasa.form.adIpucu', '2–24 LETTERS, DIGITS OR SPACES')}
          metin={h.ad}
          degistir={s => h.ayarla({ ad: s })}
          enFazla={24}
        />
      </View>
      <PEtiket metin="TICKER" dilAnahtari="sk.m3.piyasa.form.ticker" />
      <View style={stiller.satir6}>
        <PGirdi
          testID="sk-launch-form-ticker"
          yerTutucu={piyasaT('sk.m3.piyasa.form.tickerIpucu', '2–8 LETTERS OR DIGITS')}
          metin={h.ticker}
          degistir={s => h.ayarla({ ticker: tickerSuz(s) })}
          buyukHarf
          enFazla={8}
        />
      </View>
      <PEtiket metin="DEV BUY" dilAnahtari="sk.m3.piyasa.form.devBuy" bilgi="launch.rug" />
      <View style={stiller.satir6}>
        {DEV_BUYLAR.map(v => (
          <PSecimCipi
            key={v}
            testID={`sk-launch-form-dev-${v}`}
            metin={v === 0 ? piyasaT('sk.m3.piyasa.form.yok', 'NONE') : dolarMetni(v, seciliParaDili())}
            secili={h.devBuy === v}
            sec={() => h.ayarla({ devBuy: v })}
          />
        ))}
      </View>
      <View style={stiller.satir6}>
        <View style={stiller.esnek}>
          <PEtiket metin="ANTI-SNIPER FEE" dilAnahtari="sk.m3.piyasa.form.antiSniper" bilgi="launch.sniper" />
        </View>
        <PSecimCipi
          testID="sk-launch-form-antisniper"
          style={stiller.anahtar}
          metin={h.antiSniper ? piyasaT('sk.m3.piyasa.acik', 'ON') : piyasaT('sk.m3.piyasa.kapali', 'OFF')}
          secili={h.antiSniper}
          sec={() => h.ayarla({ antiSniper: !h.antiSniper })}
        />
      </View>
      <PEtiket metin="VESTING FOR YOU" dilAnahtari="sk.m3.piyasa.form.vesting" bilgi="launch.vesting" />
      <View style={stiller.satir6}>
        {VEST_PCTLER.map(v => (
          <PSecimCipi key={v} testID={`sk-launch-form-vest-${v}`} metin={oranMetni(v, seciliParaDili())} secili={h.vestPct === v} sec={() => h.ayarla({ vestPct: v })} />
        ))}
      </View>
      <View style={stiller.satir6}>
        <PYazi rol="satirMetni" renk={t.renk.soluk} style={stiller.esnekKucul}>
          {piyasaT('sk.m3.piyasa.form.bedel', 'COSTS GOLD + THE DEV BUY')}
        </PYazi>
        <SkBilgiDugmesi kimlik="launch.curve" />
      </View>
      <PHata metin={h.hata ? hataMetni(h.hata) : null} />
      <PBirincilTus
        testID="sk-launch-form-baslat"
        metin={`${piyasaT('sk.m3.piyasa.form.baslat', 'LAUNCH')}${h.ticker ? ` ${B.ticker(h.ticker)}` : ''}`}
        acik={formGecerli(h)}
        sebep={piyasaT('sk.m3.piyasa.form.eksik', 'Enter a name (2–24) and a ticker (2–8) first.')}
        yukleniyor={h.yukleniyor}
        bas={() => {
          h.lansmanAc().then(ok => ok && his('success')); // iOS SKLaunchFormu: haptic(.successPop)
        }}
      />
    </PKart>
  );
};

// ── Senin tokenlerin ─────────────────────────────────────────────────────

export const BenimkilerKarti: React.FC<{ depo: LaunchDeposu }> = ({ depo }) => {
  const t = useTema();
  const h = useStore(depo);
  const liste = benimkiler(h);
  return (
    <PKart testID="sk-launch-benimkiler" baslik="YOUR TOKENS" dilAnahtari="sk.m3.piyasa.benimkiler" bilgi="launch.bags">
      {liste.length === 0 ? (
        <PDurum metin={piyasaT('sk.m3.piyasa.benimkiler.bos', 'EMPTY · YOUR LAUNCHES SHOW UP HERE')} />
      ) : null}
      {liste.map(k => (
        <Pressable
          key={k.id}
          testID={`sk-launch-benim-${k.id}`}
          accessibilityRole="button"
          onPress={() => {
            his('secim');
            h.sec(k.id);
          }}
          style={stiller.benimSatiri}
        >
          <PYazi rol="satirMetni" renk={t.renk.metin} kalin>
            {B.ticker(k.ticker)}
          </PYazi>
          <PDurumRozeti durum={k.status} />
          <View style={stiller.bosluk} />
          <PYazi rol="satirMetni" renk={t.renk.soluk} rakam>
            {dolarMetni(k.marketCapUsd, seciliParaDili())}
          </PYazi>
        </Pressable>
      ))}
    </PKart>
  );
};

const stiller = StyleSheet.create({
  satir6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satir8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  satirUst: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  esnek: { flex: 1 },
  esnekKucul: { flexShrink: 1 },
  bosluk: { flex: 1 },
  sutun: { flex: 1, gap: 2 },
  akisSatiri: { gap: 6, padding: 8, borderRadius: 4 },
  cerceve1: { borderWidth: 1 },
  cerceve2: { borderWidth: 2 },
  talep: { width: 130 },
  anahtar: { flex: 0, width: 72 },
  once: { width: 40 },
  benimSatiri: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
});
