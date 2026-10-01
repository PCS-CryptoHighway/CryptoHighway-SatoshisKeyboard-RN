/**
 * SK Item Terminal — COINS · OFFERS + "Official store ›" (A-12 · iOS M1-E E2-3).
 *
 * Plan §0.4 h.31 (coin = sıradan eşya) · h.50 (sistem vitrini ayrı
 * "CARAVAN · OFFICIAL") · M1E notu §2.3:
 *   · OFFERS = bugünkü Item modülü (oyuncu ilanları, eşleşme motoru) — RN
 *     `MerchantContent`, olduğu gibi.
 *   · COINS = coin eşyaları. Sunucuda coin eşyası henüz YOK (iOS E-S ölçümü):
 *     dürüst boş kart + OFFLINE rozeti; sahte satır yok.
 *   · "Official store ›" = sistemin vitrini (RN `CaravanContent`), başında
 *     CARAVAN · OFFICIAL rozeti; Classic'te gömülü Store sekmesi SK'de pilde
 *     YOK (iOS: "embedded Store is not drawn in SK").
 * Pil, ray pilinin geometrisi (rozet rolü, köşe 4, seçili vurgu dolgu).
 * Classic `TerminalScreen` (dört modüllü filtre) DOKUNULMADAN durur.
 */
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SkYazi } from '../../kabuk/SkYazi';
import { his } from '../../kabuk/his';
import { SkBilgiDugmesi } from '../../bilgi/SkBilgiDugmesi';
import { ekT } from '../dil';
import { OLCU, renkCozucu, useSkTemaAdi } from '../tema';
import { SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../SkYuzey';

export type SkTerminalSekmesi = 'coins' | 'offers' | 'resmi';

const PIL: { deger: 'coins' | 'offers'; anahtar: string; varsayilan: string }[] = [
  { deger: 'coins', anahtar: 'sk.terminal.pil.coins', varsayilan: 'COINS' },
  { deger: 'offers', anahtar: 'sk.terminal.pil.offers', varsayilan: 'OFFERS' },
];

export const SkTerminalPili: React.FC<{ secim: SkTerminalSekmesi; sec: (s: 'coins' | 'offers') => void }> = ({
  secim,
  sec,
}) => {
  const r = renkCozucu(useSkTemaAdi());
  return (
    <View style={[styles.pil, { borderColor: r('cizgi', '') }]}>
      {PIL.map(p => {
        const secili = p.deger === secim;
        return (
          <Pressable
            key={p.deger}
            testID={`sk-terminal-pil-${p.deger}`}
            accessibilityRole="button"
            accessibilityState={{ selected: secili }}
            onPress={() => {
              his('light');
              sec(p.deger);
            }}
            style={styles.pilHedef}
          >
            <View style={[styles.pilSecenek, secili && { backgroundColor: r('vurgu', '') }]}>
              <SkYazi rol="rozet" renk={secili ? r('vurguUstu', '') : r('soluk', '')} tekSatir>
                {ekT(p.anahtar, p.varsayilan)}
              </SkYazi>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};

type Props = {
  /** Başlangıç sekmesi (Classic modül `caravan` ise resmi vitrin). */
  ilk?: SkTerminalSekmesi;
  /** Sekme değişince Classic modül deposuna yansır (aynı içerik bileşenleri onu okur). */
  degisti?: (s: SkTerminalSekmesi) => void;
  teklifler: React.ReactNode;
  resmi: React.ReactNode;
};

export const SkItemTerminal: React.FC<Props> = ({ ilk = 'offers', degisti, teklifler, resmi }) => {
  const r = renkCozucu(useSkTemaAdi());
  const [sekme, setSekme] = useState<SkTerminalSekmesi>(ilk);
  const sec = (s: SkTerminalSekmesi) => {
    setSekme(s);
    degisti?.(s);
  };
  return (
    <View testID="sk-item-terminal" style={[styles.ekran, { backgroundColor: r('zemin', '') }]}>
      <View style={styles.ustSatir}>
        <SkTerminalPili secim={sekme} sec={sec} />
        <View style={styles.esnek} />
        <Pressable
          testID="sk-terminal-resmi"
          accessibilityRole="button"
          accessibilityLabel={ekT('sk.terminal.official.link.a11y', 'Open the official store')}
          onPress={() => {
            his('light');
            sec('resmi');
          }}
          style={styles.baglanti}
        >
          <SkYazi rol="satirMetni" renk={r('vurgu', '')} tekSatir>
            {`${ekT('sk.terminal.official.link', 'Official store')} ›`}
          </SkYazi>
        </Pressable>
      </View>
      {sekme === 'coins' ? (
        <View style={styles.govdeBosluk}>
          <SkYuzeyKarti
            testID="sk-terminal-coins"
            baslik="COINS"
            dilAnahtari="sk.terminal.pil.coins"
            rozet={<SkRozet metin={ekT('sk.rozet.cevrimdisi', 'OFFLINE')} rol="amber" />}
          >
            <SkYuzeyDurumu dilAnahtari="sk.terminal.coins.bos" metin="No coin markets yet." />
          </SkYuzeyKarti>
        </View>
      ) : sekme === 'resmi' ? (
        <View style={styles.esnek}>
          <View style={styles.resmiBaslik}>
            <SkYazi rol="kartBasligi" renk={r('metin', '')} tekSatir>
              {ekT('sk.caravan.official.baslik', 'CARAVAN')}
            </SkYazi>
            <SkBilgiDugmesi kimlik="ch.terminal.caravan" />
            <SkRozet testID="sk-caravan-official" metin="CARAVAN · OFFICIAL" rol="vurgu" />
          </View>
          <View style={styles.icerik}>{resmi}</View>
        </View>
      ) : (
        <View style={styles.icerik}>{teklifler}</View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  ekran: { flex: 1 },
  ustSatir: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8 },
  pil: { flexDirection: 'row', padding: 2, borderWidth: 1, borderRadius: OLCU.dugmeKosesi },
  pilHedef: { minHeight: OLCU.hedef, justifyContent: 'center' },
  pilSecenek: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: OLCU.cipKosesi },
  baglanti: { minHeight: OLCU.hedef, justifyContent: 'center' },
  esnek: { flex: 1 },
  govdeBosluk: { paddingHorizontal: 16, paddingTop: 12 },
  resmiBaslik: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8 },
  icerik: { flex: 1, paddingHorizontal: 16 },
});
