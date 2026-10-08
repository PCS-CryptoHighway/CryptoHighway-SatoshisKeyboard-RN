/**
 * UYANIŞIN AKIŞI (A-8) — iOS `SK/Uyanis/SKUyanisAkisi.swift` birebir portu.
 * Vuruşu yazan TEK yer: çizelgeyi (`vuruslar.ts`) ZAMANA ve OYUNCUYA bağlar.
 *
 * ═══ İKİ TÜR GEÇİŞ ═══
 *  · Zamanlayıcı geçişi prototipin `advanceIf(from, to)`u: "hâlâ o vuruştaysan
 *    ilerle"; oyuncu araya girdiyse geç kalan iş hiçbir şey yazmaz.
 *  · Oyuncu geçişi bir olay fonksiyonudur (`tusaBasildi`, `strikeSec` …).
 *
 * ═══ STRIKE · CÜZDAN · ARCADE ═══
 * Ekonomi sayısı istemcide YOK: pozisyonu, gold'u, turu ve uzlaşmayı sunucu
 * yazar. Hata = dürüst geri dönüş (fiyat yok, ağ yok): neden tek satır yazılır,
 * sonuç uydurulmaz. ⓘ açıkken VURUŞ SAATİ DURUR (KARAR 10); sunucu saatleri
 * durmaz, yalnız sahne bekler — sonuç ⓘ kapanınca oynar.
 *
 * ═══ KÖK DİSİPLİNİ ═══
 * Nesne kökte bir kez kurulur; yapraklar yalnız OKUDUKLARI alana abone olur
 * (`useAkis(akis, s => s.alan)`, `useSyncExternalStore`). Kök vuruşla yeniden
 * çizilmez.
 *
 * Bağımlılıklar dışarıdan (`AkisBagimliliklari`): saat, uyku, servis, efekt,
 * besleme, kayıt. Ürün `varsayilanBagimliliklar()`, jest sahte saat + sahte servis.
 */
import { Zamanlayici, sistemSaati, type Saat } from './cekirdek/zamanlayici';
import {
  AI_TIK_ADIMI, AI_HARF_MS, ZAMANLAR, sira, teklifeKalanMs, type SkVurus,
} from './cekirdek/vuruslar';
import {
  ARCADE_HATA_METNI, ARCADE_YOKLAMA_MS, STRIKE, UYANIS_PATLAMASI, aiCumleAnahtari, arcadeHatasi,
  sonrakiBeklemeMs, strikeHatasi, type ArcadeTaraf, type BeslemeDurumu, type CuzdanHatasi, type StrikeHatasi,
} from './cekirdek/kurallar';
import { arcadeSaat, isoMs } from './cekirdek/bicim';
import type { UyanisVaris } from './cekirdek/kapi';
import type {
  ArcadeDurum, ArcadeGiris, ArcadeTur, CuzdanSaglayici, StrikeAcilisi, StrikeCanli, StrikeDurumu, StrikeSonucu, StrikeTarafi,
} from './servis/tipler';
import { arcadeBitti, arcadeKilitli, sonuclandi } from './servis/tipler';
import type { Sonuc } from './servis/istemci';
import type { ParcacikTuru } from '../fx/parcacik';
import type { SesSecenegi, SesTuru } from '../fx/fx';
import { sayiEkiDuzelt } from '../sayi/turkceSayiEki';
import { skDil } from '../kabuk/dil';

export type KlavyeDisFlas = { kod: string; an: number };
export type Nokta = { x: number; y: number };
export type Cerceve = { x: number; y: number; w: number; h: number };

export type AkisDurumu = {
  vurus: SkVurus;
  koken: string | null;
  introBaslangic: number | null;
  uyanikBaslangic: number | null;
  uyanmaBaslangic: number | null;
  klavyeGorunur: boolean;
  strikeAcilisi: StrikeAcilisi | null;
  strikeCanli: StrikeCanli | null;
  strikeBitis: number | null;
  strikeSonucu: StrikeSonucu | null;
  strikeNotu: StrikeHatasi | null;
  kombo: number;
  kapaniyor: boolean;
  strikeSayisi: number;
  cuzdanNotu: CuzdanHatasi | null;
  kimlikBekleniyor: boolean;
  kimlikBaslangic: number | null;
  arcadeTur: ArcadeTur | null;
  arcadeGiris: ArcadeDurum | null;
  arcadeGirisId: string | null;
  arcadeNotu: string | null;
  arcadeBilgi: string | null;
  arcadeMiktar: number;
  arcadeFiyatIzi: number[];
  arcadeKilitAni: number | null;
  arcadeKapanisAni: number | null;
  probeNotu: string | null;
  aiCumleAnahtari: string;
  klavyeIsisi: number;
  klavyeNabzi: number | null;
  klavyeFlasi: KlavyeDisFlas | null;
  bilgiAcik: boolean;
};

export type AkisServisi = {
  yukle: () => void;
  strikeAcik: () => boolean | null;
  strikeAc: (t: StrikeTarafi) => Promise<Sonuc<StrikeAcilisi>>;
  strikeDurumu: (id: string) => Promise<Sonuc<StrikeDurumu>>;
  strikeKapat: (id: string) => Promise<Sonuc<StrikeSonucu>>;
  cuzdanBagliMi: () => boolean;
  cuzdanErtele: () => void;
  cuzdanBagla: (s: CuzdanSaglayici) => Promise<{ hata?: CuzdanHatasi }>;
  arcadeAcik: () => boolean | null;
  arcadeTur: () => Promise<Sonuc<ArcadeTur>>;
  arcadeGir: (tur: string, taraf: ArcadeTaraf, miktar: number) => Promise<Sonuc<ArcadeGiris>>;
  arcadeDurum: (id: string) => Promise<Sonuc<ArcadeDurum>>;
  goldYukle: () => void;
};

export type AkisBagimliliklari = {
  saat: Saat;
  uyku: (ms: number) => Promise<void>;
  servis: AkisServisi;
  besleme: () => BeslemeDurumu;
  /** Dil katmanından metin (AI cümlesinin harf sayısı, arcade bilgi satırı). */
  metin: (anahtar: string) => string;
  ses: (tur: SesTuru, s?: SesSecenegi) => void;
  yay: (tur: ParcacikTuru, nokta: Nokta, sayi: number, guc: number) => void;
  vurusYaz: (v: SkVurus) => void;
  tamamla: (basladigindaYanitliydi: boolean) => UyanisVaris;
  gunluk?: (satir: string) => void;
};

type Dinleyici = () => void;

export class UyanisAkisi {
  private d: AkisDurumu;
  private readonly dinleyiciler = new Set<Dinleyici>();
  private readonly zamanlayici: Zamanlayici;
  /** Klavyenin pencere çerçevesi — parçacıklar oradan doğar (gözlenmez). */
  klavyeCercevesi: Cerceve = { x: 0, y: 0, w: 0, h: 0 };
  private strikeGorevi = false;
  private arcadeGorevi = 0;
  private sonFiyat: number | null = null;
  private sonTik = -Infinity;
  private sonNabizSaniye = -1;
  private arcadeSonNabiz = -1;
  private bekleyenGosterim: ((a: UyanisAkisi) => void) | null = null;
  private sokuldu = false;

  constructor(
    private readonly b: AkisBagimliliklari,
    private readonly basladigindaYanitliydi: boolean,
    private readonly bitis: (v: UyanisVaris) => void,
    baslangic: SkVurus = 'intro',
  ) {
    this.zamanlayici = new Zamanlayici(b.saat);
    this.d = {
      vurus: baslangic,
      koken: null,
      introBaslangic: null,
      uyanikBaslangic: null,
      uyanmaBaslangic: null,
      klavyeGorunur: false,
      strikeAcilisi: null,
      strikeCanli: null,
      strikeBitis: null,
      strikeSonucu: null,
      strikeNotu: null,
      kombo: 0,
      kapaniyor: false,
      strikeSayisi: 0,
      cuzdanNotu: null,
      kimlikBekleniyor: false,
      kimlikBaslangic: null,
      arcadeTur: null,
      arcadeGiris: null,
      arcadeGirisId: null,
      arcadeNotu: null,
      arcadeBilgi: null,
      arcadeMiktar: 0,
      arcadeFiyatIzi: [],
      arcadeKilitAni: null,
      arcadeKapanisAni: null,
      probeNotu: null,
      aiCumleAnahtari: 'uyanis.ai',
      klavyeIsisi: 0,
      klavyeNabzi: null,
      klavyeFlasi: null,
      bilgiAcik: false,
    };
  }

  // ── Gözlem ────────────────────────────────────────────────────────────────
  get durum(): AkisDurumu {
    return this.d;
  }
  abone = (fn: Dinleyici) => {
    this.dinleyiciler.add(fn);
    return () => {
      this.dinleyiciler.delete(fn);
    };
  };
  private yaz(p: Partial<AkisDurumu>) {
    this.d = { ...this.d, ...p };
    this.dinleyiciler.forEach(f => f());
  }
  private gunluk(s: string) {
    this.b.gunluk?.(s);
  }

  /** intro'yu geçmiş mi (`introComplete`). */
  get introTamam() {
    return sira(this.d.vurus) >= sira('prompt');
  }
  /** Klavye uyandı mı (`lit`). */
  get uyandi() {
    return sira(this.d.vurus) >= sira('waking');
  }
  /** intro saatinden bu yana geçen (ms); başlamadıysa 0. */
  get gecenMs() {
    return this.d.introBaslangic == null ? 0 : this.b.saat.simdi() - this.d.introBaslangic;
  }

  // ── ⓘ: vuruş saati durur ───────────────────────────────────────────────────
  bilgiDurumu(acik: boolean) {
    if (acik === this.d.bilgiAcik) return;
    this.yaz({ bilgiAcik: acik });
    if (acik) {
      this.zamanlayici.duraklat();
      this.gunluk(`ⓘ açıldı — vuruş saati durdu (${this.zamanlayici.bekleyenSayisi} iş)`);
    } else {
      const gecen = this.zamanlayici.surdur();
      this.gunluk(`ⓘ kapandı — ${Math.round(gecen)} ms eklendi`);
      const g = this.bekleyenGosterim;
      if (g) {
        this.bekleyenGosterim = null;
        g(this);
      }
    }
  }

  // ── Saat ─────────────────────────────────────────────────────────────────
  /** Disclaimer kapalı: saat başlar. Bir kez. */
  saatiBaslat() {
    if (this.d.introBaslangic != null) return;
    const p: Partial<AkisDurumu> = { introBaslangic: this.b.saat.simdi() };
    this.b.servis.yukle();
    let v = this.d.vurus;
    // Probe strike'ın içine atlarsa açık strike yok: teklife dönülür (M0 `jumpToBeat`).
    if (sira(v) > sira('strike-offer') && sira(v) <= sira('leaderboard')) v = 'strike-offer';
    if ((v === 'arcade-locked' || v === 'arcade-result') && this.d.arcadeGirisId == null) {
      p.probeNotu = `probe ${v}: this beat needs a live arcade round (server)`;
      v = 'arcade-call';
    }
    p.vurus = v;
    if (sira(v) >= sira('prompt')) p.klavyeGorunur = true;
    this.yaz(p);
    this.gunluk(`saat başladı vurus=${v}`);
    this.vurusaGirildi(v);
  }

  // ── Oyuncu olayları ──────────────────────────────────────────────────────
  /** Bir tuşa basıldı; `nokta` tuşun pencere merkezi (kıvılcım ve köz oradan). */
  tusaBasildi(kod: string, nokta: Nokta | null = null) {
    // Prototipte ses vuruş denetiminden ÖNCE çalar: her basış tıklar.
    this.b.ses('click');
    this.b.ses('thock', { kazanc: 0.7 });
    if (this.d.introBaslangic == null) return;
    if (this.d.vurus !== 'intro' && this.d.vurus !== 'prompt') return;
    this.yaz({ koken: kod });
    this.gec('waking');
    if (nokta) {
      this.b.yay('spark', nokta, UYANIS_PATLAMASI.kivilcim.sayi, UYANIS_PATLAMASI.kivilcim.guc);
      this.b.yay('ember', nokta, UYANIS_PATLAMASI.koz.sayi, UYANIS_PATLAMASI.koz.guc);
    }
  }

  /** LONG/SHORT. Servis yoksa tuş kapalı çizilir ve burası hiçbir şey yazmaz. */
  strikeSec(taraf: StrikeTarafi) {
    if (this.d.vurus !== 'strike-offer' || this.b.servis.strikeAcik() !== true || this.strikeGorevi) return;
    this.b.ses('click');
    this.b.ses('thock', { kazanc: 0.8 });
    this.yaz({ strikeAcilisi: null, strikeCanli: null, strikeBitis: null, strikeSonucu: null, strikeNotu: null, kombo: 0 });
    this.sonFiyat = null;
    this.sonNabizSaniye = -1;
    this.gec('strike-live');
    this.yaz({ klavyeNabzi: this.b.saat.simdi() });
    this.b.ses('clang', { kazanc: 0.35, perde: 1.5 });
    this.b.ses('chime', { kazanc: 0.5 });
    this.yayMerkez('spark', 40, 1.3);
    this.strikeGorevi = true;
    this.b.uyku(ZAMANLAR.donusumMs).then(async () => {
      await this.strikeKos(taraf);
      this.strikeGorevi = false;
    });
  }

  /** CLOSE NOW. Fiyat yoksa sunucu kapatmaz (409): strike açık kalır. */
  async strikeKapat() {
    const id = this.d.strikeAcilisi?.strikeId;
    if (this.d.vurus !== 'strike-live' || !id || this.d.kapaniyor) return;
    this.yaz({ kapaniyor: true });
    this.b.ses('click');
    const r = await this.b.servis.strikeKapat(id);
    if (r.veri) this.sonucaGec(r.veri);
    else this.yaz({ strikeNotu: strikeHatasi(r.hata) });
    this.yaz({ kapaniyor: false });
  }

  // ── Cüzdan (connect → identity) ─────────────────────────────────────────
  async bagla(s: CuzdanSaglayici) {
    if (this.d.vurus !== 'connect' || this.d.kimlikBekleniyor) return;
    this.yaz({ kimlikBekleniyor: true, cuzdanNotu: null });
    const r = await this.b.servis.cuzdanBagla(s);
    if (r.hata) {
      this.yaz({ cuzdanNotu: r.hata, kimlikBekleniyor: false });
      return;
    }
    this.yaz({ kimlikBekleniyor: false });
    if (this.d.vurus !== 'connect') return;
    this.b.ses('chime', { kazanc: 0.5 });
    this.gec('identity');
  }

  /** "Not now": erteleme sunucuya en iyi çabayla; akış arcade'e geçer. */
  baglantiyiErtele() {
    if (this.d.vurus !== 'connect' || this.d.kimlikBekleniyor) return;
    this.b.ses('click');
    this.b.servis.cuzdanErtele();
    this.gec('arcade-call');
  }

  // ── Arcade ──────────────────────────────────────────────────────────────
  arcadeMiktarSec(m: number) {
    if (this.d.vurus !== 'arcade-call' || this.d.arcadeGirisId != null) return;
    this.b.ses('click', { kazanc: 0.4 });
    this.yaz({ arcadeMiktar: m });
  }

  /** UP/DOWN — kilitten önce, bir kez. Girişi sunucu yazar. */
  async arcadeSec(taraf: ArcadeTaraf) {
    const tur = this.d.arcadeTur;
    if (this.d.vurus !== 'arcade-call' || !tur || this.d.arcadeGirisId != null || !tur.live) return;
    this.yaz({ arcadeNotu: null });
    const r = await this.b.servis.arcadeGir(tur.id, taraf, this.d.arcadeMiktar);
    if (r.hata) {
      this.yaz({ arcadeNotu: ARCADE_HATA_METNI[arcadeHatasi(r.hata)] });
      return;
    }
    if (this.d.vurus !== 'arcade-call') return;
    this.yaz({ arcadeGirisId: r.veri.id, klavyeFlasi: { kod: taraf === 'up' ? 'ArrowRight' : 'ArrowLeft', an: this.b.saat.simdi() } });
    this.b.ses('click');
    this.b.ses('thock', { kazanc: 0.7 });
    const d = await this.b.servis.arcadeDurum(r.veri.id);
    if (d.veri) this.yaz({ arcadeGiris: d.veri });
  }

  /** "Next round": yeni tur, aynı akış. */
  sonrakiTur() {
    if (this.d.vurus !== 'arcade-result') return;
    this.b.ses('click');
    this.arcadeSifirla();
    this.gec('arcade-call');
  }

  /** Kayıptan sonra "Revenge?" / "Again?" (gold yok; sunucu yalnız ilk sonucu öder). */
  rovans() {
    if ((this.d.vurus !== 'strike-result' && this.d.vurus !== 'leaderboard') || this.d.strikeSonucu?.won === true) return;
    this.b.ses('click');
    this.b.ses('thock', { kazanc: 0.7 });
    this.yaz({ strikeSonucu: null, strikeNotu: null });
    this.gec('strike-offer');
  }

  /** "Open the terminal" — uyanışın tek çıkışı. */
  terminaliAc() {
    this.sok();
    const v = this.b.tamamla(this.basladigindaYanitliydi);
    this.gunluk(`terminal açılıyor → ${v}`);
    this.bitis(v);
  }

  /** Kök söküldü (ekran kapandı): bütün iş ve yoklama düşer. */
  sok() {
    this.sokuldu = true;
    this.strikeGorevi = false;
    this.arcadeGorevi++;
    this.zamanlayici.dusur();
    this.bekleyenGosterim = null;
  }

  // ── Strike koşusu ───────────────────────────────────────────────────────
  private async strikeKos(taraf: StrikeTarafi) {
    if (this.d.vurus !== 'strike-live' || this.sokuldu) return;
    const r = await this.b.servis.strikeAc(taraf);
    if (r.hata) {
      this.yaz({ strikeNotu: strikeHatasi(r.hata) }); // teklif ekranı bu satırı okur
      this.teklifeDon();
      return;
    }
    if (this.d.vurus !== 'strike-live') return;
    const a = r.veri;
    const o = isoMs(a.openedAt), e = isoMs(a.endsAt);
    this.yaz({ strikeAcilisi: a, strikeBitis: o != null && e != null ? this.b.saat.simdi() + (e - o) : null });
    this.gunluk(`strike açıldı ${a.side} giriş=${a.entryPrice} boyut=${a.size}`);
    while (this.d.vurus === 'strike-live' && !this.sokuldu) {
      let kalanMs: number | null = null;
      const d = await this.b.servis.strikeDurumu(a.strikeId);
      if (d.veri) {
        if (d.veri.tur === 'bitti') {
          this.sonucaGec(d.veri.sonuc);
          return;
        }
        this.canliIsaret(d.veri.canli);
        kalanMs = d.veri.canli.remainingMs;
      } else if (this.d.strikeCanli) {
        // Ağ koptu: strike sunucuda sürer. Kart sayı uydurmaz — işaret OFFLINE.
        const c = this.d.strikeCanli;
        this.yaz({ strikeCanli: { ...c, live: false, price: null, pnlNet: null, pnlPct: null } });
      }
      await this.b.uyku(sonrakiBeklemeMs(kalanMs));
    }
  }

  private teklifeDon() {
    if (this.d.vurus !== 'strike-live') return;
    this.yaz({ klavyeIsisi: 0 });
    this.gec('strike-offer');
  }

  /** Prototipin `StrikeLive` fiyat efekti: kombo, tık, dönüm kıvılcımı, buhar, son 5 sn nabzı. */
  private canliIsaret(c: StrikeCanli) {
    const p: Partial<AkisDurumu> = { strikeCanli: c, strikeBitis: this.b.saat.simdi() + c.remainingMs };
    const saniye = Math.ceil(c.remainingMs / 1000);
    if (saniye <= 5 && saniye > 0 && saniye !== this.sonNabizSaniye) {
      this.sonNabizSaniye = saniye;
      this.b.ses('heartbeat', { kazanc: 0.6, perde: 1 + (5 - saniye) * 0.05 });
    }
    if (!c.live || c.price == null) {
      this.yaz(p);
      return;
    }
    if (c.pnlPct != null) p.klavyeIsisi = Math.max(-1, Math.min(1, c.pnlPct / STRIKE.isiBoleni));
    const onceki = this.sonFiyat;
    const fiyat = c.price;
    this.sonFiyat = fiyat;
    if (onceki == null || onceki === fiyat) {
      this.yaz(p);
      return;
    }
    const lehte = c.side === 'long' ? fiyat > onceki : fiyat < onceki;
    p.kombo = lehte ? this.d.kombo + 1 : 0;
    this.yaz(p);
    if (lehte && STRIKE.komboDonumleri.includes(this.d.kombo)) {
      this.yayMerkez('spark', 12 + this.d.kombo, 1);
      this.b.ses('tick', { kazanc: 0.3, perde: 1 + this.d.kombo / 20 });
    }
    const an = this.b.saat.simdi();
    if (an - this.sonTik > STRIKE.canliTikAraligiMs) {
      this.sonTik = an;
      this.b.ses('tick', { kazanc: 0.06, perde: lehte ? 1.15 : 0.85 });
    }
    const r = this.klavyeCercevesi;
    if (c.pnlPct != null && c.pnlPct < STRIKE.buharEsigiPct && r.w > 0) {
      this.b.yay('steam', { x: r.x + Math.random() * r.w, y: r.y + r.h * 0.35 }, 1, 1);
    }
  }

  private sonucaGec(s: StrikeSonucu) {
    if (this.d.vurus !== 'strike-live') return;
    if (this.d.bilgiAcik) {
      // Sunucu kapattı; GÖSTERİM ⓘ kapanana dek bekler, veri hazır tutulur.
      this.gunluk(`sunucu kapattı (${s.status}) — sonuç ⓘ kapanana dek bekliyor`);
      this.bekleyenGosterim = a => a.sonucaGec(s);
      return;
    }
    this.yaz({ strikeSonucu: s, strikeNotu: null, strikeSayisi: this.d.strikeSayisi + (sonuclandi(s) ? 1 : 0) });
    this.gec('strike-result');
    // Prototip: `setTimeout(() => setHeat(0), 1_600)`.
    this.sonra(STRIKE.isiSonumMs, a => a.yaz({ klavyeIsisi: 0 }));
    if (s.gold > 0) this.b.servis.goldYukle();
    if (s.won === true) {
      this.b.ses('chime', { kazanc: 0.8 });
      this.yayMerkez('keycap', 70, 1.2);
      this.yayMerkez('spark', 40, 1.4);
    } else {
      this.b.ses('hiss', { kazanc: 0.7 });
      this.yayMerkez('steam', 26, 1);
    }
  }

  // ── Arcade koşuları ─────────────────────────────────────────────────────
  private arcadeSifirla() {
    this.arcadeGorevi++;
    this.arcadeSonNabiz = -1;
    this.yaz({
      arcadeTur: null, arcadeGiris: null, arcadeGirisId: null, arcadeNotu: null, arcadeBilgi: null,
      arcadeFiyatIzi: [], arcadeKilitAni: null, arcadeKapanisAni: null,
    });
  }

  private async arcadeCagriyiKos(gorev: number) {
    const s = this.b.servis;
    while (gorev === this.arcadeGorevi && this.d.vurus === 'arcade-call' && !this.sokuldu) {
      const t = (await s.arcadeTur()).veri;
      if (gorev !== this.arcadeGorevi) return;
      if (t) {
        const p: Partial<AkisDurumu> = { arcadeTur: t };
        if (t.id !== this.d.arcadeTur?.id) {
          p.arcadeBilgi = null;
          if (this.d.arcadeMiktar === 0 || !t.stakes.includes(this.d.arcadeMiktar)) p.arcadeMiktar = t.defaultStake;
        }
        let girisId = this.d.arcadeGirisId;
        if (girisId == null && t.myEntryId) girisId = p.arcadeGirisId = t.myEntryId;
        const kilit = isoMs(t.lockAt), kapanis = isoMs(t.closeAt);
        if (kilit != null && kapanis != null) {
          // Sunucu saati ≠ cihaz saati: kalan süre ISO anlarının FARKIndan okunur.
          const simdiMs = Date.now();
          const kalanKilit = kapanis - kilit > 0 ? kilit - simdiMs : 0;
          const an = this.b.saat.simdi();
          p.arcadeKilitAni = an + Math.max(0, kalanKilit);
          p.arcadeKapanisAni = p.arcadeKilitAni + (kapanis - kilit);
        }
        this.yaz(p);
        if (girisId != null) {
          const d = (await s.arcadeDurum(girisId)).veri;
          if (gorev !== this.arcadeGorevi) return;
          if (d) {
            this.yaz({ arcadeGiris: d });
            if (arcadeKilitli(d) || arcadeBitti(d)) {
              this.b.ses('heartbeat', { kazanc: 0.8 });
              this.b.ses('clang', { kazanc: 0.3, perde: 1.6 });
              this.gec('arcade-locked');
              return;
            }
          }
        } else if (this.d.arcadeKilitAni != null && this.b.saat.simdi() >= this.d.arcadeKilitAni) {
          // Kilit geçti, sen yoksun: dürüst satır, sunucu yeni turu verir.
          const sablon = sayiEkiDuzelt(this.b.metin('uyanis.arcade.sensiz'), [arcadeSaat(t.callLeadMs)], skDil());
          this.yaz({ arcadeBilgi: sablon.replace('%@', arcadeSaat(t.callLeadMs)) });
        }
      }
      await this.b.uyku(ARCADE_YOKLAMA_MS);
    }
  }

  private async arcadeKilidiKos(gorev: number) {
    const s = this.b.servis;
    while (gorev === this.arcadeGorevi && this.d.vurus === 'arcade-locked' && this.d.arcadeGirisId != null && !this.sokuldu) {
      const d = (await s.arcadeDurum(this.d.arcadeGirisId)).veri;
      if (gorev !== this.arcadeGorevi) return;
      if (d) {
        const p: Partial<AkisDurumu> = { arcadeGiris: d, arcadeKapanisAni: this.b.saat.simdi() + d.remainingMs };
        if (d.live && d.price != null) {
          const iz = this.d.arcadeFiyatIzi.concat(d.price);
          p.arcadeFiyatIzi = iz.length > STRIKE.izTavani ? iz.slice(iz.length - STRIKE.izTavani) : iz;
        }
        this.yaz(p);
        const saniye = Math.ceil(d.remainingMs / 1000);
        if (saniye <= 5 && saniye > 0 && saniye !== this.arcadeSonNabiz) {
          this.arcadeSonNabiz = saniye;
          this.b.ses('heartbeat', { kazanc: 0.5, perde: 1 + (5 - saniye) * 0.05 });
        }
        if (arcadeBitti(d)) {
          this.arcadeSonucaGec(d);
          return;
        }
      }
      await this.b.uyku(ARCADE_YOKLAMA_MS);
    }
  }

  /** Prototip `ArcadeResult` efektleri. */
  private arcadeSonucaGec(d: ArcadeDurum) {
    if (this.d.vurus !== 'arcade-locked') return;
    if (this.d.bilgiAcik) {
      this.gunluk('arcade uzlaştı — sonuç ⓘ kapanana dek bekliyor');
      this.bekleyenGosterim = a => a.arcadeSonucaGec(d);
      return;
    }
    this.gec('arcade-result');
    if (d.outcome === 'win' && d.jackpot === true) {
      this.b.ses('clang', { kazanc: 0.6 });
      this.b.ses('chime');
      this.yayMerkez('keycap', 90, 1.4);
      this.yayMerkez('spark', 60, 1.6);
    } else if (d.outcome === 'win') {
      this.b.ses('chime', { kazanc: 0.8 });
      this.yayMerkez('spark', 40, 1.2);
    } else if (d.outcome === 'loss') {
      this.b.ses('hiss', { kazanc: 0.5 });
    }
    if (d.outcome === 'win') this.b.servis.goldYukle();
  }

  // ── Geçiş ───────────────────────────────────────────────────────────────
  private gec(yeni: SkVurus) {
    // Eski vuruşun işleri düşer: bayat iş sonraki vuruşa taşınmaz.
    this.zamanlayici.dusur();
    this.yaz({ vurus: yeni });
    this.gunluk(`vurus=${yeni}`);
    this.vurusaGirildi(yeni);
  }

  /** Her vuruşun giriş zamanlayıcısı (prototipte vuruşa bağlı `useEffect`ler). */
  private vurusaGirildi(v: SkVurus) {
    this.b.vurusYaz(v);
    switch (v) {
      case 'intro': {
        const g = this.gecenMs;
        this.sonra(Math.max(0, ZAMANLAR.satir1BitisMs - g), a => a.yaz({ klavyeGorunur: true }));
        this.sonra(Math.max(0, ZAMANLAR.istemMs - g), a => a.ilerleEger('intro', 'prompt'));
        break;
      }
      case 'prompt':
        this.yaz({ klavyeGorunur: true });
        break;
      case 'waking':
        this.yaz({ klavyeGorunur: true, uyanmaBaslangic: this.b.saat.simdi() });
        this.b.ses('wake', { kazanc: 0.9, perde: 1 });
        this.sonra(ZAMANLAR.uyanmaMs, a => a.ilerleEger('waking', 'awake'));
        break;
      case 'awake': {
        const anahtar = aiCumleAnahtari(this.b.besleme());
        this.yaz({ uyanikBaslangic: this.b.saat.simdi(), aiCumleAnahtari: anahtar });
        this.b.ses('heartbeat', { kazanc: 0.8, perde: 1 });
        const harf = Array.from(this.b.metin(anahtar)).length;
        // AI satırı konuşurken her üçüncü harfte hafif tık (`count % 3`).
        for (let n = AI_TIK_ADIMI; n <= harf; n += AI_TIK_ADIMI) {
          this.sonra(ZAMANLAR.aiGecikmesiMs + n * AI_HARF_MS, a => {
            if (a.d.vurus === 'awake') a.b.ses('click', { kazanc: 0.12 });
          });
        }
        this.sonra(teklifeKalanMs(harf), a => a.ilerleEger('awake', 'strike-offer'));
        break;
      }
      case 'strike-result':
        // Alan yoksa (VOID) de vuruş akar — connect'e yol kapanmasın.
        this.sonra(ZAMANLAR.sonuctanTabloyaMs, a => a.ilerleEger('strike-result', 'leaderboard'));
        break;
      case 'leaderboard':
        if (this.d.strikeSonucu?.field != null) this.b.ses('whoosh', { kazanc: 0.6 });
        // Prototip: `wallet ? 'arcade-call' : 'connect'`.
        this.sonra(ZAMANLAR.tablodanBaglantiyaMs, a =>
          a.ilerleEger('leaderboard', a.b.servis.cuzdanBagliMi() ? 'arcade-call' : 'connect'),
        );
        break;
      case 'connect':
        if (this.b.servis.cuzdanBagliMi()) this.gec('arcade-call');
        break;
      case 'identity':
        this.yaz({ kimlikBaslangic: this.b.saat.simdi() });
        this.sonra(ZAMANLAR.kimlikMs, a => a.ilerleEger('identity', 'arcade-call'));
        break;
      case 'arcade-call': {
        const gorev = ++this.arcadeGorevi;
        // Servis kapalıysa (uç yok) yoklama yok: sahne dürüst kapalı kartı çizer.
        (async () => {
          while (this.b.servis.arcadeAcik() == null && gorev === this.arcadeGorevi && !this.sokuldu) {
            await this.b.uyku(ARCADE_YOKLAMA_MS);
          }
          if (this.b.servis.arcadeAcik() !== true || gorev !== this.arcadeGorevi) return;
          await this.arcadeCagriyiKos(gorev);
        })();
        break;
      }
      case 'arcade-locked': {
        const gorev = ++this.arcadeGorevi;
        this.arcadeKilidiKos(gorev);
        break;
      }
      default:
        break;
    }
  }

  private ilerleEger(from: SkVurus, to: SkVurus) {
    if (this.d.vurus !== from) return;
    this.gec(to);
  }

  private sonra(ms: number, is: (a: UyanisAkisi) => void) {
    this.zamanlayici.sonra(ms, () => {
      if (!this.sokuldu) is(this);
    });
  }

  private yayMerkez(tur: ParcacikTuru, sayi: number, guc: number) {
    const r = this.klavyeCercevesi;
    if (r.w <= 0) return;
    this.b.yay(tur, { x: r.x + r.w / 2, y: r.y + r.h / 2 }, sayi, guc);
  }
}

/** Ürünün varsayılan saati ve uykusu. */
export const urunSaati: Saat = sistemSaati;
export const urunUykusu = (ms: number) => new Promise<void>(c => setTimeout(c, ms));
