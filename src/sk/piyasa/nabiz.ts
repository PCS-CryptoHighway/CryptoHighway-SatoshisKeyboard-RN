/**
 * ≤ 4 Hz kenetleme (A-25; iOS `SKPiyasaNabzi`, M3-MIMARI-NOTU §6).
 *
 * Art arda gelen okuma istekleri 250 ms'ye kenetlenir: aralık dolmuşsa hemen
 * koşar; dolmamışsa kalan süre sonunda TEK bir okuma koşar, arada gelenler o
 * bekleyen okumaya katılır. Saat ve zamanlayıcı dışarıdan verilebilir (test).
 */
export const EN_KISA_ARALIK_MS = 250;

type Saat = () => number;
type Zamanla = (f: () => void, ms: number) => unknown;
type Iptal = (h: unknown) => void;

export class PiyasaNabzi {
  private son = -Infinity;
  private bekleyen: unknown = null;

  constructor(
    private readonly saat: Saat = Date.now,
    private readonly zamanla: Zamanla = (f, ms) => setTimeout(f, ms),
    private readonly iptal: Iptal = h => clearTimeout(h as ReturnType<typeof setTimeout>),
  ) {}

  iste(is_: () => void | Promise<void>): void {
    const simdi = this.saat();
    const gecen = simdi - this.son;
    if (gecen >= EN_KISA_ARALIK_MS && this.bekleyen === null) {
      this.son = simdi;
      is_();
      return;
    }
    if (this.bekleyen !== null) return;
    this.bekleyen = this.zamanla(() => {
      this.son = this.saat();
      this.bekleyen = null;
      is_();
    }, Math.max(0, EN_KISA_ARALIK_MS - gecen));
  }

  /** Ekran kapanınca bekleyen okuma düşer. */
  durdur(): void {
    if (this.bekleyen !== null) this.iptal(this.bekleyen);
    this.bekleyen = null;
  }
}
