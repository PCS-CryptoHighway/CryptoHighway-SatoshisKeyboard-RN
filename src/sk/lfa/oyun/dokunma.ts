/**
 * Dokunma sınıflaması (X114-D4-1; iOS `MultiTouchTapView`, 4 parmak, ≥ 30 pt hareket = kaydırma).
 *
 * Her parmak kendi başlangıç noktasıyla izlenir; parmak kalkınca yer değiştirmesi
 * `KAYDIRMA_ESIGI`ni aşmışsa Dash, aşmamışsa Normal gönderilir. Saf fonksiyonlar —
 * ekran bileşeni yalnız dokunuş olaylarını buraya taşır.
 */
export const KAYDIRMA_ESIGI = 30;
export const AZAMI_PARMAK = 4;

export type DokunusTuru = 'dokunus' | 'kaydirma';

export const dokunusTuru = (dx: number, dy: number): DokunusTuru =>
  Math.hypot(dx, dy) >= KAYDIRMA_ESIGI ? 'kaydirma' : 'dokunus';

type Nokta = { x: number; y: number };

/** Parmak kimliği → başlangıç noktası. En çok `AZAMI_PARMAK` parmak izlenir. */
export class ParmakIzci {
  private baslangic = new Map<string, Nokta>();

  basla(kimlik: string, x: number, y: number): boolean {
    if (this.baslangic.size >= AZAMI_PARMAK && !this.baslangic.has(kimlik)) return false;
    this.baslangic.set(kimlik, { x, y });
    return true;
  }

  bitir(kimlik: string, x: number, y: number): DokunusTuru | null {
    const b = this.baslangic.get(kimlik);
    if (!b) return null;
    this.baslangic.delete(kimlik);
    return dokunusTuru(x - b.x, y - b.y);
  }

  iptal(kimlik: string): void {
    this.baslangic.delete(kimlik);
  }

  get sayi(): number {
    return this.baslangic.size;
  }
}
