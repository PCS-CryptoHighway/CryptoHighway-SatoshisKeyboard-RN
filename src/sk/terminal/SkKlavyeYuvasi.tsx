/**
 * EQUIPPED KEYBOARD (A-9; iOS `SKKlavyeYuvasi`).
 *
 * "EQUIPPED KEYBOARD" · ⓘ terminal.heat · klavye sanatı (geçit:
 * `klavyeSanati.tsx`; uyanık = pozisyon açık || kademe ≠ standard, ısı =
 * pnl % / 5) · klavye adı · "1.0x" ⓘ terminal.leverage · "batteries N gold"
 * ⓘ terminal.battery.
 *
 * KLAVYEYİ SUNUCU BİLİR (K3 · h.29): sanatın kademesi sunucunun kaldıracından
 * bantla okunur; Fun bugün Standard 1,0×. Ad YALNIZ sunucunun klavye özetinden
 * (iOS tur 15 42245e8f); özet yoksa "—" — bant adı + "+0" uydurmadır. Batarya sayısı oyuncunun GOLD eşyasından
 * (`useUserItem`); okunamazsa "—" (uydurma yok). Ranked K2 ile kapalı: H2O
 * satırı yazılmaz.
 *
 * Isı: açık SK_1 pozisyonun işareti besleme okuyucusunun kadansında (≤ 1 Hz
 * hâl denetimi + tik) — not §6 "ısı değişimi ≤ 4 Hz".
 */
import React from 'react';
import { StyleSheet } from 'react-native';
import { useUserItem } from '../../hook/inventory/inventory.hook';
import { ITEM_CODES } from '../../constants/items';
import { rdl } from './tema';
import { tT, tTf } from './dil';
import { kademe as kademeOf, kaldiracYazisi } from './bicim';
import { seciliParaDili } from '../para/sanalDolar';
import { useTerminal } from './servis';
import { markPosition } from './kural/perps.rules';
import { dtodanKuralPozisyonu } from './grafik/cizgiler';
import type { Sk1PozisyonDTO } from './sozlesme';
import { useTerminalBesleme } from './SkPazarListesi';
import { KlavyeSanati } from './klavyeSanati';
import { Bosluk, Kart, Satir, Yazi, YuzeyEtiketi } from './bilesen/temel';
import { SkTerminalBilgi } from './bilesen/SkTerminalBilgi';

/** Prototip `setHeat(m.pnlPct / 5)`. */
export const ISI_BOLENI = 5;

export const SkKlavyeYuvasi: React.FC = () => {
  const r = rdl();
  const kaldiracKotasyon = useTerminal(s => s.emir.kaldirac);
  const kotasyonKlavyesi = useTerminal(s => s.emir.kotasyon?.keyboard ?? null);
  const pozisyon = useTerminal(s => s.pozisyonlar.find((p): p is Sk1PozisyonDTO => p.rulesVersion === 'SK_1') ?? null);
  const { data: gold } = useUserItem(ITEM_CODES.GOLD);
  const kaldirac = kaldiracKotasyon ?? pozisyon?.leverage ?? null;
  const kademe = kademeOf(kaldirac) ?? 'standard';
  const adet = (gold as { availableQuantity?: number } | undefined)?.availableQuantity;

  return (
    <Kart testID="sk-terminal-klavye">
      <Satir>
        <YuzeyEtiketi metin={tT('sk.terminal.klavye.baslik', 'EQUIPPED KEYBOARD')} />
        <Bosluk />
        <SkTerminalBilgi kimlik="terminal.heat" />
      </Satir>
      {pozisyon ? <IsiliSanat pozisyon={pozisyon} /> : <KlavyeSanati kademe={kademe} uyanik={kademe !== 'standard'} isi={0} />}
      <Yazi rol="satirMetni" renk={r.metin} tekSatir style={styles.kalin} testID="sk-terminal-klavye-ad">
        {/* KARAR 75 (b) aynı rol: sunucunun klavye özeti (artı dahil). Kotasyon teminat yazılınca gelir; o ana dek "—" (kaldıraç hücresiyle aynı dürüst boşluk). */}
        {(kaldiracKotasyon !== null ? kotasyonKlavyesi?.name : pozisyon?.keyboard?.name) ?? '—'}
      </Yazi>
      <Satir aralik={12}>
        <Satir aralik={4}>
          <Yazi rol="satirMetni" renk={r.vurgu} tekSatir sayi testID="sk-terminal-klavye-kaldirac">
            {kaldirac !== null ? kaldiracYazisi(kaldirac, seciliParaDili()) : '—'}
          </Yazi>
          <SkTerminalBilgi kimlik="terminal.leverage" />
        </Satir>
        <Satir aralik={4}>
          <Yazi rol="satirMetni" renk={r.soluk} tekSatir sayi testID="sk-terminal-klavye-batarya">
            {tTf('sk.terminal.klavye.batarya', typeof adet === 'number' && Number.isFinite(adet) ? String(adet) : '—')}
          </Yazi>
          <SkTerminalBilgi kimlik="terminal.battery" />
        </Satir>
        <Bosluk />
      </Satir>
    </Kart>
  );
};

/** Açık pozisyonun ısısı — yaprak (fiyatı yalnız burası okur). */
const IsiliSanat: React.FC<{ pozisyon: Sk1PozisyonDTO }> = ({ pozisyon }) => {
  const { hal, fiyat } = useTerminalBesleme(pozisyon.marketId);
  const kural = dtodanKuralPozisyonu(pozisyon);
  const isi =
    hal === 'canli' && fiyat !== null && kural
      ? Math.max(-1, Math.min(1, markPosition(kural, fiyat, Date.now()).pnlPct / ISI_BOLENI))
      : 0;
  return <KlavyeSanati kademe={kademeOf(pozisyon.leverage) ?? 'standard'} uyanik isi={isi} />;
};

const styles = StyleSheet.create({
  kalin: { fontWeight: '700' },
});
