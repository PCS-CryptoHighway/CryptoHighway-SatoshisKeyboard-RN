/**
 * Koç motoru (X114-D4-3; iOS `LFAPlayView` Mind Coach). React'ten bağımsız saf durum makinesi:
 * saat, zar ve zamanlayıcı dışarıdan verilir (test aynı kodu sahte saatle sürer).
 *
 * TEK YUVA + TEK KİŞİLİK EŞİK KUYRUĞU (iOS PK-dil-17, `esik_sesi_guard`):
 *   · ORTAM cümlesi (zar, boşta/aktif dönüşü, 28. dokunuş, karşılama, kombo kaybı) yuva doluyken DÜŞER;
 *   · EŞİK cümlesi (ULTI açıldı · Omegatsu açıldı · Omegatsu kapandı) yuva doluyken KUYRUĞA yazılır
 *     (en yenisi kazanır), görünen cümle bitince 0,5 sn sonra konuşur. Kesme (preemption) yok.
 *
 * SICAK YOL: dokunuş sayacı motorda düz alan; dokunuş React durumu yazmaz. Dinleyici yalnız
 * görünen cümle değişince çağrılır (ekran kökü değil, yalnız koç satırı yeniden çizilir).
 */
import { KOC, KOC_AKTIF, KOC_BOSTA, KOC_KARSILAMA, KOC_KAYIP, KOC_OMEG, KOC_OMEG_KAPANDI, KOC_SERT, KOC_ULTI } from './havuz';
import { senseiSatirlari, type SenseiGirdisi } from './sensei';

export type KocYogunlugu = 'soft' | 'medium' | 'hard';
export type KocDurumu = { metin: string; yogunluk: KocYogunlugu; gorunur: boolean };

export type KocOrtami = {
  /** ms */
  simdi: () => number;
  /** [0, 1) */
  zar: () => number;
  zamanla: (is: () => void, ms: number) => unknown;
  iptal: (tutamak: unknown) => void;
};

/** Zar anı için oyunun o anki hâli (store'dan, aboneliksiz okunur). */
export type KocAni = {
  kombo: number;
  /** Kuşanılmış hat varsa sensei girdisi (kombo hariç); yoksa `null`. */
  sensei: Omit<SenseiGirdisi, 'kombo'> | null;
};

const sec = <T,>(dizi: readonly T[], zar: number): T => dizi[Math.min(dizi.length - 1, Math.floor(zar * dizi.length))];

export class KocMotoru {
  private durum: KocDurumu = { metin: '', yogunluk: 'soft', gorunur: false };
  private sonGosterim = -Infinity;
  private bekleyen: { metin: string; yogunluk: KocYogunlugu; tutusSn: number } | null = null;
  private dokunusSayaci = 0;
  private sonKomboPozitif = false;
  private tutamaklar = new Set<unknown>();
  private dinleyiciler = new Set<() => void>();

  constructor(private readonly o: KocOrtami) {}

  /** Koç şu an konuşuyor mu (iOS `coachVisible`) — zirve töreni boş anı bekler. */
  get gorunur(): boolean {
    return this.durum.gorunur;
  }

  oku = (): KocDurumu => this.durum;

  abone = (f: () => void): (() => void) => {
    this.dinleyiciler.add(f);
    return () => {
      this.dinleyiciler.delete(f);
    };
  };

  private yaz(d: KocDurumu) {
    this.durum = d;
    this.dinleyiciler.forEach(f => f());
  }

  private sonra(is: () => void, sn: number) {
    const t = this.o.zamanla(() => {
      this.tutamaklar.delete(t);
      is();
    }, sn * 1000);
    this.tutamaklar.add(t);
  }

  /** iOS `showCoachPrompt(_:intensity:holdSec:esikAni:)`. */
  goster(metin: string, yogunluk: KocYogunlugu, tutusSn: number = KOC.tutusSn, esikAni = false) {
    if (this.durum.gorunur) {
      if (esikAni) this.bekleyen = { metin, yogunluk, tutusSn };
      return;
    }
    this.sonGosterim = this.o.simdi();
    this.yaz({ metin, yogunluk, gorunur: true });
    this.sonra(() => {
      this.yaz({ ...this.durum, gorunur: false });
      const b = this.bekleyen;
      if (b) {
        this.bekleyen = null;
        this.sonra(() => this.goster(b.metin, b.yogunluk, b.tutusSn), KOC.kuyrukSn);
      }
    }, tutusSn);
  }

  /** Sayfa açıldı: 1 sn sonra davet (iOS `onAppear`). */
  basla() {
    this.sonra(() => this.goster(KOC_KARSILAMA, 'medium', KOC.karsilamaTutusSn), KOC.karsilamaSn);
  }

  /** Saniyelik tık (iOS `coachTimer` → `coachTick` + kombo kaybı). */
  tik(an: KocAni) {
    this.ortamTiki(an);
    const pozitif = an.kombo > 0;
    if (this.sonKomboPozitif && !pozitif) this.goster(KOC_KAYIP, 'soft', KOC.kayipTutusSn);
    this.sonKomboPozitif = pozitif;
  }

  private ortamTiki(an: KocAni) {
    if (this.durum.gorunur) return;
    if (this.o.simdi() - this.sonGosterim < KOC.beklemeSn * 1000) return;
    if (this.o.zar() < KOC.sertOlasilik) {
      this.goster(sec(KOC_SERT, this.o.zar()), 'hard', KOC.sertTutusSn);
      return;
    }
    if (an.kombo > 0 && an.sensei && this.o.zar() < KOC.senseiOlasilik) {
      const satirlar = senseiSatirlari({ ...an.sensei, kombo: an.kombo });
      this.goster(sec(satirlar, this.o.zar()), 'hard', KOC.senseiTutusSn);
      return;
    }
    if (an.kombo > 0) this.goster(sec(KOC_AKTIF, this.o.zar()), 'medium');
    else this.goster(sec(KOC_BOSTA, this.o.zar()), 'soft');
  }

  /** Her dokunuş (yüzey Normal/Dash · TAP hapı; iOS `triggerPump`). */
  dokunus(kombo: number) {
    this.dokunusSayaci += 1;
    if (this.dokunusSayaci % KOC.dokunusAraligi === 0 && kombo > 0) {
      this.goster(sec(KOC_AKTIF, this.o.zar()), 'medium');
    }
  }

  /** `canUltimate` değişti. `ipucuSayisi`: o ana dek gösterilen isimlendirme kapsülü (İ-06). */
  ultiDegisti(acik: boolean, ipucuSayisi: number) {
    if (acik && ipucuSayisi >= KOC.ultiIpucuSiniri) {
      this.goster(sec(KOC_ULTI, this.o.zar()), 'hard', KOC.esikTutusSn, true);
    }
  }

  /** `canOmegatsu` değişti. */
  omegDegisti(onceki: boolean, acik: boolean) {
    if (acik) this.goster(sec(KOC_OMEG, this.o.zar()), 'hard', KOC.esikTutusSn, true);
    else if (onceki) this.goster(sec(KOC_OMEG_KAPANDI, this.o.zar()), 'hard', KOC.kapandiTutusSn, true);
  }

  /**
   * Ekran kayboldu (ya da effect yeniden koşuyor): bekleyen her zamanlayıcı iptal, yuva boşalır.
   * Dinleyicilere dokunulmaz — her abone kendi aboneliğini bırakır. (Emülatör ölçümü: dinleyiciler
   * silinince ve gizleme zamanlayıcısı iptal edilince yuva «görünür» kalıyordu; koç bir daha
   * konuşmadı, satır donuk kaldı.)
   */
  bitir() {
    this.tutamaklar.forEach(t => this.o.iptal(t));
    this.tutamaklar.clear();
    this.bekleyen = null;
    if (this.durum.gorunur) this.yaz({ ...this.durum, gorunur: false });
  }
}

/** Gerçek ortam: `Date.now` · `Math.random` · `setTimeout`. */
export const gercekKocOrtami: KocOrtami = {
  simdi: () => Date.now(),
  zar: () => Math.random(),
  zamanla: (is, ms) => setTimeout(is, ms),
  iptal: t => clearTimeout(t as ReturnType<typeof setTimeout>),
};
