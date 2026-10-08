#!/usr/bin/env python3
"""Sanal $ mutasyon koşusu (RN-6, 2026-10-03; elle koşulur, nöbet değil): her mutasyon tek çapayı değiştirir, hedef jest koşar,
KIRMIZI beklenir. Dosya her durumda geri yazılır; sonda git status temiz olmalı."""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
SD = "src/sk/para/sanalDolar.ts"
HEDEF_PARA = ["src/sk/para"]
HEDEF_LFA = ["src/sk/lfa"]
M = [
    ("M1 TR binlik ayraç", SD, "tr: { binlik: '.', ondalik: ',' }", "tr: { binlik: ',', ondalik: ',' }", HEDEF_PARA),
    ("M2 yarım kuruş ≥5 → >5", SD, "if (k[2] >= '5') rakam = birEkle(rakam);", "if (k[2] > '5') rakam = birEkle(rakam);", HEDEF_PARA),
    ("M3 −0 eksisi", SD, "return (o.eksi && !g.sifir ? '-' : '') + g.metin;", "return (o.eksi ? '-' : '') + g.metin;", HEDEF_PARA),
    ("M4 işaretli sıfırda +", SD, "return (o.eksi && !g.sifir ? '-' : '+') + g.metin;", "return (o.eksi && !g.sifir ? '-' : '') + g.metin;", HEDEF_PARA),
    ("M5 kısa −∞ (negatif artırma yok)", SD, "return o.eksi && /[1-9]/.test(rakam.slice(tut)) ? birEkle(ust) : ust;", "return ust;", HEDEF_PARA),
    ("M6 kademe atlama yok", SD, "if (onda.length > 4 && kademe < harfler.length - 1) {", "if (onda.length > 5 && kademe < harfler.length - 1) {", HEDEF_PARA),
    ("M7 TR bölünmez boşluk", SD, "tr: ['', '\\u00A0B', '\\u00A0Mn', '\\u00A0Mr', '\\u00A0Tn'],", "tr: ['', ' B', ' Mn', ' Mr', ' Tn'],", HEDEF_PARA),
    ("M8 min2 gruplama", SD, "(tam.length >= 5 ? grupla(tam, binlik) : tam) +", "grupla(tam, binlik) +", HEDEF_PARA),
    ("M9 P1X ÷100 kaybı", SD, "return o ? metinOndalik(bol(o, 2), dil) : '—';", "return o ? metinOndalik(bol(o, 0), dil) : '—';", HEDEF_PARA),
    ("M10 1000 altı aşağı tam", SD, "    x = Math.floor(x);\n", "    x = Math.trunc(x);\n", HEDEF_PARA),
    ("M11 seçili dil yok sayılır", SD, "export const seciliParaDili = (): ParaDili => (skDil() === 'tr' ? 'tr' : 'en');",
     "export const seciliParaDili = (): ParaDili => (skDil() === 'tr' ? 'en' : 'en');", ["src/sk/terminal/__tests__/kok.test.tsx", "src/sk/ekranlar/sefer"]),
    ("M12 teminat ÷100 yok", "src/sk/terminal/makine.ts", "  const usd = Number(p1xBakiye) / 100;", "  const usd = Number(p1xBakiye);", ["src/sk/terminal"]),
    ("M13 üst bar ham P1X", "src/sk/kabuk/ustBarOzeti.ts", "  const m = p1xMetni(p1x, dil);", "  const m = String(p1x);", ["__tests__/sk-kabuk/ustBarPara.test.ts"]),
    ("M14 Streak ×1000 yok", "src/sk/ekranlar/ilerleme/StreakHubEkrani.tsx", "p1xIsaretli(odul.k * 1000, seciliParaDili())", "p1xIsaretli(odul.k, seciliParaDili())", ["src/sk/ekranlar/ilerleme/__tests__/ekranlar.test.tsx"]),
    ("M15 Ödüller ÷100 yok", "src/sk/ekranlar/ilerleme/OdullerEkrani.tsx", "p1xMetni(k.totalPotentialRewardUsd, seciliParaDili())", "p1xMetni(Number(k.totalPotentialRewardUsd) * 100, seciliParaDili())", ["src/sk/ekranlar/ilerleme/__tests__/ekranlar.test.tsx"]),
    ("M16 Sefer oranı P1X'e döner", "src/sk/ekranlar/sefer/SeferEkrani.tsx", "tf('sefer.rate.perHour', p1xMetni(p1x, seciliParaDili()))", "tf('sefer.rate.perHour', `${p1x} P1X`)", ["src/sk/ekranlar/sefer"]),
    ("M17 Hunt dize sayıya döner", "src/sk/ekranlar/sefer/HuntEkrani.tsx", "p1xMetni(ham, seciliParaDili())", "p1xMetni(Number(ham), seciliParaDili())", ["src/sk/ekranlar/sefer"]),
    ("M18 pozisyon boyutu dilsiz", "src/sk/terminal/SkPozisyonPaneli.tsx", "deger={dolarMetni(pozisyon.sizeUsd, seciliParaDili())}", "deger={dolarMetni(pozisyon.sizeUsd, 'en')}", ["src/sk/terminal/__tests__/kok.test.tsx"]),
    ("M19 piyasa eski U+2212", SD, "  return (o.eksi && !g.sifir ? '-' : '') + g.metin;", "  return (o.eksi && !g.sifir ? '\\u2212' : '') + g.metin;", ["src/sk/piyasa", "__tests__/sk-uyanis/cekirdek.test.ts"]),
    # U3 (KARAR 66 · 67 · 68, 2026-10-08) — Gold bonusu + rozet pasifi
    ("M20 istemci çarpanı geri", "src/store/LFA/LFAStore.ts", "    const finalCombo = state.combo;\n",
     "    const u = state.equippedItems[ITEM_CODES.ULTIMATE_MASTER];\n    const finalCombo = u !== undefined ? state.combo * (calcLFAItemStats(ITEM_CODES.ULTIMATE_MASTER, u)?.usdMultiplier ?? 1) : state.combo;\n", HEDEF_LFA),
    ("M21 Gold tavanı metinden düşer", "src/localization/locales/en.json", '"bonusLine": "Gold bonus +{{p}}% · up to 1,000 Gold a day",', '"bonusLine": "Gold bonus +{{p}}%",', HEDEF_LFA),
    ("M22 rozet yuvası eski 70×", "src/screens/ActivityScreen/components/AccountInfo/index.tsx", "passiveLabel={rozetYuvasiEtiketi(badgeStatus?.activeBadge)}",
     "passiveLabel={`${badgeStatus?.activeBadge?.passives?.usdMultiplier}×`}", HEDEF_LFA),
    ("M23 uyuyan pasif Gold satırı basar", "src/sk/lfa/rozetPasif.ts", "  if (!r || r.itemCode !== ULTIMATE_KODU || pasifDurumu(r) === 'DORMANT') return null;",
     "  if (!r || r.itemCode !== ULTIMATE_KODU) return null;", HEDEF_LFA),
    ("M24 uyku toast'ı her görüşte", "src/sk/lfa/rozetPasif.ts", "  if (durum === 'DORMANT') return gosterildi ? 'yok' : 'goster';",
     "  if (durum === 'DORMANT') return 'goster';", HEDEF_LFA),
    ("M25 uyuyan seçim listeden düşer", "src/screens/LfaEquipmentScreen/index.tsx", "                    ...(badgeSlot.selectedPassive &&\n",
     "                    ...(false && badgeSlot.selectedPassive &&\n", HEDEF_LFA),
    ("M26 passive_not_owned eşlemesi yok", "src/utils/error.ts", "  PASSIVE_NOT_OWNED: {\n    code: 'PASSIVE_NOT_OWNED',",
     "  PASSIVE_NOT_OWNED_X: {\n    code: 'PASSIVE_NOT_OWNED',", HEDEF_LFA),
    ("M27 seçici sahip olunmayanı da listeler", "src/screens/LfaEquipmentScreen/index.tsx", "                    ...badgeSlot.availablePassives,\n",
     "                    ...badgeSlot.availablePassives,\n                    ...(badgeStatus?.setItems ?? []).map(i => i.itemCode),\n", HEDEF_LFA),
    ("M28 DORMANT seviye yazar", "src/sk/lfa/rozetPasif.ts", "  if (durum !== 'DORMANT' && typeof r.passiveLevel === 'number') {",
     "  if (typeof r.passiveLevel === 'number' || durum === 'DORMANT') {", HEDEF_LFA),
]


def jest(hedef):
    komut = ["perl", "-e", "alarm 600; exec @ARGV", "npx", "jest", "--silent", *hedef]
    r = subprocess.run(komut, cwd=KOK, capture_output=True, text=True)
    son = [s for s in (r.stdout + r.stderr).splitlines() if s.startswith("Tests:")]
    return r.returncode, (son[-1] if son else "(Tests satırı yok)")


def main():
    sonuc = []
    for ad, yol, eski, yeni, hedef in M:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            sonuc.append((ad, "ÇAPA YOK", f"{asil.count(eski)} eşleşme"))
            print(f"{ad}: ÇAPA YOK · {asil.count(eski)} eşleşme", flush=True)
            continue
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni, 1))
            kod, ozet = jest(hedef)
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        sonuc.append((ad, "ÖLDÜ ✓" if kod != 0 else "YAŞADI ✗", ozet))
        print(f"{ad}: {sonuc[-1][1]} · {ozet}", flush=True)
    durum = subprocess.run(["git", "status", "--short"], cwd=KOK, capture_output=True, text=True).stdout
    olen = sum(1 for _a, s, _o in sonuc if s.startswith("ÖLDÜ"))
    print(f"\nMUTASYON {olen}/{len(M)} öldü · git status: {'temiz' if not durum.strip() else durum}")
    sys.exit(0 if olen == len(M) and not durum.strip() else 1)


if __name__ == "__main__":
    main()
