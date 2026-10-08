/**
 * SIGNED TRADE RECORD (A-9; iOS `SKIslemGecmisi` · `SKIslemSatirKarti`).
 *
 * "SIGNED TRADE RECORD" · ⓘ terminal.history · "This month you paid $X in
 * costs." ⓘ terminal.costs (sunucunun `monthCostsUsd`u, UTC ay; istemci
 * toplamaz) · sütun başlığı · 12 satır kart (iki satır, beş sütun) · boş:
 * "Closed trades appear here, each signed with its price and timestamp."
 *
 * VERIFY (§3.6 · §9 D3): imza kısa kodu (10 kr.) + "Verify" — YEREL Ed25519
 * (`kural/kanon.ts`, saf TS); sonuç "Valid ✓" / "Invalid ✗". İmzasız kayıt
 * (K4) "unsigned" der, Verify çizilmez. Sunucu yoksa satır yok, tek satır neden.
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { his } from '../kabuk/his';
import { rdl } from './tema';
import { tT, tTf } from './dil';
import { fiyat, kaldiracYazisi, yuzde } from './bicim';
import { isaretli, metin as dolarMetni, seciliParaDili } from '../para/sanalDolar';
import { HATA_METNI } from './hata';
import { kisaKod } from './kural/kanon';
import { useTerminal } from './servis';
import type { KapaliIslemDTO } from './sozlesme';
import { sebepMetni } from './SkPozisyonPaneli';
import { Bosluk, Kart, ModRozeti, Satir, Yazi, YuzeyDurumu, YuzeyEtiketi, withAlpha } from './bilesen/temel';
import { SkTerminalBilgi } from './bilesen/SkTerminalBilgi';

export const KAYIT_SATIRI = 12;

export const SkIslemGecmisi: React.FC = () => {
  const r = rdl();
  const acik = useTerminal(s => s.acik);
  const neden = useTerminal(s => s.neden);
  const islemler = useTerminal(s => s.islemler);
  const ay = useTerminal(s => s.ayMaliyetiUsd);
  return (
    <Kart testID="sk-terminal-kayit">
      <Satir>
        <YuzeyEtiketi metin={tT('sk.terminal.kayit.baslik', 'SIGNED TRADE RECORD')} />
        <Bosluk />
        <SkTerminalBilgi kimlik="terminal.history" />
      </Satir>
      {ay !== null ? (
        <Satir>
          <YuzeyDurumu testID="sk-terminal-ay-maliyeti" metin={tTf('sk.terminal.kayit.ayMaliyeti', dolarMetni(ay, seciliParaDili()))} renk={r.metin} />
          <SkTerminalBilgi kimlik="terminal.costs" />
        </Satir>
      ) : null}
      {acik === true ? (
        islemler.length === 0 ? (
          <YuzeyDurumu metin={tT('sk.terminal.kayit.bos', 'Closed trades appear here, each signed with its price and timestamp.')} />
        ) : (
          <>
            <YuzeyEtiketi metin={tT('sk.terminal.kayit.sutunlar', 'TRADE · ENTRY → EXIT · COSTS · PNL · SIGNATURE')} />
            <View>
              {islemler.slice(0, KAYIT_SATIRI).map(t => (
                <View key={t.id} style={[styles.ayrac, { borderBottomColor: r.cizgi }]}>
                  <IslemSatiri kayit={t} />
                </View>
              ))}
            </View>
          </>
        )
      ) : neden ? (
        <YuzeyDurumu metin={tT(HATA_METNI[neden.tur])} />
      ) : (
        <YuzeyDurumu metin={tT('sk.terminal.kayit.bekliyor', 'Loading the record…')} />
      )}
    </Kart>
  );
};

const IslemSatiri: React.FC<{ kayit: KapaliIslemDTO }> = ({ kayit }) => {
  const r = rdl();
  const long = kayit.side === 'long';
  const zarar = kayit.pnlNetUsd < 0;
  const kod = kisaKod(kayit);
  return (
    <View style={styles.satir} testID={`sk-terminal-kayit-${kayit.id}`}>
      <Satir>
        <Yazi rol="satirMetni" renk={long ? r.veri : r.zarar} tekSatir style={styles.kalin}>
          {tT(long ? 'sk.terminal.long' : 'sk.terminal.short')}
        </Yazi>
        <Yazi rol="satirMetni" renk={r.metin} tekSatir sayi style={styles.kalin}>
          {`${kayit.marketId} ${kaldiracYazisi(kayit.leverage, seciliParaDili())}`}
        </Yazi>
        <ModRozeti mod={kayit.mode} />
        <Bosluk />
        <Yazi rol="satirMetni" renk={zarar ? r.zarar : r.veri} tekSatir sayi>
          {`${isaretli(kayit.pnlNetUsd, seciliParaDili())} ${yuzde(kayit.pnlPct, seciliParaDili())}`}
        </Yazi>
      </Satir>
      <Yazi rol="satirMetni" renk={kayit.reason === 'liquidation' ? r.zarar : r.soluk} tekSatir sayi>
        {`${fiyat(kayit.entryPrice, seciliParaDili())} → ${fiyat(kayit.exitPrice, seciliParaDili())} · ${tTf('sk.terminal.kayit.maliyet', dolarMetni(kayit.costs.total, seciliParaDili()))} · ${sebepMetni(kayit.reason)}`}
      </Yazi>
      <Satir>
        <Bosluk />
        {kod ? (
          <>
            <Yazi rol="satirMetni" renk={r.soluk} tekSatir sayi>
              {kod}
            </Yazi>
            <DogrulaDugmesi kayit={kayit} />
          </>
        ) : (
          <YuzeyDurumu metin={tT('sk.terminal.kayit.imzasiz', 'unsigned')} />
        )}
      </Satir>
    </View>
  );
};

const DogrulaDugmesi: React.FC<{ kayit: KapaliIslemDTO }> = ({ kayit }) => {
  const r = rdl();
  const sonuc = useTerminal(s => s.dogrulamalar[kayit.id]);
  const dogrula = useTerminal(s => s.dogrula);
  const [metin, renk] =
    sonuc === 'gecerli'
      ? [`${tT('sk.terminal.kayit.gecerli', 'Valid')} ✓`, r.veri]
      : sonuc === 'gecersiz'
        ? [`${tT('sk.terminal.kayit.gecersiz', 'Invalid')} ✗`, r.zarar]
        : [tT('sk.terminal.kayit.dogrula', 'Verify'), r.vurgu];
  return (
    <Pressable
      testID={`sk-terminal-dogrula-${kayit.id}`}
      accessibilityRole="button"
      accessibilityLabel={tT('sk.terminal.kayit.dogrula.a11y', "Verify this trade's signature")}
      onPress={() => {
        his('light');
        dogrula(kayit);
      }}
      style={styles.dogrula}
    >
      <View style={[styles.dogrulaCerceve, { borderColor: withAlpha(renk, 0.6) }]}>
        <Yazi rol="rozet" renk={renk} tekSatir>
          {metin}
        </Yazi>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  ayrac: { borderBottomWidth: StyleSheet.hairlineWidth },
  satir: { paddingVertical: 6, gap: 4 },
  kalin: { fontWeight: '700' },
  dogrula: { minHeight: 44, justifyContent: 'center' },
  dogrulaCerceve: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 8, height: 26, justifyContent: 'center' },
});
