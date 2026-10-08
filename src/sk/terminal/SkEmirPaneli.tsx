/**
 * NEW POSITION paneli (A-9; iOS `SKEmirPaneli` + `SKKotasyonListesi`).
 *
 * "NEW POSITION · FUN|RANKED · BTC" · kaldıraç SALT OKUNUR (sunucunun,
 * kotasyondan) + ⓘ terminal.leverage · SIDE ⓘ + ↑ LONG (veri) · ↓ SHORT
 * (zarar) · MARGIN + USD + %10 · %25 · %50 · MAX (cüzdan bakiyesinden) ·
 * TAKE-PROFIT · STOP-LOSS · TRAILING STOP % (ⓘ terminal.orders) · kotasyon
 * listesi (Size · Entry (est.) · Open fee + UCGHJ635 · Price impact ·
 * Slippage (est.) · Close fee (est.) · Borrow /h · Liquidation · [Ranked:
 * Network fee] · Battery) · tek satır dürüst durum.
 *
 * BASIŞ = AKSİYON · TUŞ = ONAY (§2.6 · §9 D4): kotasyon tuşun hemen
 * üstünde, ek modal yok. Geçişler `makine.ts` (emir makinesi).
 *
 * PARA MATEMATİĞİ SUNUCUDA (§4.6): listedeki sayılar `POST /quote`
 * cevabıdır — teminat/piyasa değişince 400 ms sonra bir istek, sonra 5 s'de
 * bir tazelenir (fiyat tazelik yasasıyla aynı kadans, iOS C6); hata dönerse
 * döngü durur (409 Ranked kapalı her 5 s'de vurmaz). Sunucu yoksa "—".
 */
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useWallet } from '../../hook/profile/profile.hook';
import { useUstBarTazele } from '../kabuk/ustBarOzeti';
import { rdl } from './tema';
import { tT, tTf } from './dil';
import { fiyatIkiHane, kaldiracYazisi } from './bicim';
import { metin as dolarMetni, seciliParaDili } from '../para/sanalDolar';
import { HATA_METNI } from './hata';
import { TAZELIK } from './besleme';
import { kotasyonAnahtari, oranTeminati, tusAcik } from './makine';
import { useTerminal } from './servis';
import type { TerminalModu } from './sozlesme';
import { useTerminalBesleme } from './SkPazarListesi';
import { Bosluk, GirdiAlani, IzKodu, Kart, KotasyonSatiri, Satir, Yazi, YuzdeCipi, YuzeyDurumu, YuzeyEtiketi } from './bilesen/temel';
import { SkAksiyonTusu } from './bilesen/SkAksiyonTusu';
import { SkTerminalBilgi } from './bilesen/SkTerminalBilgi';
import { sanalKurEtiketi } from '../para/kurAdi';
import { oranMetni } from '../sayi/sayi';

/** Yazarken her tuşta istek atılmaz (iOS `kotasyonGecikmesiMs`). */
export const KOTASYON_GECIKMESI_MS = 400;
/** Entry (est.) bayatlamasın: tazelik yasasıyla aynı kadans (iOS C6). */
export const KOTASYON_TAZELEME_MS = TAZELIK.tazeMs;

const uyu = (ms: number) => new Promise(r => setTimeout(r, ms));

/** Kotasyon döngüsü — anahtar (sembol|teminat), servis ya da mod değişince baştan. */
const useKotasyonDongusu = (mod: TerminalModu) => {
  const anahtar = useTerminal(s => kotasyonAnahtari(s.emir));
  const acik = useTerminal(s => s.acik === true);
  const kotasyonIste = useTerminal(s => s.kotasyonIste);
  useEffect(() => {
    let iptal = false;
    (async () => {
      if (!acik) {
        await kotasyonIste(mod); // "atlandı": eski kotasyon düşer, ağ yok
        return;
      }
      await uyu(KOTASYON_GECIKMESI_MS);
      while (!iptal) {
        const sonuc = await kotasyonIste(mod);
        if (sonuc !== 'tamam') return;
        await uyu(KOTASYON_TAZELEME_MS);
      }
    })();
    return () => {
      iptal = true;
    };
  }, [anahtar, acik, mod, kotasyonIste]);
};

export const SkEmirPaneli: React.FC<{ mod: TerminalModu }> = ({ mod }) => {
  const r = rdl();
  const emir = useTerminal(s => s.emir);
  const servisAcik = useTerminal(s => s.acik);
  const neden = useTerminal(s => s.neden);
  const emirOlayi = useTerminal(s => s.emirOlayi);
  const ac = useTerminal(s => s.ac);
  const { data: cuzdan } = useWallet();
  const tazele = useUstBarTazele();
  const { hal } = useTerminalBesleme(emir.sembol);
  useKotasyonDongusu(mod);

  const canli = hal === 'canli';
  const acik = tusAcik(emir, canli, servisAcik === true);
  // P1X (sunucunun `p1xBalance`ı) — USD'ye `oranTeminati` çevirir.
  const p1xBakiye = cuzdan ? (cuzdan as { usdBalance?: unknown }).usdBalance : undefined;

  const bas = async (yon: 'long' | 'short') => {
    const oldu = await ac(yon, mod, canli);
    // C11: teminat + gold değişti — çubuk ve klavye yuvası aynı anda tazelensin.
    if (oldu) tazele();
  };

  const yaz = (alan: 'marjMetni' | 'tpMetni' | 'slMetni' | 'trailMetni') => (metin: string) =>
    emirOlayi({ tur: 'YAZ', alan, metin });

  return (
    <Kart testID="sk-terminal-emir">
      <Satir>
        <YuzeyEtiketi metin={tTf('sk.terminal.yeniPozisyon', mod === 'ranked' ? 'RANKED' : 'FUN', emir.sembol)} />
        <Bosluk />
        <Yazi rol="rozet" renk={r.metin} tekSatir sayi testID="sk-terminal-kaldirac">
          {emir.kaldirac !== null ? kaldiracYazisi(emir.kaldirac, seciliParaDili()) : '—'}
        </Yazi>
        <SkTerminalBilgi kimlik="terminal.leverage" />
      </Satir>

      <View style={styles.grup}>
        <YuzeyEtiketi metin={tT('sk.terminal.taraf', 'SIDE')} bilgi="terminal.side" />
        <Satir aralik={8}>
          <SkAksiyonTusu
            testID="sk-terminal-long"
            etiket={tT('sk.terminal.long', 'LONG')}
            ok="↑"
            renk={r.veri}
            bicim={{ tur: 'tus', golge: 4 }}
            acik={acik}
            basildi={() => bas('long')}
          />
          <SkAksiyonTusu
            testID="sk-terminal-short"
            etiket={tT('sk.terminal.short', 'SHORT')}
            ok="↓"
            renk={r.zarar}
            bicim={{ tur: 'tus', golge: 4 }}
            acik={acik}
            basildi={() => bas('short')}
          />
        </Satir>
      </View>

      <View style={styles.grup}>
        <YuzeyEtiketi metin={tT('sk.terminal.marjin', 'MARGIN')} bilgi="terminal.margin" />
        <GirdiAlani testID="sk-terminal-marj" deger={emir.marjMetni} degisti={yaz('marjMetni')} yerTutucu="0" ek={sanalKurEtiketi()} />
        <Satir>
          {[0.1, 0.25, 0.5, 1].map(oran => (
            <YuzdeCipi
              key={oran}
              testID={`sk-terminal-oran-${oran}`}
              etiket={oran === 1 ? tT('sk.terminal.max', 'MAX') : oranMetni(Math.round(oran * 100), seciliParaDili())}
              sec={() => {
                const teminat = oranTeminati(p1xBakiye, oran, seciliParaDili());
                if (teminat === null) return; // bakiye bilinmiyor: uydurma teminat yok
                yaz('marjMetni')(teminat);
              }}
            />
          ))}
        </Satir>
      </View>

      <View style={styles.grup}>
        <Satir aralik={8}>
          <View style={styles.yarim}>
            <YuzeyEtiketi metin={tT('sk.terminal.tp', 'TAKE-PROFIT')} />
            <GirdiAlani testID="sk-terminal-tp" deger={emir.tpMetni} degisti={yaz('tpMetni')} yerTutucu={tT('sk.terminal.fiyat', 'price')} />
          </View>
          <View style={styles.yarim}>
            <YuzeyEtiketi metin={tT('sk.terminal.sl', 'STOP-LOSS')} />
            <GirdiAlani testID="sk-terminal-sl" deger={emir.slMetni} degisti={yaz('slMetni')} yerTutucu={tT('sk.terminal.fiyat', 'price')} />
          </View>
        </Satir>
        <YuzeyEtiketi metin={tT('sk.terminal.trail', 'TRAILING STOP')} bilgi="terminal.orders" />
        <GirdiAlani testID="sk-terminal-trail" deger={emir.trailMetni} degisti={yaz('trailMetni')} yerTutucu={tT('sk.terminal.mesafe', 'distance')} ek="%" />
      </View>

      <SkKotasyonListesi mod={mod} />

      {emir.hata ? (
        <YuzeyDurumu testID="sk-terminal-emir-durum" metin={tT(HATA_METNI[emir.hata.tur])} renk={r.amber} />
      ) : servisAcik === false && neden ? (
        <YuzeyDurumu testID="sk-terminal-emir-durum" metin={tT(HATA_METNI[neden.tur])} />
      ) : null}
    </Kart>
  );
};

/** Taslağın `<dl>`i — sayılar sunucu kotasyonundan; yoksa "—". */
export const SkKotasyonListesi: React.FC<{ mod: TerminalModu }> = ({ mod }) => {
  const r = rdl();
  const k = useTerminal(s => s.emir.kotasyon);
  const dil = seciliParaDili();
  const d = (v: number | undefined | null) => (v === undefined || v === null ? '—' : dolarMetni(v, dil));
  const f = (v: number | undefined | null) => (v === undefined || v === null ? '—' : fiyatIkiHane(v, seciliParaDili()));
  const b = k?.battery ?? null;
  return (
    <View style={styles.liste} testID="sk-terminal-kotasyon">
      <KotasyonSatiri etiket={tT('sk.terminal.k.size', 'Size')} deger={d(k?.size)} bilgi="terminal.margin" />
      <KotasyonSatiri etiket={tT('sk.terminal.k.entry', 'Entry (est.)')} deger={f(k?.entryPrice)} />
      <KotasyonSatiri etiket={tT('sk.terminal.k.openFee', 'Open fee')} deger={d(k?.openFee)} bilgi="terminal.costs" ek={<IzKodu kod="UCGHJ635" />} />
      <KotasyonSatiri etiket={tT('sk.terminal.k.impact', 'Price impact')} deger={d(k?.impactFee)} />
      <KotasyonSatiri etiket={tT('sk.terminal.k.slippage', 'Slippage (est.)')} deger={d(k?.slippageUsd)} />
      <KotasyonSatiri etiket={tT('sk.terminal.k.closeFee', 'Close fee (est.)')} deger={d(k?.closeFee)} />
      <KotasyonSatiri etiket={tT('sk.terminal.k.borrow', 'Borrow')} deger={k ? `${dolarMetni(k.borrowPerHour, dil)} / h` : '—'} bilgi="terminal.costs" />
      <KotasyonSatiri etiket={tT('sk.terminal.k.liq', 'Liquidation')} deger={f(k?.liqPrice)} bilgi="terminal.liquidation" degerRengi={r.zarar} />
      {mod === 'ranked' ? (
        <KotasyonSatiri etiket={tT('sk.terminal.k.networkFee', 'Network fee')} deger={b ? `${b.networkFeeH2o} H2O` : '—'} bilgi="craft.fee" />
      ) : null}
      <KotasyonSatiri
        etiket={tT('sk.terminal.k.battery', 'Battery')}
        deger={b ? (mod === 'ranked' ? `${b.gold} gold · ${b.h2o} H2O` : `${b.gold} gold`) : '—'}
        bilgi={mod === 'ranked' ? 'craft.battery' : 'terminal.battery'}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  grup: { gap: 6 },
  yarim: { flex: 1, gap: 4 },
  liste: { gap: 4 },
});
