// R-14 fikstürü — Server'ın KENDİ P14 işlevleri (`p14Kalibi` · `p14Onizlemesi` · `p14GorunurDurum` · `p14Karnesi`) Server'ın
// gerçek vektöründe (tests/sk/train/vektorler/p14.json, C-P14: gerçek Binance günlük kapanışları + adım fiyatları, 12 sefer).
// Elle sayı yok; Server SERVİSİ içe alınmaz (yalnız saf işlevler). Web W-14 `karne/web/w-14/fikstur.ts` yöntemi, 12 sefere
// genişletildi. Server kökünden, onun tsx'iyle koşar; Server'a bir şey yazılmaz:
//   cd <Server kökü> && node_modules/.bin/tsx <RN>/karne/train-r14/fikstur.ts > çıktı.json
// Her sefer için:
//   onizleme  kare 2 — sefer başlangıcında, o güne dek kapanmış günlüklerle; seferin coini canlı, öteki coinler `null` (OFFLINE)
//   gorunur   kare 3 — `ac` → `ilerlet` (Server testinin `motor`u) yarı yolda durur; adımın fiyatı canlı
//   karne     kare 4 — yolun sonu → `p14Karnesi(sonuc)`
// Ek: `gostergesiz` — günlük kapanış yokken önizleme (gösterge `null`).
import fs from 'fs'
import path from 'path'
const S0 = process.cwd()
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-require-imports */
const req = (p: string): any => require(path.join(S0, p))
const { p14GorunurDurum, p14Karnesi } = req('src/features/sk-train/kalip.kayit')
const { p14Kalibi, p14Onizlemesi } = req('src/features/sk-train/kalip/zamana-yayma-p14')
const json = (p: string) => JSON.parse(fs.readFileSync(path.join(S0, p), 'utf8'))
const V = json('tests/sk/train/vektorler/p14.json')
const DERS = json('src/content/sk/train/dersler/p14.json')
const SB = DERS.sabitler
const karariOf = (c: any) => ({ sembol: c.sym, tutar: c.amount, adim: c.n, aralik: c.iv, baslangic: c.start, secim: c.pick })
const ornek = (t: number, p: number, kaynak = 'canli') => ({ openTime: t, closeTime: t, open: p, high: p, low: p, close: p, volume: 0, kaynak })
const gunSonuMumu = (T: number, c: number) => ({ openTime: T - 59_999, closeTime: T, open: c, high: c, low: c, close: c, volume: 0 })
const turu = (karar: any, dv: any) => ({ kalip: 'zamana-yayma', durum: 'ACIK', sembol: karar.sembol, aralik: '1m', karar, durumVerisi: dv, acilisMumMs: null, sonIslenenMumMs: null, dolumlar: [], oyuncuKarari: true })

function motor(v: any, adimSiniri = Infinity) {
  const gunler: [number, number][] = V.gunluk[v.cfg.sym]
  const t0 = v.cfg.basMs
  const karar = p14Kalibi.dogrula(SB, { ...karariOf(v.cfg), gunler: gunler.filter(([T]) => T < t0) })
  let dv = p14Kalibi.ac(SB, karar, { sembol: v.cfg.sym, fiyat: v.adimlar[0].dolum.p, zamanMs: t0 }).durumVerisi
  let sonGun = t0
  let son: any = null
  let sonFiyat = { p: v.adimlar[0].dolum.p, T: t0 }
  const adimlar = v.adimlar.slice(1, Math.min(v.adimlar.length, adimSiniri))
  for (const a of adimSiniri === Infinity ? [...adimlar, null] : adimlar) {
    const t = a ? a.dolum.T : v.bitis.T
    const p = a ? a.dolum.p : v.bitis.p
    const yeni = gunler.filter(([T]) => T >= sonGun && T < t).map(([T, c]) => gunSonuMumu(T, c))
    sonGun = t
    son = p14Kalibi.ilerlet(SB, turu(karar, dv), [...yeni, ornek(t, p, a ? 'canli' : v.bitis.kaynak)])
    dv = son.durumVerisi
    sonFiyat = { p, T: t }
  }
  return { dv, son, sonFiyat }
}

const onizlemesi = (v: any, gunsuz = false) => p14Onizlemesi({
  sabitler: SB,
  sorgu: { sembol: v.cfg.sym, tutar: v.cfg.amount, adim: v.cfg.n, aralik: v.cfg.iv, baslangic: v.cfg.start },
  simdiMs: v.cfg.basMs,
  kapanmisMumlar: async (s: string) => (gunsuz ? [] : (V.gunluk[s] as [number, number][]).filter(([T]) => T < v.cfg.basMs).map(([T, c]) => gunSonuMumu(T, c))),
  canli: async (s: string) => (s === v.cfg.sym ? { sembol: s, fiyat: v.adimlar[0].dolum.p, zamanMs: v.cfg.basMs } : null),
})

// Kare 2: kurulumun VARSAYILAN planı (`CFG_*`, ilk başlangıç) için önizleme — o coinin vektördeki ilk seferinin başında,
// onun ilk adım fiyatı canlı (öteki coinler `null`).
const kurulumOnizlemesi = () => {
  const cfg = { sym: SB.CFG_SYM.deger, amount: SB.CFG_AMOUNT.deger, n: SB.CFG_N.deger, iv: SB.CFG_IV.deger, start: String(SB.BASLANGICLAR.deger).split(',')[0].trim() }
  const v = V.seferler.find((x: any) => x.cfg.sym === cfg.sym)
  return onizlemesi({ ...v, cfg: { ...v.cfg, ...cfg, basMs: v.cfg.basMs } })
}

const main = async () => {
  const seferler: any[] = []
  const acilmayan: Array<{ ad: string; neden: unknown }> = []
  for (const v of V.seferler) {
    // Bu yol (sefer başı ÖNCESİ kapanmış günlükler) göstergesi kurulamayan seferi açamaz (Server 409 GOSTERGE_YOK): kayda geçer.
    try { motor(v, 2) } catch (e: any) { acilmayan.push({ ad: v.ad, neden: e?.details ?? String(e) }); continue }
    const yari = Math.max(2, Math.floor(v.adimlar.length / 2))
    const y = motor(v, yari)
    const tam = motor(v)
    seferler.push({
      ad: v.ad,
      onizleme: await onizlemesi(v),
      gorunur: p14GorunurDurum(SB, y.dv, { sembol: v.cfg.sym, fiyat: y.sonFiyat.p, zamanMs: y.sonFiyat.T }, true),
      gorunurCanlisiz: p14GorunurDurum(SB, y.dv, null, true),
      karne: p14Karnesi(tam.son.sonuc),
    })
  }
  const out = {
    kaynak: { vektor: 'Server tests/sk/train/vektorler/p14.json (C-P14)', sabitler: 'Server src/content/sk/train/dersler/p14.json' },
    sabitler: SB,
    sonucCumleleri: { en: DERS.metin.en.sonucCumleleri, tr: DERS.metin.tr.sonucCumleleri },
    seferler,
    acilmayan,
    gostergesiz: await onizlemesi(V.seferler[0], true),
    kurulum: await kurulumOnizlemesi(),
  }
  process.stdout.write(JSON.stringify(out))
}
void main()
