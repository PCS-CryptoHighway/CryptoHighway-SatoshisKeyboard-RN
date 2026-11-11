/**
 * X114-D4-5 · LFA vuruş kutusu (iOS `RealTimeService` LFA Tap Outbox, Plan §61 · 20.35 · 20.36 · 20.40).
 */
import { KUTU, LfaKutusu, type LfaVurusMesaji } from '../lfaKutusu';
import type { WSMessageOut } from '../../../providers/WebSocketProvider/types';

const kur = (acik = false) => {
  let saat = 1_000_000;
  let bagli = acik;
  let gonderimHatasi = false;
  const giden: { ts: number; an: number; action: string }[] = [];
  const isler: { ne: number; is: () => void; id: number }[] = [];
  let sira = 0;
  const kutu = new LfaKutusu({
    simdi: () => saat,
    zamanla: (is, ms) => {
      const id = ++sira;
      isler.push({ ne: saat + ms, is, id });
      return id;
    },
    iptal: t => {
      const i = isler.findIndex(x => x.id === t);
      if (i >= 0) isler.splice(i, 1);
    },
    gonder: (m: WSMessageOut) => {
      if (!bagli || gonderimHatasi) return false;
      const p = (m as LfaVurusMesaji).payload;
      giden.push({ ts: p.timestamp, an: saat, action: p.action });
      return true;
    },
    bagliMi: () => bagli,
  });
  const ilerle = (ms: number) => {
    const hedef = saat + ms;
    for (;;) {
      isler.sort((a, b) => a.ne - b.ne || a.id - b.id);
      const s = isler[0];
      if (!s || s.ne > hedef) break;
      isler.shift();
      saat = s.ne;
      s.is();
    }
    saat = hedef;
  };
  return {
    kutu,
    giden,
    ilerle,
    saat: () => saat,
    ac: () => {
      bagli = true;
      kutu.baglandi();
    },
    kes: () => {
      bagli = false;
    },
    hata: (v: boolean) => {
      gonderimHatasi = v;
    },
    bekleyenIs: () => isler.length,
  };
};

test('iOS sabitleri: tavan 240 · yaş 25 sn · aralık [12, 400] ms', () => {
  expect(KUTU).toEqual({ tavan: 240, azamiYasMs: 25_000, aralikTabanMs: 12, aralikTavanMs: 400 });
});

test('bağlıyken vuruş hemen gider; zaman damgası vuruş anı', () => {
  const k = kur(true);
  k.kutu.vurus('Normal');
  expect(k.giden).toEqual([{ ts: 1_000_000, an: 1_000_000, action: 'Normal' }]);
  expect(k.kutu.bekleyen).toBe(0);
});

test('kopukken vuruş ATILMAZ, kuyruğa girer; bağlantı gelince akar', () => {
  const k = kur(false);
  k.kutu.vurus('Normal');
  k.ilerle(100);
  k.kutu.vurus('Dash');
  expect(k.giden).toEqual([]);
  expect(k.kutu.bekleyen).toBe(2);
  k.ac();
  expect(k.giden.map(g => g.action)).toEqual(['Normal']);
  k.ilerle(99);
  expect(k.giden).toHaveLength(1);
  k.ilerle(1);
  expect(k.giden.map(g => [g.action, g.ts])).toEqual([
    ['Normal', 1_000_000],
    ['Dash', 1_000_100],
  ]); // damga tazelenmedi
  expect(k.kutu.bekleyen).toBe(0);
});

test('tavan 240: aşılırsa EN ESKİ düşer, son hareketler kalır', () => {
  const k = kur(false);
  for (let i = 0; i < 250; i++) {
    k.kutu.vurus('Normal');
    k.ilerle(10);
  }
  expect(k.kutu.bekleyen).toBe(240);
  k.ac();
  expect(k.giden[0].ts).toBe(1_000_000 + 10 * 10);
});

test('insan temposu: aralık korunur, 12 ms altı 12, 400 ms üstü 400', () => {
  const k = kur(false);
  k.kutu.vurus('Normal');
  k.ilerle(3);
  k.kutu.vurus('Normal');
  k.ilerle(50);
  k.kutu.vurus('Normal');
  k.ilerle(2000);
  k.kutu.vurus('Normal');
  k.ac();
  const t0 = k.saat();
  k.ilerle(5000);
  expect(k.giden.map(g => g.an - t0)).toEqual([0, 12, 12 + 50, 12 + 50 + 400]);
});

test('25 sn yaş: eski vuruşlar elenir ve oyuncuya BİR kez söylenir; sınır dahil', () => {
  const k = kur(false);
  const duyulan: number[] = [];
  k.kutu.dusenDinle(n => duyulan.push(n));
  k.kutu.vurus('Normal'); // 1_000_000
  k.kutu.vurus('Normal');
  k.ilerle(1);
  k.kutu.vurus('Dash'); // 1_000_001
  k.ilerle(25_000); // ilk ikisi 25_001 ms, Dash tam 25_000 ms
  k.ac();
  expect(duyulan).toEqual([2]);
  expect(k.giden.map(g => g.action)).toEqual(['Dash']);
  expect(k.kutu.sayaclariAlVeSifirla()).toEqual({ akan: 1, dusen: 2 });
  expect(k.kutu.sayaclariAlVeSifirla()).toEqual({ akan: 0, dusen: 0 });
});

test('düşüş yoksa söylenmez (sıfır kayıpta söz gürültüdür)', () => {
  const k = kur(false);
  const duyulan: number[] = [];
  k.kutu.dusenDinle(n => duyulan.push(n));
  k.kutu.vurus('Normal');
  k.ilerle(1000);
  k.ac();
  expect(duyulan).toEqual([]);
});

test('akış sürerken kopma: kalanlar kuyruğun BAŞINA döner, sıra korunur; yeniden bağlanınca devam', () => {
  const k = kur(false);
  for (const a of ['Normal', 'Dash', 'Onegetsu', 'Ultimate'] as const) {
    k.kutu.vurus(a);
    k.ilerle(100);
  }
  k.ac();
  k.ilerle(100); // Normal, Dash gitti
  k.kes();
  k.kutu.vurus('Omegatsu'); // kopukken yeni vuruş arkaya
  k.ilerle(100); // sıradaki zamanlayıcı kopuk buldu → başa döndü
  expect(k.giden.map(g => g.action)).toEqual(['Normal', 'Dash']);
  expect(k.kutu.bekleyen).toBe(3);
  k.ac();
  k.ilerle(2000);
  expect(k.giden.map(g => g.action)).toEqual(['Normal', 'Dash', 'Onegetsu', 'Ultimate', 'Omegatsu']);
});

test('gönderim başarısız (soket yazamadı): vuruş kaybolmaz, başa döner', () => {
  const k = kur(true);
  k.hata(true);
  k.kutu.vurus('Normal');
  expect(k.giden).toEqual([]);
  expect(k.kutu.bekleyen).toBe(1);
  k.hata(false);
  k.kutu.vurus('Dash'); // önce kuyruk boşalır, sonra canlı
  expect(k.giden.map(g => g.action)).toEqual(['Normal', 'Dash']);
});

test('canlı vuruş akışı beklemez', () => {
  const k = kur(false);
  for (let i = 0; i < 3; i++) {
    k.kutu.vurus('Normal');
    k.ilerle(300);
  }
  k.ac();
  k.kutu.vurus('Dash');
  expect(k.giden.map(g => g.action)).toEqual(['Normal', 'Dash']);
  k.ilerle(1000);
  expect(k.giden.map(g => g.action)).toEqual(['Normal', 'Dash', 'Normal', 'Normal']);
});

test('kapat: bekleyen akış zamanlayıcısı iptal', () => {
  const k = kur(false);
  k.kutu.vurus('Normal');
  k.ilerle(100);
  k.kutu.vurus('Normal');
  k.ac();
  expect(k.bekleyenIs()).toBe(1);
  k.kutu.kapat();
  expect(k.bekleyenIs()).toBe(0);
});
