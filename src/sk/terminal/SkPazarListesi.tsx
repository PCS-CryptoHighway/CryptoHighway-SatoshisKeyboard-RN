/**
 * MARKETS şeridi + grafik başlığı (A-9; iOS `SKPazarListesi` · `SKGrafikBasligi`).
 *
 * Şerit: etiket + ⓘ terminal.markets · sağda besleme rozeti + ⓘ terminal.feed
 * · yatay 4 × piyasa kartı (BTC · ETH · SOL · JUP; h.42 KEY yok, h.31 coin
 * eşyası yok). Kart en az 124: sembol (kart başlığı) · ad (etiket, soluk) ·
 * fiyat (satır, `veri`). Seçili kart: vurgu çerçeve + vurgu %10 zemin.
 * OFFLINE'da kart da başlıkla AYNI yasayı konuşur (iOS C2): son görülen fiyat
 * soluk durur, adın yerine "son görülen · N s"; tik hiç yoksa "—". LAST TRADE
 * (X135: bağlı, sembol sessiz) aynı satırı konuşur, OFFLINE demeden.
 *
 * Başlık: "BTC / USDT · 1 MIN" · ● LIVE · VIRTUAL $ · ⓘ terminal.chart ·
 * büyük değer (yalnız LIVE'da fiyat) · OFFLINE'da "son görülen $X · N s" +
 * kaynak izi FK6JTC1W · LAST TRADE'de son işlemin fiyatı (soluk) + "son görülen · N sn"
 * (iz kodu yok: FK6JTC1W OFFLINE'ın izi) · CONNECTING'de bekleme cümlesi (§9 D8).
 *
 * YAPRAK KURALI: her kart KENDİ fiyatını okur (`useTerminalBesleme`); kök
 * ve şerit fiyat okumaz.
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { his } from '../kabuk/his';
import { useWebSocket } from '../../providers/WebSocketProvider/WebSocketProvider';
import { OLCU, rdl, YERLESIM } from './tema';
import { tT, tTf } from './dil';
import { fiyatIkiHane } from './bicim';
import { seciliParaDili } from '../para/sanalDolar';
import { TERMINAL_SEMBOLLERI, useBesleme, type BeslemeOkumasi } from './besleme';
import { useTerminal } from './servis';
import { CanliRozeti, IzKodu, Kart, Satir, SanalDolarRozeti, Bosluk, Yazi, YuzeyDegeri, YuzeyDurumu, YuzeyEtiketi, withAlpha } from './bilesen/temel';
import { SkTerminalBilgi } from './bilesen/SkTerminalBilgi';

export const PAZAR_ADLARI: Record<string, string> = { BTC: 'Bitcoin', ETH: 'Ethereum', SOL: 'Solana', JUP: 'Jupiter' };

/** Yaprakların ortak okuması (adres = WS adresi; yoksa OFFLINE). */
export const useTerminalBesleme = (sembol: string): BeslemeOkumasi => {
  const { durum } = useWebSocket();
  return useBesleme(sembol, durum !== 'adres_yok');
};

export const SkPazarListesi: React.FC = () => {
  const sembol = useTerminal(s => s.emir.sembol);
  const emirOlayi = useTerminal(s => s.emirOlayi);
  return (
    <Kart testID="sk-terminal-pazarlar" style={styles.aralik6}>
      <Satir>
        <YuzeyEtiketi metin={tT('sk.terminal.markets', 'MARKETS')} bilgi="terminal.markets" />
        <Bosluk />
        <SeciliRozet sembol={sembol} />
        <SkTerminalBilgi kimlik="terminal.feed" />
      </Satir>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.serit}>
        {TERMINAL_SEMBOLLERI.map(s => (
          <PazarKarti key={s} sembol={s} secili={s === sembol} sec={() => emirOlayi({ tur: 'SEMBOL', sembol: s })} />
        ))}
      </ScrollView>
    </Kart>
  );
};

const SeciliRozet: React.FC<{ sembol: string }> = ({ sembol }) => {
  const { hal } = useTerminalBesleme(sembol);
  return <CanliRozeti hal={hal} />;
};

const PazarKarti: React.FC<{ sembol: string; secili: boolean; sec: () => void }> = ({ sembol, secili, sec }) => {
  const r = rdl();
  const { hal, fiyat, yasMs } = useTerminalBesleme(sembol);
  const sonGorulen = (hal === 'cevrimdisi' || hal === 'sonIslem') && fiyat !== null && yasMs !== null;
  return (
    <Pressable
      testID={`sk-terminal-pazar-${sembol}`}
      accessibilityRole="button"
      accessibilityState={{ selected: secili }}
      accessibilityLabel={`${PAZAR_ADLARI[sembol]} ${sembol}`}
      onPress={() => {
        his('light');
        sec();
      }}
      style={[
        styles.pazar,
        { backgroundColor: secili ? withAlpha(r.vurgu, 0.1) : r.girdi, borderColor: secili ? r.vurgu : r.cizgi },
      ]}
    >
      <View>
        <Yazi rol="kartBasligi" renk={secili ? r.vurgu : r.metin} tekSatir>
          {sembol}
        </Yazi>
        <Yazi rol="etiket" renk={r.soluk} tekSatir sayi>
          {sonGorulen ? tTf('sk.terminal.sonGorulenKisa', Math.floor((yasMs ?? 0) / 1000)) : PAZAR_ADLARI[sembol]}
        </Yazi>
      </View>
      <Bosluk />
      <Yazi rol="satirMetni" renk={hal === 'canli' ? r.veri : r.soluk} tekSatir sayi>
        {(hal === 'canli' || sonGorulen) && fiyat !== null ? fiyatIkiHane(fiyat, seciliParaDili()) : '—'}
      </Yazi>
    </Pressable>
  );
};

/** "BTC / USDT · 1 MIN" · fiyat · LIVE/OFFLINE (yaprak). */
export const SkGrafikBasligi: React.FC = () => {
  const r = rdl();
  const sembol = useTerminal(s => s.emir.sembol);
  const { hal, fiyat, yasMs } = useTerminalBesleme(sembol);
  const sonIslemFiyati = hal === 'sonIslem' && fiyat !== null;
  return (
    <Kart testID="sk-terminal-grafik-basligi" style={styles.aralik6}>
      <Satir>
        <YuzeyEtiketi metin={tTf('sk.terminal.grafik.baslik', sembol)} />
        <Bosluk />
        <CanliRozeti hal={hal} />
        <SanalDolarRozeti />
        <SkTerminalBilgi kimlik="terminal.chart" />
      </Satir>
      <Satir aralik={8}>
        {/* X135: LAST TRADE'de büyük değer son işlemin fiyatıdır (soluk); yaşı yanındaki satırda. */}
        <YuzeyDegeri
          testID="sk-terminal-fiyat"
          metin={(hal === 'canli' || sonIslemFiyati) && fiyat !== null ? fiyatIkiHane(fiyat, seciliParaDili()) : '—'}
          renk={sonIslemFiyati ? r.soluk : r.veri}
        />
        {hal === 'sonIslem' ? (
          sonIslemFiyati && yasMs !== null ? <YuzeyDurumu metin={tTf('sk.terminal.sonGorulenKisa', Math.floor(yasMs / 1000))} /> : null
        ) : hal === 'cevrimdisi' ? (
          <>
            {fiyat !== null && yasMs !== null ? (
              <YuzeyDurumu metin={tTf('sk.terminal.sonGorulen', fiyatIkiHane(fiyat, seciliParaDili()), Math.floor(yasMs / 1000))} />
            ) : null}
            <IzKodu kod="FK6JTC1W" />
          </>
        ) : hal === 'baglaniyor' ? (
          <YuzeyDurumu metin={tT('sk.terminal.baglaniyor', 'Connecting to live prices · up to 8 s')} />
        ) : null}
      </Satir>
    </Kart>
  );
};

const styles = StyleSheet.create({
  aralik6: { gap: 6 },
  serit: { gap: 6 },
  pazar: {
    minWidth: YERLESIM.pazarKarti,
    minHeight: OLCU.hedef,
    paddingHorizontal: 8,
    borderRadius: OLCU.kartKosesi,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
