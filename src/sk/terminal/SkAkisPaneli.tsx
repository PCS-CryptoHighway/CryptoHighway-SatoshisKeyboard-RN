/**
 * PERPS · LIVE FLOW (A-9; iOS `SKAkisPaneli`).
 *
 * "PERPS · LIVE FLOW" · IN-GAME rozeti · ⓘ perps.flow · "Liquidated in 10 min
 * · longs $X · shorts $Y" · gerçek büyük pozisyonlar (anonim: LIQ/OPEN ·
 * piyasa · taraf · boyut · ne zaman; `GET /sk/terminal/flow`, eşik sunucunun
 * `AKIS_ESIK_USD`si).
 *
 * HER ŞEY GERÇEK (§0.3 "kurgusal piyasa yapıcı YOK"): kimse yoksa DÜRÜST BOŞ
 * HÂL "Waiting for the first big position…"; toplamlar ancak veri gelince;
 * sunucu yoksa sayı yok, tek satır neden (uydurma $0 yok).
 * Yenileme: açılış + 60 s'de bir, yalnız ekran odaktayken (§6 ağ satırı).
 */
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { rdl } from './tema';
import { tT, tTf } from './dil';
import { once } from './bicim';
import { kisa, seciliParaDili } from '../para/sanalDolar';
import { modulSatiri } from './hata';
import { skT } from '../kabuk/dil';
import { useTerminal } from './servis';
import { useOdak } from './odak';
import type { AkisSatiriDTO } from './sozlesme';
import { Bosluk, Kart, OyunIciRozeti, Satir, Yazi, YuzeyDurumu, YuzeyEtiketi, withAlpha } from './bilesen/temel';
import { SkTerminalBilgi } from './bilesen/SkTerminalBilgi';

export const AKIS_YENILEME_MS = 60_000;
export const AKIS_SATIRI = 14;

/** X114 D2: neden satırı; modül kapalıysa kabuğun onaylı cümlesi (iOS `modulSatiri`). */
const durumSatiri = (tur: Parameters<typeof modulSatiri>[0] | undefined): string => {
  if (tur === undefined) return tT('sk.terminal.akis.bekliyor');
  const s = modulSatiri(tur);
  return s.kabuk ? skT(s.anahtar, 'NOT OPEN ON THIS SERVER') : tT(s.anahtar);
};

export const SkAkisPaneli: React.FC = () => {
  const akis = useTerminal(s => s.akis);
  const akisHatasi = useTerminal(s => s.akisHatasi);
  const neden = useTerminal(s => s.neden);
  const acik = useTerminal(s => s.acik);
  const akisYukle = useTerminal(s => s.akisYukle);
  const odak = useOdak();

  useEffect(() => {
    if (!odak || acik !== true) return;
    akisYukle();
    const t = setInterval(akisYukle, AKIS_YENILEME_MS);
    return () => clearInterval(t);
  }, [odak, acik, akisYukle]);

  return (
    <Kart testID="sk-terminal-akis" style={styles.aralik6}>
      <Satir>
        <YuzeyEtiketi metin={tT('sk.terminal.akis.baslik', 'PERPS · LIVE FLOW')} />
        <Bosluk />
        <OyunIciRozeti />
        <SkTerminalBilgi kimlik="perps.flow" />
      </Satir>
      {akis ? (
        <>
          <YuzeyDurumu metin={tTf('sk.terminal.akis.likidasyon', kisa(akis.liq10m.longs, seciliParaDili()), kisa(akis.liq10m.shorts, seciliParaDili()))} />
          {akis.items.length === 0 ? (
            <YuzeyDurumu testID="sk-terminal-akis-bos" metin={tT('sk.terminal.akis.bos', 'Waiting for the first big position…')} />
          ) : (
            <View style={styles.liste}>
              {akis.items.slice(0, AKIS_SATIRI).map(s => (
                <AkisSatiri key={s.id} satir={s} />
              ))}
            </View>
          )}
        </>
      ) : (
        <YuzeyDurumu testID="sk-terminal-akis-durum" metin={durumSatiri(akisHatasi?.tur ?? neden?.tur)} />
      )}
    </Kart>
  );
};

const AkisSatiri: React.FC<{ satir: AkisSatiriDTO }> = ({ satir }) => {
  const r = rdl();
  const lik = satir.kind === 'liquidation';
  const long = satir.side === 'long';
  return (
    <View style={[styles.satir, lik ? { backgroundColor: withAlpha(r.zarar, 0.1) } : null]}>
      <Yazi rol="rozet" renk={lik ? r.zarar : r.soluk} tekSatir style={styles.tur}>
        {lik ? 'LIQ' : 'OPEN'}
      </Yazi>
      <Yazi rol="satirMetni" renk={r.metin} tekSatir style={[styles.pazar, styles.kalin]}>
        {satir.marketId}
      </Yazi>
      <Yazi rol="satirMetni" renk={long ? r.veri : r.zarar} tekSatir>
        {`${long ? '↑' : '↓'} ${tT(long ? 'sk.terminal.long' : 'sk.terminal.short')}`}
      </Yazi>
      <Bosluk />
      <Yazi rol="satirMetni" renk={r.metin} tekSatir sayi>
        {kisa(satir.sizeUsd, seciliParaDili())}
      </Yazi>
      <Yazi rol="etiket" renk={r.soluk} tekSatir sayi style={styles.zaman}>
        {once(satir.at, tT('sk.zaman.simdi', 'now'))}
      </Yazi>
    </View>
  );
};

const styles = StyleSheet.create({
  aralik6: { gap: 6 },
  liste: { gap: 4 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 6, minHeight: 24, borderRadius: 4 },
  tur: { width: 40 },
  pazar: { width: 36 },
  kalin: { fontWeight: '700' },
  zaman: { width: 36, textAlign: 'right' },
});
