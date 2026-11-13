/**
 * R-B (Blok 573) · Train grafiği — iOS `SKTrainGrafigi` (+Dikey · +Isaret) eşi.
 *
 *  I  iOS'A ÇİVİLİ (`git show SK_IOS_REF`): `sk_train_grafik_544_guard.py` D tabloları (aralık · mum · tik · konum ·
 *     kırp · renk) ve `olcek_kapsam_544b_guard.py` VAKALAR/TABANLAR iOS'un elle yazılmış beklenenleriyle; sayılar
 *     (40 mum · 240 · 32 · 8 · 18 · 7 · [3,3] · 0,25 sn · 0,6 · 0,92 · hacim 0,8/0,1/0,25 · 0,9/0,45 · geri çekilme 1/30)
 *     ve motor seçenekleri (log eksen · kenar kilidi · fiyat ekseni sürüklemesi kapalı · dikey sürükleme sayfanın)
 *     iOS kaynağından okunur; yükleme notu anahtarları iOS `SKTerminalHatasi.metinAnahtari`.
 *  S  `sayfa.ts › KATMAN_JS` (WebView'de koşan) ≡ `sunum.ts` aynı vektörlerde.
 *  P  SAYFA sahte LWC ile koşar: bant dolgusu/kırpma/ekran dışı etiketi · son-n-mum ve bar başlangıcı · nokta ·
 *     ▲/▼ çizgi etiketinden kaçış · dikey + karar noktası · ölçek bildirimi · çizgi farkı + ölçek kapsamı ·
 *     hacim rengi + ortalama · OFFLINE renk · fiyat/ping cevabı.
 *  B  BİLEŞEN: kuruluş sırası · 40 mum isteği · `IV` yoksa istek yok · 503/401/429 notları ve geri çekilme ·
 *     tik güncelle/yeni mum + yeniden istek · OFFLINE satırı EN+TR + soluk örtü · çevirici · odak dışı besleme yok.
 *
 * SPIKE (R4, 2026-11-13): sayfa içi yerleşim süresi gerçek LWC 4.0.0 ile `D4-kare/573/spike-tarayici.tsv` (masaüstü
 * Chrome; 5 katman p99 0,3 ms · 40 katman p99 0,6 ms); köprü turu ve Android WebView süresi emülatörde — DURUM.md 573.
 */
import React from 'react';
import { spawnSync } from 'child_process';
import TestRenderer, { act, type ReactTestRenderer } from 'react-test-renderer';
import { StyleSheet } from 'react-native';
import {
  kosulluBlok,
  kardesKaynak,
} from '../../../../../tools/jest/kardesDepo';

jest.mock('i18next', () => ({ language: 'en' }));
jest.mock('../../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({
    durum: mockSoket,
    isConnected: mockSoket === 'acik',
    subscribeMessages: () => () => {},
    sendMessage: () => {},
  }),
}));
const mockKlines = jest.fn();
const mockMark = jest.fn();
jest.mock('../../../piyasa/servis', () => ({
  piyasaServisi: {
    klines: (...a: unknown[]) => mockKlines(...a),
    markKlines: (...a: unknown[]) => mockMark(...a),
  },
}));
let mockSoket = 'acik';

import i18next from 'i18next';
import * as S from '../grafik/sunum';
import { KATMAN_JS, OLCEK_JS, TRAIN_SAYFASI } from '../grafik/sayfa';
import { komut, mesajCoz, TrainGrafikCevirici } from '../grafik/kopru';
import { TrainGrafigi } from '../grafik/TrainGrafigi';
import { DIL_TABLOSU } from '../dil';
import { beslemeSaati } from '../../../terminal/besleme';
import { fiyatDeposu } from '../../../../providers/Price/fiyatDeposu';

const IOS = kardesKaynak('IOS');
const iosVar =
  spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const iosOku = (yol: string) =>
  spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:${yol}`], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  }).stdout;
const UYG = 'CryptoHighway/';

/** iOS nöbetinin elle yazılmış tablosu: `bas`…`son` arasındaki Python sabitleri koşulur, istenen adlar JSON döner. */
const pyTablo = (
  yol: string,
  bas: string,
  son: string,
  adlar: string[],
): Record<string, unknown> => {
  const k = iosOku(yol);
  const i = k.indexOf(bas);
  const j = k.indexOf(son, i);
  if (i < 0 || j < 0)
    throw new Error(`${yol}: tablo sınırı yok (${bas} … ${son})`);
  const py = `from __future__ import annotations\n${k.slice(
    i,
    j,
  )}\nimport json\nprint(json.dumps({${adlar
    .map(a => `"${a}": ${a}`)
    .join(', ')}}))`;
  const r = spawnSync('python3', ['-I', '-c', py], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`${yol}: python ${r.stderr}`);
  return JSON.parse(r.stdout);
};

/** iOS kaynağında tek sayı: düzenin ilk grubu. */
const iosSayi = (kaynak: string, desen: RegExp): number[] => {
  const m = kaynak.match(desen);
  if (!m) throw new Error(`iOS'ta yok: ${desen}`);
  return m.slice(1).map(Number);
};

// eslint-disable-next-line no-new-func
const KJS = new Function(`return (${KATMAN_JS});`)() as Record<
  string,
  (...a: never[]) => unknown
>;
const kjs = (ad: string, ...a: unknown[]) =>
  (KJS[ad] as (...x: unknown[]) => unknown)(...a);

const dizi = (m: S.Mum) => [
  m.acilis,
  m.open,
  m.high,
  m.low,
  m.close,
  m.hacim,
  m.kapanis,
];

// ═══ I · iOS'a çivili ═══════════════════════════════════════════════════════

kosulluBlok(iosVar, 'IOS')('I · iOS kaynağı ve nöbet tabloları', () => {
  const GR = iosOku(`${UYG}SK/Train/SKTrainGrafigi.swift`);
  const DIKEY = iosOku(`${UYG}SK/Train/SKTrainGrafigi+Dikey.swift`);
  const ISARET = iosOku(`${UYG}SK/Train/SKTrainGrafigi+Isaret.swift`);
  const CHART = iosOku(`${UYG}NewComponents/Crypto/TradingChart.swift`);
  const FIYAT = iosOku(`${UYG}SK/Terminal/SKFiyatGrafigi.swift`);
  const WS = iosOku(`${UYG}Service/RealTime/WSGeriCekilme.swift`);
  const HATA = iosOku(`${UYG}SK/Terminal/SKTerminalServisi.swift`);

  it('I1 544 D tablosu: aralikSaniye · aralik · mum · tik · konum+kirp · renkler (iOS beklenenleri)', () => {
    const T = pyTablo(
      'tools/numbers/sk_train_grafik_544_guard.py',
      '# ── D · elle beklenen tablo',
      '# ── V ·',
      [
        'SANIYE',
        'SANIYE_BEKLENEN',
        'ARALIK',
        'ARALIK_BEKLENEN',
        'MUM',
        'MUM_BEKLENEN',
        'TIK',
        'TIK_BEKLENEN',
        'KONUM',
        'KONUM_BEKLENEN',
        'RENK',
        'RENK_BEKLENEN',
      ],
    ) as Record<string, any[]>;
    expect(T.SANIYE.length).toBeGreaterThan(5);
    expect(T.SANIYE.map((s: string) => S.aralikSaniye(s))).toStrictEqual(
      T.SANIYE_BEKLENEN,
    );
    expect(T.ARALIK.map((s: string | null) => S.aralik(s))).toStrictEqual(
      T.ARALIK_BEKLENEN,
    );
    expect(
      T.MUM.map((a: number[]) => {
        const m = S.mum({
          openTime: a[0],
          open: a[1],
          high: a[2],
          low: a[3],
          close: a[4],
          volume: a[5],
          closeTime: a[6],
        });
        return m ? dizi(m) : null;
      }),
    ).toStrictEqual(T.MUM_BEKLENEN);
    const mumDan = (a: number[] | null): S.Mum | null =>
      a
        ? {
            acilis: a[0],
            open: a[1],
            high: a[2],
            low: a[3],
            close: a[4],
            hacim: a[5],
            kapanis: a[6],
          }
        : null;
    expect(
      T.TIK.map(
        (t: {
          son: number[] | null;
          fiyat: number;
          simdi: number;
          aralik: number;
        }) => {
          const s = S.tik(mumDan(t.son), t.fiyat, t.simdi, t.aralik);
          return s.tur === 'yok'
            ? ['yok']
            : [s.tur === 'guncelle' ? 'guncelle' : 'yeni', dizi(s.mum)];
        },
      ),
    ).toStrictEqual(T.TIK_BEKLENEN);
    expect(
      T.KONUM.map(([y1, y2, h]: number[]) => {
        const k = S.konum(y1, y2);
        const kes = S.kirp(k, h);
        return [k.y, k.yukseklik, kes ? [kes.y, kes.yukseklik] : null];
      }),
    ).toStrictEqual(T.KONUM_BEKLENEN);
    expect(
      T.RENK.map((c: boolean) => Object.values(S.renkler(c, 'V', 'Z', 'S'))),
    ).toStrictEqual(T.RENK_BEKLENEN);
  });

  it('I2 544-b ölçek kapsamı: VAKALAR aralığı + TABANLAR üzerinde iOS betiğiyle aynı sonuç', () => {
    const T = pyTablo(
      'tools/numbers/olcek_kapsam_544b_guard.py',
      'VAKALAR:',
      '\ndef ',
      ['VAKALAR', 'TABANLAR'],
    ) as {
      VAKALAR: [string[], number[] | null][];
      TABANLAR: unknown[];
    };
    const sayiCoz = (s: string) =>
      ((
        { nan: NaN, inf: Infinity, '-inf': -Infinity } as Record<string, number>
      )[s] ?? Number(s));
    for (const [girdi, bek] of T.VAKALAR) {
      const r = S.olcekAraligi(girdi.map(sayiCoz));
      expect(r ? [r.alt, r.ust] : null).toStrictEqual(bek);
    }
    // iOS `SKOlcekKapsami.betik` metni kaynaktan: üç dize birleşir, `\(aralik.alt)` / `\(aralik.ust)` yerine sayı.
    const govde = CHART.slice(
      CHART.indexOf('static func betik('),
      CHART.indexOf('// OLCEK-KAPSAM-SAF:SON'),
    );
    const parcalar = [...govde.matchAll(/"((?:[^"\\]|\\.)*)"/g)]
      .map(m => m[1])
      .filter(p => p.includes('function') || p.includes('priceRange'));
    const ozdes = CHART.match(/static let ozdes = "([^"]+)"/)![1];
    const iosBetik = (r: { alt: number; ust: number } | null) =>
      r === null
        ? ozdes
        : parcalar
            .join('')
            .replace('\\(aralik.alt)', String(r.alt))
            .replace('\\(aralik.ust)', String(r.ust));
    // eslint-disable-next-line no-new-func
    const bizim = new Function(`return (${OLCEK_JS});`)() as (
      r: { alt: number; ust: number } | null,
    ) => (b: () => unknown) => unknown;
    for (const [girdi] of T.VAKALAR) {
      const r = S.olcekAraligi(girdi.map(sayiCoz));
      // eslint-disable-next-line no-new-func
      const ios = new Function(`return (${iosBetik(r)});`)() as (
        b: () => unknown,
      ) => unknown;
      for (const taban of T.TABANLAR) {
        const kopya = () => JSON.parse(JSON.stringify(taban ?? null));
        expect(bizim(r)(kopya)).toStrictEqual(ios(kopya));
      }
    }
  });

  it('I3 sayılar iOS kaynağından', () => {
    expect(iosSayi(GR, /static let mumSayisi = (\d+)/)).toStrictEqual([
      S.MUM_SAYISI,
    ]);
    expect(
      iosSayi(GR, /zamanEkseniPayi: CGFloat = normalizeHeight\((\d+)\)/),
    ).toStrictEqual([S.ZAMAN_EKSENI_PAYI]);
    expect(
      iosSayi(GR, /grafik\s*\.frame\(height: normalize\((\d+)\)\)/),
    ).toStrictEqual([S.GRAFIK_YUKSEKLIGI]);
    expect(
      iosSayi(
        GR,
        /Circle\(\)\s*\.fill\(Color\(hex: n\.renkHex\)\)\s*\.frame\(width: (\d+), height: (\d+)\)/,
      ),
    ).toStrictEqual([S.NOKTA_CAPI, S.NOKTA_CAPI]);
    expect(
      iosSayi(GR, /\.padding\(\.leading, normalizeWidth\((\d+)\)\)/),
    ).toStrictEqual([4]);
    expect(GR).toContain('.padding(.top, RDLOlcu.yogunKartIcBosluk)');
    expect(
      iosSayi(ISARET, /static let etiketYuksekligi: CGFloat = (\d+)/),
    ).toStrictEqual([S.CIZGI_ETIKETI]);
    expect(iosSayi(ISARET, /static let pay: CGFloat = (\d+)/)).toStrictEqual([
      S.ISARET_PAYI,
    ]);
    expect(
      iosSayi(DIKEY, /StrokeStyle\(lineWidth: (\d+), dash: \[(\d+), (\d+)\]\)/),
    ).toStrictEqual([S.DIKEY_KALINLIK, ...S.DIKEY_KESIK]);
    expect(
      iosSayi(DIKEY, /\.frame\(width: (\d+), height: (\d+)\)/),
    ).toStrictEqual([S.NOKTA_CAPI, S.NOKTA_CAPI]);
    expect(
      iosSayi(FIYAT, /static let tikAraligi: TimeInterval = ([\d.]+)/),
    ).toStrictEqual([S.TIK_ARALIGI_MS / 1000]);
    expect(
      iosSayi(FIYAT, /static let solukGorunurluk = ([\d.]+)/),
    ).toStrictEqual([S.SOLUK_GORUNURLUK]);
    expect(
      iosSayi(FIYAT, /Color\.rdlZemin\.opacity\(([\d.]+)\), in: Capsule\(\)/),
    ).toStrictEqual([S.SATIR_ZEMINI]);
    expect(
      iosSayi(
        FIYAT,
        /rdlTusIcBoslugu\(\.satirMetni, (\d+)\)\s*\.padding\(\.vertical, normalizeHeight\((\d+)\)\)/,
      ),
    ).toStrictEqual([8, 4]);
    expect(
      iosSayi(CHART, /rgba\(hex: dusukHex, alpha: ([\d.]+)\)/),
    ).toStrictEqual([S.HACIM_DUSUK_ALFA]);
    expect(
      iosSayi(CHART, /rgba\(hex: yuksekHex, alpha: ([\d.]+)\)/),
    ).toStrictEqual([S.HACIM_YUKSEK_ALFA]);
    expect(
      iosSayi(
        CHART,
        /hacimOlcegi\)\)\s*\.applyOptions\(options: LCPriceScaleOpts\(scaleMargins: PriceScaleMargins\(top: ([\d.]+), bottom: ([\d.]+)\)\)\)\s*chart\.priceScale\(priceScaleId: Self\.jsDizesi\(Self\.sagOlcek\)\)\s*\.applyOptions\(options: LCPriceScaleOpts\(scaleMargins: PriceScaleMargins\(top: ([\d.]+), bottom: ([\d.]+)\)/,
      ),
    ).toStrictEqual([
      S.HACIM_OLCEGI.ust,
      S.HACIM_OLCEGI.alt,
      S.ANA_OLCEK_HACIMLI.ust,
      S.ANA_OLCEK_HACIMLI.alt,
    ]);
    expect(iosSayi(WS, /static let tavan: TimeInterval = (\d+)/)).toStrictEqual(
      [S.GERI_CEKILME.tavan],
    );
    expect(iosSayi(WS, /static let taban: TimeInterval = (\d+)/)).toStrictEqual(
      [S.GERI_CEKILME.taban],
    );
    expect(WS).toContain('let us = Double(min(n - 1, 20))');
  });

  it('I4 motor seçenekleri iOS TradingChart + SKTrainGrafigi ile aynı (sayfada eşi var)', () => {
    const cifti: Array<[string, string]> = [
      ['mode: .logarithmic', 'mode:LC.PriceScaleMode.Logarithmic'],
      [
        'fixLeftEdge: true, fixRightEdge: true',
        'fixLeftEdge:true,fixRightEdge:true',
      ],
      [
        'AxisPressedMouseMoveOptions(time: true, price: fiyatEkseniOlceklenir)',
        'axisPressedMouseMove:{time:true,price:false}',
      ],
      [
        'HandleScrollOptions.Options(vertTouchDrag: false)',
        'handleScroll:{vertTouchDrag:false}',
      ],
      [
        'wickVisible: true,\n                    borderVisible: false,',
        'wickVisible:true,borderVisible:false',
      ],
      [
        'color: ChartColor(rawValue: hex), lineWidth: .two',
        'addLineSeries({color:renk.yukselen,lineWidth:2',
      ],
      [
        'lastValueVisible: false,\n                priceScaleId: Self.hacimOlcegi,\n                priceLineVisible: false,\n                priceFormat: .builtIn(BuiltInPriceFormat(type: .volume',
        "lastValueVisible:false,priceScaleId:'hacim',priceLineVisible:false,priceFormat:{type:'volume'}",
      ],
      [
        'lineWidth: .one, lineStyle: .dashed,\n                    lineVisible: true, axisLabelVisible: false, title: h.ortalamaBaslik',
        'lineWidth:1,lineStyle:2,lineVisible:true,axisLabelVisible:false,title:a.hacim.baslik',
      ],
      ['chartRef?.timeScale().fitContent()', 'chart.timeScale().fitContent()'],
    ];
    for (const [ios, rn] of cifti) {
      expect(CHART).toContain(ios);
      expect(TRAIN_SAYFASI).toContain(rn);
    }
    expect(GR).toContain('fiyatEkseniOlceklenir: false');
    expect(GR).toContain('dusukHex: SKTemaHex.soluk, ortalama: ortalamaHacim');
    expect(GR).toContain(
      'ortalamaHex: cevrimdisi ? renk.yukselen : SKTemaHex.amber',
    );
    expect(GR).toContain('AppLocale.t("sk.train.etiket.ortalama"');
    expect(GR).toContain('limit: mumSayisi, baslangicMs: baslangicMs');
    expect(GR).toContain(
      'if mumlar.count > mumSayisi { mumlar.removeFirst(mumlar.count - mumSayisi) }',
    );
  });

  it('I5 yükleme notu: iOS sınıflaması + metin anahtarları; anahtarlar Train tablosunda EN+TR', () => {
    for (const satir of [
      'case (409, "ACCOUNT_REQUIRED"), (401, _): return .hesapGerekli',
      'case (503, _): return .kaynakYok',
      'case (404, _): return .modulKapali',
      'case (429, _): return .sinirli',
      'case (400...499, _): return .istekReddi',
      'default: return .ulasilamadi',
    ]) {
      expect(HATA).toContain(satir);
    }
    for (const [tur, anahtar] of Object.entries(S.NOT_ANAHTARI)) {
      expect(HATA).toContain(`case .${tur}: return "${anahtar}"`);
      expect(DIL_TABLOSU.en[anahtar]).toBeTruthy();
      expect(DIL_TABLOSU.tr[anahtar]).toBeTruthy();
    }
    expect(GR).toContain(
      'return not == .hesapGerekli || not == .istekReddi ? .kalici : .hata',
    );
    for (const k of [
      'sk.terminal.grafik.bekliyor',
      'sk.terminal.grafik.cizimYok',
      'sk.terminal.grafik.canliYok',
    ]) {
      expect(FIYAT).toContain(`"${k}"`);
      expect(DIL_TABLOSU.tr[k]).toBeTruthy();
    }
  });

  it('I6 katman formülleri iOS metniyle', () => {
    expect(GR).toContain(
      'return yLo + (log(p) - log(lo)) / (log(hi) - log(lo)) * (yHi - yLo)',
    );
    expect(GR).toContain('bas[b.id] = max(0, (x0 + x1) / 2)');
    expect(GR).toContain(
      'let m = b.baslangicSn.flatMap { SKTrainIsaretSunum.barMumlari(bar: $0, acilislar: acilislar) }\n                ?? b.sonMumSayisi.flatMap',
    );
    expect(GR).toContain(
      '.frame(width: max(0, geo.size.width - eksenGenisligi - bx), height: kes.yukseklik)',
    );
    expect(GR).toContain(
      'let alan = max(0, geo.size.height - Self.zamanEkseniPayi)',
    );
    expect(DIKEY).toContain(
      'let acilis = (d.zamanSn / d.aralikSn).rounded(.down) * d.aralikSn',
    );
    expect(DIKEY).toContain(
      'let x = x1.map { x0 + ($0 - x0) * CGFloat(kesir) } ?? x0',
    );
    expect(DIKEY).toContain(
      'if let k = konumlar[d.id], k.x >= 0, k.x <= geo.size.width',
    );
    expect(ISARET).toContain('let yari = etiket / 2 + pay / 2');
    expect(ISARET).toContain(
      'guard son > 0, acilislar.count >= son else { return nil }',
    );
  });
});

// ═══ S · sayfa JS ≡ sunum.ts ════════════════════════════════════════════════

describe('S · KATMAN_JS (WebView) ≡ sunum.ts', () => {
  const ACILIS = [900, 1800, 2700, 3600, 4500];
  it('S1 konum · kırp · ekran dışı', () => {
    for (const [y1, y2, h] of [
      [100, 40, 240],
      [10, -30, 240],
      [300, 260, 240],
      [50, 50, 240],
      [230, 250, 240],
      [-50, -10, 240],
      [5, 9, 0],
    ]) {
      const k = S.konum(y1, y2);
      expect(kjs('konum', y1, y2)).toStrictEqual(k);
      expect(kjs('kirp', k, h)).toStrictEqual(S.kirp(k, h));
      expect(kjs('ekranDisi', k, h)).toStrictEqual(S.ekranDisi(k, h));
    }
  });
  it('S2 işaret fiyatı · başlangıç mumları · bar mumları · işaret y', () => {
    const mumlar = ACILIS.map((a, i) => ({
      acilis: a,
      high: 100 + i,
      low: 90 - i,
    }));
    for (const [z, yukari] of [
      [1800, true],
      [1800, false],
      [999, true],
    ] as const) {
      expect(kjs('isaretFiyati', z, yukari, mumlar)).toStrictEqual(
        S.isaretFiyati(z, yukari, mumlar),
      );
    }
    for (const n of [0, 1, 3, 5, 6, -1])
      expect(kjs('baslangicMumlari', n, ACILIS)).toStrictEqual(
        S.baslangicMumlari(n, ACILIS),
      );
    for (const b of [900, 2700, 4500, 5000])
      expect(kjs('barMumlari', b, ACILIS)).toStrictEqual(
        S.barMumlari(b, ACILIS),
      );
    for (const [uc, yukari, cizgiler] of [
      [100, true, []],
      [100, true, [92]],
      [100, false, [108, 121]],
      [100, true, [92, 79, 66]],
      [50, false, [10]],
    ] as const) {
      expect(kjs('isaretY', uc, yukari, 8, cizgiler, 18)).toStrictEqual(
        S.isaretY(uc, yukari, 8, cizgiler, 18),
      );
    }
  });
  it('S3 dikey açılış/x · ölçek aralığı · hacim kıyası', () => {
    for (const [z, s] of [
      [1000, 900],
      [1800, 900],
      [0, 0],
      [1234.5, 300],
    ])
      expect(kjs('dikeyAcilis', z, s)).toStrictEqual(S.dikeyAcilis(z, s));
    for (const [x0, x1, k] of [
      [10, 20, 0.5],
      [10, null, 0.5],
      [10, 20, 0],
    ] as const)
      expect(kjs('dikeyX', x0, x1, k)).toStrictEqual(S.dikeyX(x0, x1, k));
    for (const f of [[], [77.6], [0, -5, NaN, Infinity], [0, 80.1, NaN, 79.9]])
      expect(kjs('olcekAraligi', f)).toStrictEqual(S.olcekAraligi(f));
    for (const [v, o] of [
      [5, 4],
      [4, 4],
      [3, null],
    ] as const)
      expect(kjs('hacimYuksek', v, o)).toBe(S.hacimYuksek(v, o));
  });
});

// ═══ Saf sunum (iOS tablosu olmayan dallar, iOS metninden elle) ═══════════

describe('sunum · elle tablolar', () => {
  it('isaretY: ▲ fitilin pay üstü; etiketin içine düşerse etiketin dışına (tekrar sınanır)', () => {
    expect(S.isaretY(100, true, 8, [], 18)).toBe(92);
    expect(S.isaretY(100, false, 8, [], 18)).toBe(108);
    // yarı = 18/2 + 8/2 = 13: 92 çizgi 95'e 3 uzak → 95 − 13 = 82; 82 çizgi 70'e 12 uzak → 70 − 13 = 57.
    expect(S.isaretY(100, true, 8, [95, 70], 18)).toBe(57);
    expect(S.isaretY(100, false, 8, [110], 18)).toBe(123);
  });
  it('başlangıç ve bar mumları; eksikte null, ilk mumda önceki yok', () => {
    expect(S.baslangicMumlari(2, [1, 2, 3])).toStrictEqual({
      ilk: 2,
      onceki: 1,
    });
    expect(S.baslangicMumlari(3, [1, 2, 3])).toStrictEqual({
      ilk: 1,
      onceki: null,
    });
    expect(S.baslangicMumlari(4, [1, 2, 3])).toBeNull();
    expect(S.baslangicMumlari(0, [1, 2, 3])).toBeNull();
    expect(S.barMumlari(3, [1, 2, 3])).toStrictEqual({ ilk: 3, onceki: 2 });
    expect(S.barMumlari(9, [1, 2, 3])).toBeNull();
  });
  it('ekranDisi: tümüyle üstte ↑, altta ↓; kısmen içeride yok', () => {
    expect(S.ekranDisi({ y: -40, yukseklik: 40 }, 208)).toBe('ust');
    expect(S.ekranDisi({ y: 208, yukseklik: 10 }, 208)).toBe('alt');
    expect(S.ekranDisi({ y: -40, yukseklik: 41 }, 208)).toBeNull();
    expect(S.ekranDisi({ y: 0, yukseklik: 1 }, 0)).toBeNull();
  });
  it('logAra / logFiyat: log eksende uçlardan; ikisi birbirinin tersi', () => {
    expect(S.logAra(100, 100, 200, 400, 0)).toBe(200);
    expect(S.logAra(200, 100, 200, 400, 0)).toBeCloseTo(100, 10);
    expect(S.logAra(150, 100, 200, 100, 200)).toBeNull();
    expect(S.logAra(100, 100, 200, 100, 200)).toBe(200);
    expect(S.logAra(-1, 100, 200, 400, 0)).toBeNull();
    for (const y of [0, 37.5, 100, 200])
      expect(
        S.logAra(S.logFiyat(y, 100, 200, 400, 0)!, 100, 200, 400, 0),
      ).toBeCloseTo(y, 9);
    expect(S.logFiyat(10, 100, 200, 100, 0)).toBeNull();
  });
  it('geri çekilme: 1·2·4·8·16·30 sn, yarısı rastgele; 429 tavan; dolu/kalıcı durur', () => {
    expect(
      [1, 2, 3, 4, 5, 6, 7, 40].map(d => S.gecikme(d, false, 1)),
    ).toStrictEqual([1, 2, 4, 8, 16, 30, 30, 30]);
    expect(S.gecikme(3, false, 0)).toBe(2);
    expect(S.gecikme(1, true, 0)).toBe(15);
    expect(S.gecikme(1, false, NaN)).toBe(0.5);
    expect(S.gecikme(1, false, 7)).toBe(1);
    expect(
      (['dolu', 'kalici', 'bos', 'hata', 'sinirli'] as const).map(
        S.yenidenSorulur,
      ),
    ).toStrictEqual([false, false, true, true, true]);
  });
  it('not sınıflama: iOS sırası; hesap ve 4xx kalıcı, 429 sınırlı', () => {
    const t = (tur: string, durum?: number) => S.notSinifla({ tur, durum });
    expect(t('hesapGerekli', 409)).toBe('hesapGerekli');
    expect(t('x', 401)).toBe('hesapGerekli');
    expect(t('ulasilamadi', 503)).toBe('kaynakYok');
    expect(t('modulKapali', 404)).toBe('modulKapali');
    expect(t('sinirli', 429)).toBe('sinirli');
    expect(t('istekReddi', 400)).toBe('istekReddi');
    expect(t('istekReddi', 499)).toBe('istekReddi');
    expect(t('ulasilamadi', 500)).toBe('ulasilamadi');
    expect(t('ulasilamadi')).toBe('ulasilamadi');
    expect(S.notSinifla(new Error('x'))).toBe('ulasilamadi');
    expect(
      (
        [
          'hesapGerekli',
          'istekReddi',
          'sinirli',
          'kaynakYok',
          'ulasilamadi',
          'modulKapali',
        ] as const
      ).map(S.notSonucu),
    ).toStrictEqual(['kalici', 'kalici', 'sinirli', 'hata', 'hata', 'hata']);
  });
  it('sembol geçişi: yüklenen anahtar şimdiki değilse mum yok', () => {
    expect(S.sembolGecisi([1, 2], 'BTC|15m', 'BTC|15m')).toStrictEqual([1, 2]);
    expect(S.sembolGecisi([1, 2], 'BTC|15m', 'ETH|15m')).toStrictEqual([]);
  });
});

// ═══ Köprü ═════════════════════════════════════════════════════════════════

describe('köprü', () => {
  it('komut: JSON argüman, </ kaçışı, sonda true', () => {
    expect(komut('fiyat', 3, 120.5)).toBe(
      'window.skTrain&&window.skTrain.fiyat(3,120.5); true;',
    );
    expect(komut('katman', { a: '</script>' })).toContain('<\\/script>');
    expect(komut('veri', undefined)).toContain('veri(null)');
  });
  it('mesajCoz: şekli tutmayan null', () => {
    expect(mesajCoz('{"type":"hazir","surum":"4.0.0"}')).toStrictEqual({
      type: 'hazir',
      surum: '4.0.0',
    });
    expect(
      mesajCoz(
        '{"type":"olcek","pUst":101,"pAlt":99,"alan":208,"w":300,"h":240}',
      ),
    ).toMatchObject({ type: 'olcek', alan: 208 });
    expect(
      mesajCoz(
        '{"type":"olcek","pUst":101,"pAlt":99,"alan":"x","w":300,"h":240}',
      ),
    ).toBeNull();
    expect(mesajCoz('{"type":"fiyat","id":1,"fiyat":null}')).toStrictEqual({
      type: 'fiyat',
      id: 1,
      fiyat: null,
    });
    expect(mesajCoz('{"type":"pong"}')).toBeNull();
    expect(mesajCoz('{"type":"bilinmez"}')).toBeNull();
    expect(mesajCoz('bozuk')).toBeNull();
    expect(mesajCoz('null')).toBeNull();
  });
  it('çevirici: köprüsüz fiyat ölçeğin iki ucundan; alan dışı ve ölçeksiz null; fiyatSor tek tur', async () => {
    const c = new TrainGrafikCevirici();
    expect(c.fiyat(10)).toBeNull();
    const giden: string[] = [];
    c.bagla(js => giden.push(js));
    c.olcekYaz({ pUst: 400, pAlt: 100, alan: 200 });
    expect(c.fiyat(200)).toBeCloseTo(100, 9);
    expect(c.fiyat(0)).toBeCloseTo(400, 9);
    expect(c.fiyat(100)).toBeCloseTo(200, 9);
    expect(c.fiyat(-1)).toBeNull();
    expect(c.fiyat(201)).toBeNull();
    const soru = c.fiyatSor(50);
    expect(giden).toStrictEqual([komut('fiyat', 1, 50)]);
    c.cevap(1, 283.1);
    await expect(soru).resolves.toBe(283.1);
    const ikinci = c.fiyatSor(60);
    c.cevap(2, 0);
    await expect(ikinci).resolves.toBeNull();
    const asili = c.fiyatSor(70);
    c.bagla(null);
    await expect(asili).resolves.toBeNull();
    expect(c.fiyat(100)).toBeNull();
    await expect(c.fiyatSor(10)).resolves.toBeNull();
  });
});

// ═══ P · sayfa sahte LWC ile ═══════════════════════════════════════════════

type Dugum = {
  ad: string;
  oz: Record<string, string>;
  cocuk: Dugum[];
  textContent?: string;
};
const dugum = (ad: string): Dugum & Record<string, unknown> => {
  const d: Dugum & Record<string, any> = { ad, oz: {}, cocuk: [] };
  d.setAttribute = (k: string, v: unknown) => {
    d.oz[k] = String(v);
  };
  d.appendChild = (c: Dugum) => {
    if (c.ad === '#parca') d.cocuk.push(...c.cocuk);
    else d.cocuk.push(c);
    return c;
  };
  d.removeChild = (c: Dugum) => {
    d.cocuk.splice(d.cocuk.indexOf(c), 1);
  };
  Object.defineProperty(d, 'firstChild', { get: () => d.cocuk[0] ?? null });
  return d;
};

/** Sahte LWC: fiyat ekseni log (y = 200 − 100·log2(p/100)), zaman yalnız seride olan mumlarda (x = (t − 900)/900·10 + 5). */
const sahteMotor = () => {
  const kayit: any = {
    secenek: null,
    seriler: [],
    olcek: {},
    abone: null,
    sigdir: 0,
    eksen: 52,
  };
  const Y = (p: number) => 200 - 100 * Math.log2(p / 100);
  const P = (y: number) => 100 * 2 ** ((200 - y) / 100);
  const seri = (tur: string, o: any) => {
    const s: any = {
      tur,
      o: { ...o },
      veri: [],
      cizgiler: [],
      guncellenen: [],
    };
    s.setData = (d: any[]) => {
      s.veri = d;
    };
    s.update = (m: any) => {
      s.guncellenen.push(m);
      const i = s.veri.findIndex((x: any) => x.time === m.time);
      if (i >= 0) s.veri[i] = m;
      else s.veri.push(m);
    };
    s.applyOptions = (x: any) => Object.assign(s.o, x);
    s.createPriceLine = (v: any) => {
      const c = {
        v: { ...v },
        applyOptions: (x: any) => Object.assign(c.v, x),
      };
      s.cizgiler.push(c);
      return c;
    };
    s.removePriceLine = (c: any) => s.cizgiler.splice(s.cizgiler.indexOf(c), 1);
    s.priceToCoordinate = (p: number) => Y(p);
    s.coordinateToPrice = (y: number) => P(y);
    kayit.seriler.push(s);
    return s;
  };
  const ana = () => kayit.seriler[0];
  const chart = {
    remove: () => {},
    applyOptions: () => {},
    timeScale: () => ({
      fitContent: () => (kayit.sigdir += 1),
      timeToCoordinate: (t: number) =>
        ana()?.veri.some((m: any) => m.time === t)
          ? ((t - 900) / 900) * 10 + 5
          : null,
      subscribeVisibleLogicalRangeChange: (f: () => void) => (kayit.abone = f),
    }),
    priceScale: (id: string) => ({
      applyOptions: (o: any) => (kayit.olcek[id] = o),
      width: () => kayit.eksen,
    }),
    addCandlestickSeries: (o: any) => seri('mum', o),
    addLineSeries: (o: any) => seri('cizgi', o),
    addHistogramSeries: (o: any) => seri('hacim', o),
  };
  const LC = {
    createChart: (_k: unknown, o: any) => {
      kayit.secenek = o;
      return chart;
    },
    PriceScaleMode: { Logarithmic: 1 },
    version: () => '4.0.0',
  };
  return { LC, kayit, Y, P };
};

const sayfaKos = (motor = sahteMotor()) => {
  const giden: any[] = [];
  const svg = dugum('svg');
  const kap = { clientWidth: 300, clientHeight: 240 };
  const document = {
    getElementById: (id: string) => (id === 'k' ? kap : svg),
    createElementNS: (_ns: string, ad: string) => dugum(ad),
    createDocumentFragment: () => dugum('#parca'),
  };
  const window: any = {
    LightweightCharts: motor.LC,
    ReactNativeWebView: {
      postMessage: (m: string) => giden.push(JSON.parse(m)),
    },
  };
  const betik = TRAIN_SAYFASI.match(/<script>([\s\S]*)<\/script>/)![1];
  class ResizeObserver {
    observe() {}
  }
  // eslint-disable-next-line no-new-func
  new Function(
    'window',
    'document',
    'requestAnimationFrame',
    'ResizeObserver',
    betik,
  )(window, document, (f: () => void) => f(), ResizeObserver);
  return { api: window.skTrain, giden, svg, motor };
};

const AYAR = {
  yazi: 'Y',
  izgara: 'I',
  yaziTipi: 'F',
  yaziBoyu: 10,
  yerel: 'en-US',
  seri: 'mum',
  hacim: null as null | { ortalama: number | null; baslik: string },
  hacimOlcegi: S.HACIM_OLCEGI,
  anaOlcek: S.ANA_OLCEK_HACIMLI,
  renk: {
    yukselen: 'VERI',
    dusen: 'ZARAR',
    hacimYuksek: 'HY',
    hacimDusuk: 'HD',
    ortalama: 'AMBER',
  },
  rozet: { aile: 'R', boyu: 9, agirlik: '700' },
  zamanPayi: 32,
  etiketSol: 4,
  etiketUst: 10,
  isaretPayi: 8,
  cizgiEtiketi: 18,
  noktaCapi: 7,
  dikeyKalinlik: 1,
  dikeyKesik: '3 3',
  olcum: false,
};
const MUMLAR = [900, 1800, 2700, 3600].map((acilis, i) => ({
  acilis,
  open: 100,
  high: 110 + i,
  low: 95 - i,
  close: 105,
  hacim: 10 + i,
}));
const BOS_K = { bantlar: [], noktalar: [], dikeyler: [], isaretler: [] };

describe('P · sayfa (sahte LWC)', () => {
  it('P1 kuruluş: log eksen, kenar kilidi, eksen sürüklemesi kapalı, mum; hazır mesajı sürümle', () => {
    const { api, giden, motor } = sayfaKos();
    expect(giden[0]).toStrictEqual({ type: 'hazir', surum: '4.0.0' });
    api.kur(AYAR);
    const o = motor.kayit.secenek;
    expect(o.rightPriceScale).toMatchObject({
      mode: 1,
      autoScale: true,
      borderVisible: false,
    });
    expect(o.timeScale).toMatchObject({
      fixLeftEdge: true,
      fixRightEdge: true,
      timeVisible: true,
    });
    expect(o.handleScale).toStrictEqual({
      axisPressedMouseMove: { time: true, price: false },
    });
    expect(o.handleScroll).toStrictEqual({ vertTouchDrag: false });
    expect(motor.kayit.seriler[0].o).toMatchObject({
      upColor: 'VERI',
      downColor: 'ZARAR',
      borderVisible: false,
      wickVisible: true,
    });
    expect(motor.kayit.seriler).toHaveLength(1);
    api.veri(MUMLAR);
    expect(motor.kayit.seriler[0].veri[0]).toStrictEqual({
      time: 900,
      open: 100,
      high: 110,
      low: 95,
      close: 105,
    });
    expect(motor.kayit.sigdir).toBe(1);
  });

  it('P2 bant: kırpılmış dolgu eksene taşmaz; son-n-mum başlangıcı orta noktadan; ekran dışında etiket', () => {
    const { api, svg, motor } = sayfaKos();
    api.kur(AYAR);
    api.veri(MUMLAR);
    api.katman({
      ...BOS_K,
      bantlar: [
        { id: 'a', ust: 200, alt: 100, renk: 'B1', dolguOpakligi: 0.09 },
        {
          id: 'b',
          ust: 150,
          alt: 120,
          renk: 'B2',
          dolguOpakligi: 0.1,
          sonMumSayisi: 2,
        },
        {
          id: 'c',
          ust: 900,
          alt: 800,
          renk: 'B3',
          dolguOpakligi: 0.1,
          etiket: 'R1',
        },
        {
          id: 'd',
          ust: 30,
          alt: 20,
          renk: 'B4',
          dolguOpakligi: 0.1,
          etiket: 'S1',
        },
        { id: 'e', ust: 900, alt: 800, renk: 'B5', dolguOpakligi: 0.1 },
        {
          id: 'f',
          ust: 150,
          alt: 120,
          renk: 'B6',
          dolguOpakligi: 0.1,
          baslangicSn: 1800,
        },
      ],
    });
    const [a, b, c, d, f, ...fazla] = svg.cocuk;
    expect(fazla).toHaveLength(0);
    // a: y(200)=100, y(100)=200 → alan 208'de kırpılmaz; genişlik 300 − 52.
    expect(a.oz).toMatchObject({
      x: '0',
      y: '100',
      width: '248',
      height: '100',
      fill: 'B1',
      'fill-opacity': '0.09',
    });
    // b: son 2 mum → ilk 2700 (x 25), önceki 1800 (x 15) → orta 20.
    expect(Number(b.oz.x)).toBe(20);
    expect(Number(b.oz.width)).toBe(300 - 52 - 20);
    expect(c.ad).toBe('text');
    expect(c.textContent).toBe('R1 ↑');
    expect(c.oz).toMatchObject({
      x: '4',
      y: '10',
      fill: 'B3',
      'dominant-baseline': 'hanging',
      'font-size': '9',
      'font-weight': '700',
    });
    expect(d.textContent).toBe('S1 ↓');
    expect(d.oz).toMatchObject({
      y: '208',
      'dominant-baseline': 'text-after-edge',
    });
    // f: bar 1800 → önceki 900 (x 5) ile 1800 (x 15) ortası 10.
    expect(Number(f.oz.x)).toBe(10);
    expect(motor.Y(150)).toBeGreaterThan(0);
  });

  it('P3 nokta · ▲/▼ çizgi etiketinden kaçar · dikey + karar noktası; ekran dışı çizilmez', () => {
    const { api, svg, motor } = sayfaKos();
    api.kur(AYAR);
    api.veri(MUMLAR);
    api.cizgiler([
      { id: 'tp', fiyat: 115, renk: 'A', stil: 'kesik', baslik: 'TP' },
    ]);
    api.katman({
      ...BOS_K,
      noktalar: [
        { id: 'n1', zamanSn: 1800, fiyat: 120, renk: 'N' },
        { id: 'n2', zamanSn: 1800, fiyat: 10_000, renk: 'N' },
        { id: 'n3', zamanSn: 999, fiyat: 120, renk: 'N' },
      ],
      isaretler: [
        { id: 'i1', zamanSn: 2700, yukari: true, renk: 'AM' },
        { id: 'i2', zamanSn: 9999, yukari: true, renk: 'AM' },
      ],
      dikeyler: [
        {
          id: 'd1',
          zamanSn: 1800 + 450,
          aralikSn: 900,
          renk: 'DV',
          noktaFiyati: 105,
        },
        { id: 'd2', zamanSn: 3600 + 300, aralikSn: 900, renk: 'DA' },
        { id: 'd3', zamanSn: 50_000, aralikSn: 900, renk: 'DX' },
      ],
    });
    const [n1, i1, d1, d1n, d2, ...fazla] = svg.cocuk;
    expect(fazla).toHaveLength(0);
    expect(n1.oz).toMatchObject({
      cx: '15',
      cy: String(motor.Y(120)),
      r: '3.5',
      fill: 'N',
    });
    // i1: mum 2700 high 112 → uç y; TP 115 çizgisinin etiketi yakınsa dışarı itilir (sunum.isaretY ile aynı).
    const uc = motor.Y(112);
    expect(Number(i1.oz.y)).toBeCloseTo(
      S.isaretY(uc, true, 8, [motor.Y(115)], 18),
      9,
    );
    expect(i1.textContent).toBe('▲');
    expect(i1.oz).toMatchObject({
      x: '25',
      'text-anchor': 'middle',
      fill: 'AM',
    });
    // d1: 2250 → açılış 1800 (x 15), sonraki 2700 (x 25), kesir 0,5 → 20; tüm yükseklik; kesik 3 3.
    expect(d1.oz).toMatchObject({
      x1: '20',
      x2: '20',
      y1: '0',
      y2: '240',
      stroke: 'DV',
      'stroke-width': '1',
      'stroke-dasharray': '3 3',
    });
    expect(d1n.oz).toMatchObject({
      cx: '20',
      cy: String(motor.Y(105)),
      fill: 'DV',
    });
    // d2: açılış 3600 (x 35) var, sonraki 4500 yok → x0.
    expect(d2.oz.x1).toBe('35');
  });

  it('P4 ölçek bildirimi yalnız değişince; çevirici için iki uç', () => {
    const { api, giden, motor } = sayfaKos();
    api.kur(AYAR);
    api.veri(MUMLAR);
    const olcek = giden.filter(m => m.type === 'olcek');
    expect(olcek).toHaveLength(1);
    expect(olcek[0]).toStrictEqual({
      type: 'olcek',
      pUst: motor.P(0),
      pAlt: motor.P(208),
      alan: 208,
      w: 300,
      h: 240,
    });
    api.katman(BOS_K);
    expect(giden.filter(m => m.type === 'olcek')).toHaveLength(1);
    const c = new TrainGrafikCevirici();
    c.olcekYaz({ pUst: olcek[0].pUst, pAlt: olcek[0].pAlt, alan: 208 });
    expect(c.fiyat(120)).toBeCloseTo(motor.P(120), 9);
  });

  it('P5 çizgiler: kimliğe göre ekle/değiştir/sil; ölçek kapsamı + son mum yeniden yazılır', () => {
    const { api, motor } = sayfaKos();
    api.kur(AYAR);
    api.veri(MUMLAR);
    const s = motor.kayit.seriler[0];
    api.cizgiler([
      { id: 'tp', fiyat: 130, renk: 'A', stil: 'kesik', baslik: 'TP' },
      {
        id: 'sl',
        fiyat: 80,
        renk: 'Z',
        stil: 'noktali',
        baslik: 'SL',
        eksenEtiketi: false,
      },
    ]);
    expect(s.cizgiler.map((c: any) => c.v)).toStrictEqual([
      {
        price: 130,
        color: 'A',
        lineWidth: 1,
        lineStyle: 2,
        lineVisible: true,
        axisLabelVisible: true,
        title: 'TP',
      },
      {
        price: 80,
        color: 'Z',
        lineWidth: 1,
        lineStyle: 1,
        lineVisible: true,
        axisLabelVisible: false,
        title: 'SL',
      },
    ]);
    const kapsa = s.o.autoscaleInfoProvider;
    expect(
      kapsa(() => ({ priceRange: { minValue: 95, maxValue: 113 } })),
    ).toStrictEqual({ priceRange: { minValue: 80, maxValue: 130 } });
    expect(s.guncellenen).toHaveLength(1);
    const ilk = s.cizgiler[0];
    api.cizgiler([
      { id: 'tp', fiyat: 131, renk: 'A', stil: 'duz', baslik: 'TP' },
    ]);
    expect(s.cizgiler).toHaveLength(1);
    expect(s.cizgiler[0]).toBe(ilk);
    expect(ilk.v).toMatchObject({ price: 131, lineStyle: 0 });
    api.cizgiler([]);
    expect(s.cizgiler).toHaveLength(0);
    expect(
      s.o.autoscaleInfoProvider(() => ({
        priceRange: { minValue: 95, maxValue: 113 },
      })),
    ).toStrictEqual({ priceRange: { minValue: 95, maxValue: 113 } });
  });

  it('P6 hacim: bindirme ölçeği, ortalamaya kıyasla renk, sunucunun ortalama çizgisi; OFFLINE renk', () => {
    const { api, motor } = sayfaKos();
    api.kur({ ...AYAR, hacim: { ortalama: 11.5, baslik: 'AVG' } });
    expect(motor.kayit.olcek).toStrictEqual({
      hacim: { scaleMargins: { top: 0.8, bottom: 0 } },
      right: { scaleMargins: { top: 0.1, bottom: 0.25 } },
    });
    api.veri(MUMLAR);
    const h = motor.kayit.seriler[1];
    expect(h.o).toMatchObject({
      lastValueVisible: false,
      priceScaleId: 'hacim',
      priceLineVisible: false,
      priceFormat: { type: 'volume' },
    });
    expect(h.veri.map((x: any) => x.color)).toStrictEqual([
      'HD',
      'HD',
      'HY',
      'HY',
    ]);
    expect(h.cizgiler.map((c: any) => c.v)).toStrictEqual([
      {
        price: 11.5,
        color: 'AMBER',
        lineWidth: 1,
        lineStyle: 2,
        lineVisible: true,
        axisLabelVisible: false,
        title: 'AVG',
      },
    ]);
    api.renk({
      yukselen: 'S',
      dusen: 'S',
      hacimYuksek: 'SY',
      hacimDusuk: 'HD',
      ortalama: 'S',
    });
    expect(motor.kayit.seriler[0].o).toMatchObject({
      upColor: 'S',
      downColor: 'S',
      wickUpColor: 'S',
      wickDownColor: 'S',
    });
    expect(h.veri.map((x: any) => x.color)).toStrictEqual([
      'HD',
      'HD',
      'SY',
      'SY',
    ]);
    expect(h.cizgiler.map((c: any) => c.v.color)).toStrictEqual(['S']);
    api.guncelle({
      acilis: 3600,
      open: 100,
      high: 120,
      low: 90,
      close: 118,
      hacim: 2,
    });
    expect(h.guncellenen.at(-1)).toStrictEqual({
      time: 3600,
      value: 2,
      color: 'HD',
    });
  });

  it('P7 ortalama yoksa çizgi yok, her çubuk düşük; çizgi kipi 2 pt', () => {
    const { api, motor } = sayfaKos();
    api.kur({
      ...AYAR,
      seri: 'cizgi',
      hacim: { ortalama: null, baslik: 'AVG' },
    });
    api.veri(MUMLAR);
    expect(motor.kayit.seriler[0]).toMatchObject({
      tur: 'cizgi',
      o: { color: 'VERI', lineWidth: 2 },
    });
    expect(motor.kayit.seriler[0].veri[0]).toStrictEqual({
      time: 900,
      value: 105,
    });
    expect(
      motor.kayit.seriler[1].veri.every((x: any) => x.color === 'HD'),
    ).toBe(true);
    expect(motor.kayit.seriler[1].cizgiler).toHaveLength(0);
  });

  it('P8 fiyat sorusu ve ping cevabı; ölçüm açıkken yerleşim süresi', () => {
    const { api, giden, motor } = sayfaKos();
    api.fiyat(4, 50);
    expect(giden.at(-1)).toStrictEqual({ type: 'fiyat', id: 4, fiyat: null });
    api.kur({ ...AYAR, olcum: true });
    api.veri(MUMLAR);
    api.fiyat(5, 50);
    expect(giden.at(-1)).toStrictEqual({
      type: 'fiyat',
      id: 5,
      fiyat: motor.P(50),
    });
    api.ping(9);
    expect(giden.at(-1)).toStrictEqual({ type: 'pong', n: 9 });
    expect(
      giden.some(m => m.type === 'olcum' && typeof m.ms === 'number'),
    ).toBe(true);
  });

  it('P9 sayfa yerel dosyadan, ağ yok; renk/ölçü değeri sayfada yazılı değil', () => {
    expect(TRAIN_SAYFASI).toContain(
      '<script src="lightweight-charts.standalone.production.js"></script>',
    );
    expect(TRAIN_SAYFASI).not.toMatch(/https?:\/\/(?!www\.w3\.org\/2000\/svg)/);
    expect(TRAIN_SAYFASI).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  });
});

// ═══ B · bileşen ═══════════════════════════════════════════════════════════

const SAAT = Date.parse('2026-11-13T10:07:30.000Z');
const IV = 900;
const bas = Math.floor(SAAT / 1000 / IV) * IV - 39 * IV;
const sunucuMumlari = (n = 40) =>
  Array.from({ length: n }, (_, i) => ({
    openTime: (bas + i * IV) * 1000,
    open: 100,
    high: 110,
    low: 90,
    close: 105 + i * 0.1,
    volume: 5,
    closeTime: (bas + (i + 1) * IV) * 1000 - 1,
  }));

let r: ReactTestRenderer;
let enjekte: string[] = [];
const dil = (d: 'en' | 'tr') => {
  (i18next as unknown as { language: string }).language = d;
};
const ciz = (el: React.ReactElement) => {
  act(() => {
    r = TestRenderer.create(el, {
      createNodeMock: e =>
        e.type === 'WebView'
          ? { injectJavaScript: (js: string) => enjekte.push(js) }
          : null,
    });
  });
};
const web = () =>
  r.root.findAll(
    n =>
      n.props.testID === 'sk-train-grafik-web' &&
      typeof n.props.onMessage === 'function',
  )[0];
const sayfaHazir = () =>
  act(() =>
    web()!.props.onMessage({
      nativeEvent: { data: JSON.stringify({ type: 'hazir', surum: '4.0.0' }) },
    }),
  );
const satir = () =>
  r.root.findAll(
    n =>
      n.props.testID === 'sk-train-grafik-satir' &&
      typeof n.props.children === 'string',
  )[0]?.props.children ?? null;
const komutlar = () => enjekte.map(j => j.match(/skTrain\.(\w+)\(/)?.[1]);
const arguman = (j: string) =>
  JSON.parse(`[${j.slice(j.indexOf('(') + 1, j.lastIndexOf(')'))}]`);
const bekle = async (ms = 0) => {
  await act(async () => {
    jest.advanceTimersByTime(ms);
    await Promise.resolve();
  });
};

describe('B · TrainGrafigi bileşeni', () => {
  beforeEach(() => {
    // `fiyatDeposu` modül tekili: saati ileri alan sınavların (B4 · B9 · B12) «gelecekteki» kaydı sonraki sınavda
    // canlı sayılıp ortak tik kaydına (X150 son görülen) sızmasın — kayıt 60 sn eskitilir (depo onu OFFLINE sayar).
    jest.useFakeTimers({ now: SAAT - 60_000 });
    fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: 1 } });
    jest.advanceTimersByTime(50);
    jest.setSystemTime(SAAT);
    enjekte = [];
    mockKlines.mockReset();
    mockMark.mockReset();
    mockSoket = 'acik';
    beslemeSaati.sifirla();
    beslemeSaati.soketDegisti('acik', SAAT - 1_000);
    beslemeSaati.tik('BTC', 105, SAAT - 500);
    dil('en');
  });
  afterEach(() => {
    act(() => r?.unmount());
    jest.useRealTimers();
  });

  it('B1 kuruluş: 40 mum dersin aralığında; hazırda kur → çizgiler → katman → veri; terminalin rolleri', async () => {
    mockKlines.mockResolvedValue(sunucuMumlari());
    ciz(
      <TrainGrafigi
        sembol="BTC"
        aralik="15m"
        cizgiler={[
          {
            id: 'tp',
            fiyat: 120,
            renk: '#FFC24B',
            stil: 'kesik',
            baslik: 'TP',
          },
        ]}
      />,
    );
    await bekle();
    expect(mockKlines).toHaveBeenCalledWith('BTC', '15m', 40, undefined);
    expect(web()).toBeDefined();
    sayfaHazir();
    await bekle();
    expect(komutlar().slice(0, 5)).toStrictEqual([
      'kur',
      'cizgiler',
      'katman',
      'veri',
      'renk',
    ]);
    const [ayar] = arguman(enjekte[0]);
    expect(ayar).toMatchObject({
      yaziBoyu: 10,
      yerel: 'en-US',
      seri: 'mum',
      hacim: null,
      zamanPayi: 32,
      isaretPayi: 8,
      cizgiEtiketi: 18,
      noktaCapi: 7,
      dikeyKesik: '3 3',
      etiketUst: 10,
    });
    const [veri] = arguman(enjekte[3]);
    expect(veri).toHaveLength(40);
    expect(veri[0]).toStrictEqual({
      acilis: bas,
      open: 100,
      high: 110,
      low: 90,
      close: 105,
      hacim: 5,
    });
    expect(satir()).toBeNull();
  });

  it('B2 IV yoksa istek ve WebView yok, «kaynak yok» satırı (EN + TR)', async () => {
    ciz(<TrainGrafigi sembol="BTC" aralik={null} />);
    await bekle();
    expect(mockKlines).not.toHaveBeenCalled();
    expect(web()).toBeUndefined();
    expect(satir()).toBe(DIL_TABLOSU.en['sk.terminal.hata.kaynak']);
    act(() => r.unmount());
    dil('tr');
    ciz(<TrainGrafigi sembol="BTC" aralik={null} />);
    await bekle();
    expect(satir()).toBe('Henüz canlı kaynak yok.');
  });

  it('B3 503 → kaynak notu + geri çekilip yeniden sorar; 401 hesap kalıcı; 429 tavanla', async () => {
    mockKlines
      .mockRejectedValueOnce({ tur: 'ulasilamadi', durum: 503 })
      .mockResolvedValueOnce(sunucuMumlari());
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    expect(satir()).toBe(DIL_TABLOSU.en['sk.terminal.hata.kaynak']);
    await bekle(1_000);
    expect(mockKlines).toHaveBeenCalledTimes(2);
    expect(satir()).toBeNull();
    act(() => r.unmount());

    mockKlines
      .mockReset()
      .mockRejectedValue({ tur: 'hesapGerekli', durum: 409 });
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    await bekle(60_000);
    expect(mockKlines).toHaveBeenCalledTimes(1);
    expect(satir()).toBe(DIL_TABLOSU.en['sk.paket.hata.hesap']);
    act(() => r.unmount());

    // 60 sn sonra besleme gerçekten OFFLINE (OFFLINE satırı öne geçer) → taze tik.
    beslemeSaati.tik('BTC', 105, Date.now());
    mockKlines.mockReset().mockRejectedValue({ tur: 'sinirli', durum: 429 });
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    expect(satir()).toBe(DIL_TABLOSU.en['errors.backend.rateLimited']);
    await bekle(14_000);
    expect(mockKlines).toHaveBeenCalledTimes(1);
    await bekle(16_100);
    expect(mockKlines).toHaveBeenCalledTimes(2);
  });

  it('B4 canlı tik ≤ 4 Hz: aynı aralık güncelle; yeni aralık tam set + geçmiş yeniden istenir', async () => {
    mockKlines.mockResolvedValue(sunucuMumlari());
    fiyatDeposu.baglantiDegisti(true);
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    sayfaHazir();
    await bekle();
    enjekte = [];
    act(() => {
      fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: 111 } });
      fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: 112 } });
    });
    await bekle(16);
    expect(komutlar()).toStrictEqual([]);
    await bekle(250);
    expect(komutlar()).toStrictEqual(['guncelle']);
    expect(arguman(enjekte[0])[0]).toMatchObject({
      acilis: bas + 39 * IV,
      high: 112,
      close: 112,
      hacim: 5,
    });
    // Pencere başına TEK uygulama (iOS `throttle(0.25, latest: true)`): 50 ms arayla iki tik, ilk pencere kapanınca
    // gelen üçüncü tik yeni pencereyi açar → 330 ms'de yalnız bir yazım, 580 ms'de iki.
    enjekte = [];
    act(() => {
      fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: 114 } });
    });
    await bekle(50);
    act(() => {
      fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: 115 } });
    });
    await bekle(220);
    act(() => {
      fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: 116 } });
    });
    await bekle(60);
    expect(komutlar()).toStrictEqual(['guncelle']);
    expect(arguman(enjekte[0])[0]).toMatchObject({ close: 115 });
    await bekle(250);
    expect(komutlar()).toStrictEqual(['guncelle', 'guncelle']);
    expect(arguman(enjekte[1])[0]).toMatchObject({ close: 116 });
    enjekte = [];
    jest.setSystemTime(SAAT + IV * 1000);
    act(() => {
      fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: 113 } });
    });
    await bekle(300);
    expect(komutlar()).toContain('veri');
    const [veri] = arguman(
      enjekte[enjekte.findIndex(j => j.includes('.veri('))],
    );
    expect(veri).toHaveLength(40);
    expect(veri[39]).toStrictEqual({
      acilis: bas + 40 * IV,
      open: 113,
      high: 113,
      low: 113,
      close: 113,
      hacim: 0,
    });
    expect(mockKlines).toHaveBeenCalledTimes(2);
  });

  it('B5 OFFLINE: son görülen mumlar soluk renkte + zemin örtüsü + fiyat·yaş satırı (EN + TR)', async () => {
    mockKlines.mockResolvedValue(sunucuMumlari());
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    sayfaHazir();
    await bekle();
    expect(
      r.root.findAll(n => n.props.testID === 'sk-train-grafik-soluk'),
    ).toHaveLength(0);
    act(() => beslemeSaati.soketDegisti('kapali', SAAT));
    await bekle(1_000);
    // X150: son görülen = gerçek son tik (beforeEach: 105, 500 ms önce); oluşan mumun 108,90'ı «şimdi» damgasıyla değil.
    expect(satir()).toMatch(/^OFFLINE · last seen \$105\.00 · /);
    const soluk = r.root.findAll(
      n => n.props.testID === 'sk-train-grafik-soluk' && n.props.style,
    );
    expect(soluk.length).toBeGreaterThan(0);
    expect(StyleSheet.flatten(soluk[0].props.style).backgroundColor).toMatch(
      /,0\.4\)$|,0\.40*\d*\)$/,
    );
    const renkler = enjekte
      .filter(j => j.includes('.renk('))
      .map(j => arguman(j)[0]);
    const [canli, renk] = [renkler[0], renkler.at(-1)];
    expect(canli.yukselen).not.toBe(canli.dusen);
    expect(canli.ortalama).not.toBe(canli.yukselen);
    expect(renk.yukselen).toBe(renk.dusen);
    expect(renk.yukselen).not.toBe(canli.yukselen);
    // iOS: OFFLINE'da ortalama çizgisi de soluk (`ortalamaHex: cevrimdisi ? renk.yukselen : SKTemaHex.amber`).
    expect(renk.ortalama).toBe(renk.yukselen);
    act(() => r.unmount());
    dil('tr');
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    await bekle(1_000);
    expect(satir()).toMatch(/^ÇEVRİMDIŞI · son görülen \$105,00 · /);
  });

  it('B6 hacim ayarı yalnız istenince; ortalama sunucudan; perp kaynakta spot istek ve spot tik yok', async () => {
    mockKlines.mockResolvedValue(sunucuMumlari());
    mockMark.mockResolvedValue(sunucuMumlari());
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" hacim ortalamaHacim={7} />);
    await bekle();
    sayfaHazir();
    await bekle();
    expect(arguman(enjekte[0])[0].hacim).toStrictEqual({
      ortalama: 7,
      baslik: 'AVG',
    });
    act(() => r.unmount());
    enjekte = [];
    mockKlines.mockClear();
    ciz(
      <TrainGrafigi
        sembol="BTC"
        aralik="15m"
        kaynak={{ tur: 'perpMark', canli: null }}
      />,
    );
    await bekle();
    expect(mockKlines).not.toHaveBeenCalled();
    expect(mockMark).toHaveBeenCalledWith('BTC', '15m', 40);
    sayfaHazir();
    await bekle();
    enjekte = [];
    fiyatDeposu.baglantiDegisti(true);
    act(() => {
      fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: 150 } });
    });
    await bekle(300);
    expect(komutlar()).toStrictEqual([]);
    act(() =>
      r.update(
        <TrainGrafigi
          sembol="BTC"
          aralik="15m"
          kaynak={{ tur: 'perpMark', canli: 109 }}
        />,
      ),
    );
    await bekle();
    expect(komutlar()).toStrictEqual(['guncelle']);
  });

  it('B7 katman ve çizgi değişince yalnız o komut; ölçek mesajı çeviriciye; grafik çizilemezse satır', async () => {
    mockKlines.mockResolvedValue(sunucuMumlari());
    const c = new TrainGrafikCevirici();
    const bant = {
      id: 'b',
      ust: 120,
      alt: 110,
      renk: '#53EAFD',
      dolguOpakligi: 0.09,
    };
    ciz(<TrainGrafigi sembol="BTC" aralik="5m" cevirici={c} />);
    await bekle();
    expect(mockKlines).toHaveBeenCalledWith('BTC', '5m', 40, undefined);
    sayfaHazir();
    await bekle();
    enjekte = [];
    act(() =>
      r.update(
        <TrainGrafigi sembol="BTC" aralik="5m" cevirici={c} bantlar={[bant]} />,
      ),
    );
    expect(komutlar()).toStrictEqual(['katman']);
    expect(arguman(enjekte[0])[0].bantlar).toStrictEqual([bant]);
    act(() =>
      web()!.props.onMessage({
        nativeEvent: {
          data: JSON.stringify({
            type: 'olcek',
            pUst: 400,
            pAlt: 100,
            alan: 200,
            w: 300,
            h: 240,
          }),
        },
      }),
    );
    expect(c.fiyat(100)).toBeCloseTo(200, 9);
    act(() =>
      web()!.props.onMessage({
        nativeEvent: { data: JSON.stringify({ type: 'hata' }) },
      }),
    );
    expect(satir()).toBe(DIL_TABLOSU.en['sk.terminal.grafik.cizimYok']);
  });

  it('B8 ilk yanıttan önce «yükleniyor»; boş yanıt kaynak yok ve yeniden sorar', async () => {
    let coz!: (v: unknown) => void;
    mockKlines
      .mockReturnValueOnce(new Promise(c => (coz = c)))
      .mockResolvedValue(sunucuMumlari());
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    expect(satir()).toBe(DIL_TABLOSU.en['sk.terminal.grafik.bekliyor']);
    await act(async () => coz([]));
    expect(satir()).toBe(DIL_TABLOSU.en['sk.terminal.hata.kaynak']);
    await bekle(1_000);
    expect(mockKlines).toHaveBeenCalledTimes(2);
    expect(satir()).toBeNull();
  });

  it('B9 aynı piyasanın boş yanıtı son görülen mumları silmez (iOS: soluk durur, satır yok)', async () => {
    mockKlines.mockResolvedValueOnce(sunucuMumlari()).mockResolvedValue([]);
    fiyatDeposu.baglantiDegisti(true);
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    sayfaHazir();
    await bekle();
    expect(satir()).toBeNull();
    // Yeni aralık → yeni mum + geçmiş yeniden istenir; sunucu boş döner.
    jest.setSystemTime(SAAT + IV * 1000);
    act(() => {
      fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: 113 } });
    });
    await bekle(300);
    expect(mockKlines).toHaveBeenCalledTimes(2);
    expect(satir()).toBeNull();
  });

  it('B10 hazır yalnız sayfanın mesajından: geç gelen yükleme olayı veriyi durdurmaz; yeniden yüklenen sayfa baştan kurulur', async () => {
    // 573 emülatörü (yük 22): Android `onLoadStart` sayfanın `hazir`ından SONRA geldi, hazır silindi, sayfa kurulu
    // ama verisiz ve görünmez kaldı. Hazır artık yalnız sayfanın kendi mesajıdır; yükleme olayına bağlanmaz.
    mockKlines.mockResolvedValue(sunucuMumlari());
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    sayfaHazir();
    await bekle();
    const w = web()!;
    expect(w.props.onLoadStart).toBeUndefined();
    expect(komutlar()).toContain('veri');
    expect(([] as unknown[]).concat(w.props.style)).not.toContainEqual({
      opacity: 0,
    });
    // Sayfa yeniden yüklendi (yeni `hazir`): kur ve tam veri yeniden yazılır, eski sayfaya yazılanlar sayılmaz.
    enjekte = [];
    sayfaHazir();
    await bekle();
    expect(komutlar()).toContain('kur');
    expect(komutlar()).toContain('veri');
    expect(arguman(enjekte[komutlar().lastIndexOf('veri')])[0]).toHaveLength(
      40,
    );
  });

  it('B11 sayfa yanıttan ÖNCE hazırsa yanıt yine yazılır (tik gelmese de; dil değişiminde sıcak WebView)', async () => {
    let coz: (m: ReturnType<typeof sunucuMumlari>) => void = () => {};
    mockKlines.mockReturnValue(new Promise(c => (coz = c)));
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    sayfaHazir();
    await bekle();
    expect(komutlar()).toContain('kur');
    expect(komutlar()).not.toContain('veri');
    coz(sunucuMumlari());
    await bekle();
    const i = komutlar().lastIndexOf('veri');
    expect(i).toBeGreaterThan(-1);
    expect(arguman(enjekte[i])[0]).toHaveLength(40);
  });

  it('B12 bayat önbellek yanıtı (Server TTL = aralık/2): yeni aralıkta tek istek, canlı mum silinmez, fiyat akar', async () => {
    // Sunucu 15m'de ≤ 7,5 dk eski set döndürebilir. Eski kod her tikte mumu açıp yeniden istiyor, bayat yanıt mumu
    // siliyordu: saniyede ~4 istek, grafik bayat kapanışta donuk (573 emülatörü: 04:15 mumu yok, fiyat 70.882,63'te).
    mockKlines.mockResolvedValue(sunucuMumlari());
    fiyatDeposu.baglantiDegisti(true);
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    sayfaHazir();
    await bekle();
    expect(mockKlines).toHaveBeenCalledTimes(1);
    jest.setSystemTime(SAAT + IV * 1000);
    for (const f of [113, 114, 115, 116, 117, 118]) {
      act(() => {
        fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: f } });
      });
      await bekle(300);
    }
    expect(mockKlines).toHaveBeenCalledTimes(2);
    enjekte = [];
    act(() => {
      fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: 119 } });
    });
    await bekle(300);
    expect(komutlar()).toStrictEqual(['guncelle']);
    expect(arguman(enjekte[0])[0]).toMatchObject({
      acilis: bas + 40 * IV,
      open: 113,
      high: 119,
      close: 119,
    });
  });
  it('B13 X150 OFFLINE yeniden kurulum: geçmiş yeniden gelse de son görülen gerçek son tikin fiyatı ve yaşı', async () => {
    // 573 emülatörü: dil değişimi grafiği yeniden kurdu, geçmiş yeniden geldi, satır oluşan mumun kapanışını «6 sn önce»
    // dedi; gerçek son tik daha eskiydi. Tik ortak kayıtta (`beslemeSaati`) yaşar, mum onu ezmez.
    beslemeSaati.tik('BTC', 104.25, SAAT - 34_000);
    act(() => beslemeSaati.soketDegisti('kapali', SAAT - 30_000));
    mockKlines.mockResolvedValue(sunucuMumlari());
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    sayfaHazir();
    await bekle(1_000);
    expect(satir()).toBe('OFFLINE · last seen $104.25 · 35s ago');
    // Perp kaynakta spot tik «son görülen»e karışmaz (iOS I-P08a): mark mumlarıyla canlı fiyat yok satırı.
    act(() => r.unmount());
    mockMark.mockResolvedValue(sunucuMumlari().map(m => ({ ...m, volume: 0 })));
    ciz(
      <TrainGrafigi
        sembol="BTC"
        aralik="15m"
        kaynak={{ tur: 'perpMark', canli: null }}
      />,
    );
    await bekle();
    sayfaHazir();
    await bekle(1_000);
    expect(satir()).not.toMatch(/104\.25/);
  });

  it('B14 X150 tik hiç yoksa son KAPANMIŞ mum: kapanışı ve kapanış anından yaş; oluşan mum kullanılmaz', async () => {
    beslemeSaati.sifirla();
    act(() => beslemeSaati.soketDegisti('kapali', SAAT));
    mockKlines.mockResolvedValue(sunucuMumlari());
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    sayfaHazir();
    await bekle(1_000);
    // Mum 38 (10:00'da kapandı) close 105 + 38 × 0,1 = 108,80; şimdi 10:07:31 → 7 dk. Oluşan mum 39 (108,90) değil.
    expect(satir()).toBe('OFFLINE · last seen $108.80 · 7m ago');
  });

  it('B15 X150 son görülen birleşik diziden değil, sunucu yanıtından (son mumu hariç) okunur', async () => {
    // Bayat yanıt + canlı tik: grafikte birleşik mum (yerel kapanış) ve tikten açılmış mum var. Tik kaydı yokken
    // (ör. kayıt başka sembolde, eski) son görülen yanıtın sondan bir önceki kapanmış mumu olmalı — birleşik mumun
    // yerel kapanışı kapanış anında görülmemiş olabilir.
    mockKlines.mockResolvedValue(sunucuMumlari());
    fiyatDeposu.baglantiDegisti(true);
    ciz(<TrainGrafigi sembol="BTC" aralik="15m" />);
    await bekle();
    sayfaHazir();
    await bekle();
    act(() => {
      fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: 118 } });
    });
    await bekle(300);
    jest.setSystemTime(SAAT + IV * 1000);
    act(() => {
      fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: 119 } });
    });
    await bekle(300);
    expect(mockKlines).toHaveBeenCalledTimes(2);
    beslemeSaati.sifirla();
    act(() => beslemeSaati.soketDegisti('kapali', SAAT + IV * 1000));
    await bekle(1_000);
    // Yanıt 40 mum (39 önbellek anında oluşan) → kaynak mum 38: close 108,80, kapanış 10:00; şimdi 10:22:31 → 22 dk.
    expect(satir()).toBe('OFFLINE · last seen $108.80 · 22m ago');
  });
});

describe('gecmisBirlestir (RN 573 · iOS 578 BIRLESTIR tablosu)', () => {
  // iOS 578 `tools/numbers/sk_train_grafik_578_guard.py` BIRLESTIR 0–6, değerler birebir (iOS dalı sk-578-grafik henüz
  // inmedi → `SK_IOS_REF` ile git show yerine elle; inince çiviye çevrilir).
  const A0 = 1_699_999_200;
  const K = 899.999;
  const m = (
    a: number,
    o: number,
    h: number,
    l: number,
    c: number,
    v: number,
  ): S.Mum => ({
    acilis: a,
    open: o,
    high: h,
    low: l,
    close: c,
    hacim: v,
    kapanis: a + K,
  });
  const S0 = m(A0, 100, 105, 99, 101, 20);
  const S1 = m(A0 + 900, 101, 108, 96, 104, 9); // sunucu (bayat): oluşan mum önbellek anında
  const Y1 = m(A0 + 900, 101, 112, 94, 111, 5); // yerel: aynı mum kapanışa dek tiklerle
  const Y2 = m(A0 + 1800, 111, 111, 111, 111, 0); // yerel: canlı tikin açtığı yeni mum
  const B1 = m(A0 + 900, 101, 112, 94, 111, 9); // birleşik
  const S1G = m(A0 + 900, 101, 113, 93, 110, 30); // sunucu (güncel)
  const S2G = m(A0 + 1800, 110, 112, 109, 111.5, 2);
  it.each([
    [
      '0 güncel yanıt → aynen',
      [S0, Y1, Y2],
      [S0, S1G, S2G],
      40,
      [S0, S1G, S2G],
    ],
    [
      '1 bayat yanıt → yeni mum korunur, son mum birleşir',
      [S0, Y1, Y2],
      [S0, S1],
      40,
      [S0, B1, Y2],
    ],
    ['2 pencere', [S0, Y1, Y2], [S0, S1], 2, [B1, Y2]],
    ['3 boş yanıt → boş (çağıran silmez)', [S0, Y1, Y2], [], 40, []],
    ['4 yerel boş → yanıt', [], [S0, S1], 40, [S0, S1]],
    [
      '5 yerelde yanıtın son mumu yok → birleşme yok, ek var',
      [S0, Y2],
      [S0, S1],
      40,
      [S0, S1, Y2],
    ],
    ['6 yanıt yerelden ileri → aynen', [S0], [S0, S1G], 40, [S0, S1G]],
    [
      '7 (RN eki) yerel hacim büyükse hacim yerelin — iOS tablosunda hacim hep yanıtınki büyüktü (M52 kaçtı)',
      [S0, { ...Y1, hacim: 12 }, Y2],
      [S0, S1],
      40,
      [S0, { ...B1, hacim: 12 }, Y2],
    ],
  ])('%s', (_ad, yerel, yeni, n, beklenen) => {
    expect(S.gecmisBirlestir(yerel, yeni, n)).toStrictEqual(beklenen);
  });
  it('sonGorulen · iOS 578 ekleri: bayat yanıtın son mumu, kapanışı geçmiş olsa da kaynak değil', () => {
    expect(S.sonGorulen(null, [S0, S1], (A0 + 1800 + 16) * 1000)).toStrictEqual(
      {
        fiyat: 101,
        zaman: (A0 + K) * 1000,
      },
    );
    expect(S.sonGorulen(null, [S0, Y1], (A0 + 900 + K) * 1000)).toStrictEqual({
      fiyat: 101,
      zaman: (A0 + K) * 1000,
    });
    // 578 sim ölçümü biçimi: gerçek son tik yanıtın son mumunun kapanışından ESKİ → yine tik (son mum aday değil).
    const tik = { fiyat: 70.5, zaman: (A0 + 1800 - 16) * 1000 };
    expect(S.sonGorulen(tik, [S0, S1], (A0 + 1800 + 16) * 1000)).toStrictEqual(
      tik,
    );
  });
});

describe('sonGorulen (X150 · KARAR 97)', () => {
  const m = (acilis: number, close: number): S.Mum => ({
    acilis,
    open: close,
    high: close,
    low: close,
    close,
    hacim: 0,
    kapanis: acilis + 900,
  });
  const DIZI = [m(0, 1), m(900, 2), m(1800, 3)]; // son mum 2700'de kapanır
  it.each([
    [
      'tik yok → son kapanmış mum',
      null,
      2000_000,
      { fiyat: 2, zaman: 1800_000 },
    ],
    [
      'oluşan mum kullanılmaz (kapanışı gelecekte)',
      null,
      2600_000,
      { fiyat: 2, zaman: 1800_000 },
    ],
    [
      // iOS 578 ölçümü: yanıtın son mumu önbellek anında oluşuyordu; closeTime geçmişe düşse de close'u o anın fiyatı.
      'yanıtın son mumu kapanmış görünse de kaynak değil → sondan bir önceki',
      null,
      2700_000,
      { fiyat: 2, zaman: 1800_000 },
    ],
    [
      'tik mumdan yeni → tik',
      { fiyat: 9, zaman: 1900_000 },
      2000_000,
      { fiyat: 9, zaman: 1900_000 },
    ],
    [
      'mum tikten yeni → mum',
      { fiyat: 9, zaman: 1700_000 },
      2000_000,
      { fiyat: 2, zaman: 1800_000 },
    ],
    [
      'eşit an → tik',
      { fiyat: 9, zaman: 1800_000 },
      2000_000,
      { fiyat: 9, zaman: 1800_000 },
    ],
  ])('%s', (_ad, tik, simdi, beklenen) => {
    expect(S.sonGorulen(tik, DIZI, simdi)).toStrictEqual(beklenen);
  });
  it('kapanmış mum da tik de yok → null; mum yoksa tik; tek mumlu yanıt kaynak vermez', () => {
    expect(S.sonGorulen(null, [m(0, 1)], 500_000)).toBeNull();
    expect(S.sonGorulen(null, [m(0, 1)], 5_000_000)).toBeNull();
    // Cihaz saati sunucudan geride: sondan bir önceki mum cihaz saatine göre henüz kapanmadı → daha eskisi (M43).
    expect(S.sonGorulen(null, DIZI, 1_000_000)).toStrictEqual({
      fiyat: 1,
      zaman: 900_000,
    });
    expect(S.sonGorulen(null, [], 500_000)).toBeNull();
    expect(S.sonGorulen({ fiyat: 4, zaman: 1 }, [], 500_000)).toStrictEqual({
      fiyat: 4,
      zaman: 1,
    });
  });
});
