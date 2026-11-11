/**
 * LFA vuruş kutusu (X114-D4-5; iOS `RealTimeService` «LFA Tap Outbox», Plan §61 · 20.35 · 20.36 · 20.40).
 *
 * Bağlantı kopukken vuruş ÇÖPE ATILMAZ (RN'de bugüne dek `sendMessage` «WS kapalı» diye düşürüyordu):
 *   · Zaman damgası vuruş ANINDA basılır; kuyrukta beklese de sunucu gerçek zamanı görür (APS bozulmaz,
 *     flush anında tazelenmez — tazelemek APS'yi şişirir, anti-cheat haklı olarak bayraklar).
 *   · Tavan 240 (≈ 7 sn tam tempo); aşılırsa EN ESKİ düşer, son hareketler kazanır.
 *   · Bağlantı gelince 25 sn'den eski vuruşlar elenir (sunucu ±30 sn dışını reddeder; 5 sn pay) ve
 *     oyuncuya SÖYLENİR (`dusenDinle`); kalanlar İNSAN TEMPOSUYLA akar: orijinal aralık [12, 400] ms'ye
 *     kırpılır (tek seferde patlatmak sunucunun APS/CADENCE kapısında makine görünür, koşu sıralamaya girmez).
 *   · Akış sürerken bağlantı düşerse ya da gönderim başarısızsa kalanlar kuyruğun BAŞINA döner (sıra korunur).
 *   · Canlı vuruş akışı beklemez (sunucu zaman damgasıyla sıralamaz; kombo toplamı sıradan bağımsız).
 * Bağlantı gerçeği soket istemcisinden: `acik` yalnız `onopen`da yazılır (iOS 20.36 eşi).
 */
import type { WSMessageOut } from '../../providers/WebSocketProvider/types';
import type { LFAEylem } from './lfaSoket';

export const KUTU = {
  tavan: 240,
  azamiYasMs: 25_000,
  aralikTabanMs: 12,
  aralikTavanMs: 400,
} as const;

export type LfaVurusMesaji = { type: 'lfa:action'; payload: { action: LFAEylem; timestamp: number } };

/** `lfa:action` mesajı — damga VURUŞ ANI (Server `LFActionPayloadSchema`: `action` + ms `timestamp`). */
export const lfaGonderisi = (action: LFAEylem, simdi: number = Date.now()): LfaVurusMesaji => ({
  type: 'lfa:action',
  payload: { action, timestamp: simdi },
});

export type LfaKutuOrtami = {
  simdi: () => number;
  zamanla: (is: () => void, ms: number) => unknown;
  iptal: (t: unknown) => void;
  /** `true` = soket açık ve mesaj yazıldı. */
  gonder: (msg: WSMessageOut) => boolean;
  bagliMi: () => boolean;
};

export class LfaKutusu {
  private kuyruk: LfaVurusMesaji[] = [];
  private akis: unknown = null;
  private dusenDinleyiciler = new Set<(n: number) => void>();
  /** Oturum ölçümü (iOS `lfaOutboxFlushedCount` / `DroppedCount`). */
  akan = 0;
  dusen = 0;

  constructor(private readonly o: LfaKutuOrtami) {}

  get bekleyen(): number {
    return this.kuyruk.length;
  }

  /** 25 sn+ eski diye düşen vuruş sayısı — yalnız kayıp varken çağrılır. */
  dusenDinle(f: (n: number) => void): () => void {
    this.dusenDinleyiciler.add(f);
    return () => {
      this.dusenDinleyiciler.delete(f);
    };
  }

  /** iOS `sendLFAAction`. */
  vurus(action: LFAEylem) {
    const msg = lfaGonderisi(action, this.o.simdi());
    if (!this.o.bagliMi()) {
      this.kuyrugaEkle(msg);
      return;
    }
    this.bosalt();
    if (!this.o.gonder(msg)) this.basaKoy([msg]);
  }

  /** Bağlantı açıldı (iOS `connectInternal` → `flushLFAOutboxLocked`). */
  baglandi() {
    this.bosalt();
  }

  /** Oturum ölçümünü al ve sıfırla (iOS `lfaOutboxSayaclariniAlVeSifirla`). */
  sayaclariAlVeSifirla(): { akan: number; dusen: number } {
    const s = { akan: this.akan, dusen: this.dusen };
    this.akan = 0;
    this.dusen = 0;
    return s;
  }

  kapat() {
    if (this.akis !== null) this.o.iptal(this.akis);
    this.akis = null;
    this.dusenDinleyiciler.clear();
  }

  private kuyrugaEkle(msg: LfaVurusMesaji) {
    this.kuyruk.push(msg);
    if (this.kuyruk.length > KUTU.tavan) this.kuyruk.splice(0, this.kuyruk.length - KUTU.tavan);
  }

  /** Başa geri koyar; tavanı aşan EN YENİ uç değil, yine en eski düşer. */
  private basaKoy(mesajlar: LfaVurusMesaji[]) {
    this.kuyruk = [...mesajlar, ...this.kuyruk];
    if (this.kuyruk.length > KUTU.tavan) this.kuyruk.splice(0, this.kuyruk.length - KUTU.tavan);
  }

  private bosalt() {
    if (this.kuyruk.length === 0 || !this.o.bagliMi()) return;
    const sirada = this.kuyruk;
    this.kuyruk = [];
    const simdi = this.o.simdi();
    const giden = sirada.filter(m => simdi - m.payload.timestamp <= KUTU.azamiYasMs);
    const dusen = sirada.length - giden.length;
    this.dusen += dusen;
    this.akan += giden.length;
    if (dusen > 0) this.dusenDinleyiciler.forEach(f => f(dusen));
    this.oynat(giden, 0);
  }

  /** iOS `replayLocked`: birini yollar, sonrakini orijinal aralıkla (kırpılmış) planlar. */
  private oynat(giden: LfaVurusMesaji[], i: number) {
    this.akis = null;
    if (i >= giden.length) return;
    if (!this.o.bagliMi() || !this.o.gonder(giden[i])) {
      this.basaKoy(giden.slice(i));
      return;
    }
    const sonraki = i + 1;
    if (sonraki >= giden.length) return;
    const ham = giden[sonraki].payload.timestamp - giden[i].payload.timestamp;
    const aralik = Math.min(KUTU.aralikTavanMs, Math.max(KUTU.aralikTabanMs, ham));
    this.akis = this.o.zamanla(() => this.oynat(giden, sonraki), aralik);
  }
}
