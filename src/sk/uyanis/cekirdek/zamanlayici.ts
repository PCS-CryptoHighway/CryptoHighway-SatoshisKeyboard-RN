/**
 * VURUŞ ZAMANLAYICISI (A-8) — iOS `SKUyanisZamanlayici.swift` birebir:
 * TEK uyku, TEKDÜZE saat, duraklat/sürdür.
 *
 * iOS'ta ölçülen kusur (2026-09-26): 50 ms adımlarla düşürülen süre her adımda
 * kendi gecikmesini ekliyordu (%7–9 uzama). Burada her iş bir BİTİŞ ANI taşır;
 * tek `setTimeout` en erken bitişe kurulur; vadesi gelenler sırayla koşar.
 * `duraklat()` anı kaydeder ve uykuyu iptal eder; `surdur()` açık kalınan süreyi
 * HER bitişe ekler. `dusur()` hepsini atar (vuruş değişti / uyanış bitti).
 *
 * Saat dışarıdan verilir (`performance.now` üründe; testte sahte saat):
 * duraklat/sürdür ve "±1 kare" ölçülür, iddia edilmez.
 */

export type Saat = {
  simdi: () => number;
  kur: (fn: () => void, ms: number) => unknown;
  sil: (t: unknown) => void;
};

export const sistemSaati: Saat = {
  simdi: () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()),
  kur: (fn, ms) => setTimeout(fn, ms),
  sil: t => clearTimeout(t as ReturnType<typeof setTimeout>),
};

type Is = { bitis: number; calis: () => void };

export class Zamanlayici {
  private bekleyenler: Is[] = [];
  private gorev: unknown = null;
  private duraklamaAni: number | null = null;

  constructor(private readonly saat: Saat = sistemSaati) {}

  get duraklatildi(): boolean {
    return this.duraklamaAni !== null;
  }
  get bekleyenSayisi(): number {
    return this.bekleyenler.length;
  }

  /** `ms` sonra `calis`. Duraklatılmışken de yazılır; sürdürülünce ötelenir. */
  sonra(ms: number, calis: () => void): void {
    this.bekleyenler.push({ bitis: this.saat.simdi() + Math.max(0, ms), calis });
    if (this.duraklamaAni === null) this.kurUyku();
  }

  duraklat(): void {
    if (this.duraklamaAni !== null) return;
    this.duraklamaAni = this.saat.simdi();
    this.uykuyuSil();
  }

  /** Açık kalınan süreyi her bitişe ekler; eklenen süreyi (ms) döner. */
  surdur(): number {
    if (this.duraklamaAni === null) return 0;
    const gecen = this.saat.simdi() - this.duraklamaAni;
    for (const b of this.bekleyenler) b.bitis += gecen;
    this.duraklamaAni = null;
    this.kurUyku();
    return gecen;
  }

  dusur(): void {
    this.bekleyenler = [];
    this.uykuyuSil();
  }

  private uykuyuSil() {
    if (this.gorev !== null) this.saat.sil(this.gorev);
    this.gorev = null;
  }

  private kurUyku() {
    this.uykuyuSil();
    if (this.bekleyenler.length === 0) return;
    const ilk = Math.min(...this.bekleyenler.map(b => b.bitis));
    this.gorev = this.saat.kur(() => {
      this.gorev = null;
      if (this.duraklamaAni !== null) return;
      this.vadesiGelenleriKostur();
    }, Math.max(0, ilk - this.saat.simdi()));
  }

  private vadesiGelenleriKostur() {
    const simdi = this.saat.simdi();
    // Teker teker, bitiş sırasıyla: bir iş `dusur()` çağırırsa liste boşalır
    // ve döngü biter — bayat iş yeni vuruşa taşınmaz.
    for (;;) {
      let ix = -1;
      for (let i = 0; i < this.bekleyenler.length; i++) {
        if (ix < 0 || this.bekleyenler[i].bitis < this.bekleyenler[ix].bitis) ix = i;
      }
      if (ix < 0 || this.bekleyenler[ix].bitis > simdi) break;
      const [b] = this.bekleyenler.splice(ix, 1);
      b.calis();
    }
    if (this.duraklamaAni === null) this.kurUyku();
  }
}
