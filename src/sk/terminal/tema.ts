/**
 * Terminalin tema GEÇİDİ (A-9) — terminal dosyalarının hiçbiri temayı başka
 * yerden okumaz.
 *
 * Kaynak A-7'nin kalıcı token evi (`src/sk/tema`, iOS `SKTema` · `RDLYazi` ·
 * `RDLOlcu` birebir); sk-birlesim3'te YALNIZ aşağıdaki tek `import` satırı
 * değişti (`AKTIF_TEMA` = A-7 `VARSAYILAN_TEMA`, aynı değer `'default'`).
 *
 * Kabukta olmayan iki iOS değeri burada TÜRETİLİR (yeni değer yazılmaz):
 *   · `tusGolgesi` — iOS `Color.rdlTusGolgesi`: koyu temada kart × 0,55,
 *     açık temalarda #C9C9CC (M0 `--keyshadow`).
 *   · `buyukDeger` — iOS `RDLYaziRolu.buyukDeger`: gövde 700 · 18 px ·
 *     aralık 0 (rol tablosu §0.3 "büyük değer"). Yeni rol değil, iOS'ta var.
 */
import { VARSAYILAN_TEMA as AKTIF_TEMA, HAREKET, OLCU, PALETLER, rdl as kabukRdl, yaziRolu as kabukYaziRolu, type SkYaziRolu } from '../tema';

export { HAREKET, OLCU };

const golge = (): string => {
  if (AKTIF_TEMA !== 'default') return '#C9C9CC';
  const k = PALETLER[AKTIF_TEMA].kart;
  const kanal = (i: number) => Math.round(parseInt(k.slice(i, i + 2), 16) * 0.55);
  return `rgb(${kanal(0)},${kanal(2)},${kanal(4)})`;
};

/** iOS `Color.rdl*` rolleri + terminalin türettiği iki değer. */
export const rdl = () => ({
  ...kabukRdl(),
  tusGolgesi: golge(),
});

export type Rdl = ReturnType<typeof rdl>;

export type TerminalYaziRolu = SkYaziRolu | 'buyukDeger';

export const yaziRolu = (rol: TerminalYaziRolu) => {
  if (rol !== 'buyukDeger') return kabukYaziRolu(rol);
  const taban = kabukYaziRolu('satirMetni');
  return { ...taban, fontSize: 18, fontWeight: '700' as const, letterSpacing: 0 };
};

/** Terminal yerleşimi (yerleşim B, jup.ag yoğunluğu — M1-D notu §2 / §5). */
export const YERLESIM = {
  /** `RDLOlcu.yogunKartIcBosluk` (taslak p-3 → 10). */
  kartIc: 10,
  /** Bölüm arası (gap-3 → 8). */
  bolum: 8,
  /** Grafik yüksekliği (taslağın 282'si taslak kusuru; 240). */
  grafik: 240,
  /** Kökün yan boşluğu (iOS `.padding(.horizontal, 16)`). */
  yan: 16,
  /** Piyasa kartı asgari genişliği (`min-w-[124px]`). */
  pazarKarti: 124,
} as const;
