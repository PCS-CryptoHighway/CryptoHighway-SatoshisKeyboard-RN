#!/usr/bin/env python3
"""KALİBRASYON 433-R mutasyon sınavı — nöbetin her yasası kendi bozulmasında 🔴, ters kurallar dahil (RN Blok 433-R, KARAR 128).

Nöbetin okuduğu dosyalar geçici kopyaya alınır (depo dokunulmaz); her mutasyon yalnız kopyada uygulanır, nöbet
`SK_KALIB433_KOK` / `SK_KALIB433_DEFTER` ile o kopyaya koşar ve geri yüklenir. Taban yeşil değilse sınav geçersiz.
Karne `kalib-433-mutasyon-karnesi.txt`.
"""
from __future__ import annotations
import importlib.util
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

BURASI = pathlib.Path(__file__).resolve().parent
NOBET = BURASI / "kalib_433.py"
KOK = BURASI.parents[1]
KARNE = BURASI / "kalib-433-mutasyon-karnesi.txt"
IOS_ONCE = "5ffac2fa"  # iOS 433 öncesi sk: kalibrasyon satırları yok


def modul():
    spec = importlib.util.spec_from_file_location("kalib433", NOBET)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def kos(kok: pathlib.Path, defter: pathlib.Path, ek: dict[str, str] | None = None) -> tuple[int, str]:
    r = subprocess.run([sys.executable, "-I", str(NOBET)], capture_output=True, text=True,
                       env={**os.environ, "SK_KALIB433_KOK": str(kok), "SK_KALIB433_DEFTER": str(defter), **(ek or {})})
    return r.returncode, r.stdout


def main() -> int:
    g = modul()
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="kalib433-"))
    kok, defter = tmp / "kok", tmp / "defter"
    for f in (g.TR, g.EN, g.SERVIS, g.DURUM, g.EKRAN, g.TIPLER):
        (kok / f).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(KOK / f, kok / f)
    defter.mkdir()
    shutil.copy2(BURASI / g.ONAYLI, defter / g.ONAYLI)
    for f in BURASI.glob("*onaysiz*.txt"):
        shutil.copy2(f, defter / f.name)
    yedek = {p: p.read_bytes() for p in tmp.rglob("*") if p.is_file()}
    ek: dict[str, str] = {}

    def geri():
        for p in [p for p in tmp.rglob("*") if p.is_file() and p not in yedek]:
            p.unlink()
        for p, b in yedek.items():
            p.write_bytes(b)
        ek.clear()

    def metin(f: str, a: str, b: str, kok_mu: bool = True) -> None:
        p = (kok if kok_mu else defter) / f
        t = p.read_text(encoding="utf-8")
        assert a in t, (f, a[:50])
        p.write_text(t.replace(a, b, 1), encoding="utf-8")

    TR_WO = '"sefer.calibration.error.windowOpen": "Bir kalibrasyon penceresi zaten açık.'
    EN_TOP = '"sefer.calibration.error.top": "Calibration is at its top rung."'
    MUT = [
        ("M1 K1 TR windowOpen baytı değişti", lambda: metin(g.TR, TR_WO, TR_WO.replace("zaten açık", "zaten acik"))),
        ("M2 K1 EN top baytı değişti", lambda: metin(g.EN, EN_TOP, EN_TOP.replace("top rung", "top step"))),
        ("M3 K1 defter sha'sı onay 97'den saptı", lambda: metin(g.ONAYLI, "6aa53c1a0ace", "6aa53c1a0acf", kok_mu=False)),
        ("M4 K1 defter satırı silindi", lambda: metin(g.ONAYLI, "src/sk/ekranlar/sefer/dil/tr.json\tsefer.calibration.error.top\t306d403e629a\t9fe15607b908\n", "", kok_mu=False)),
        ("M5 K1 ters kural: satır onaysız deftere döndü",
         lambda: (defter / "kalib433_onaysiz_tr.txt").write_text("src/sk/ekranlar/sefer/dil/tr.json\tsefer.calibration.error.top\n", encoding="utf-8")),
        ("M6 K1 ters kural: defterde olmayan yeni hata satırı",
         lambda: metin(g.TR, '"sefer.calibration.error.top":', '"sefer.calibration.error.yeni": "x",\n  "sefer.calibration.error.top":')),
        ("M7 K1 iOS ikizi yok (iOS 433 öncesi ref)", lambda: ek.update({"SK_IOS_REF": IOS_ONCE})),
        ("M8 K1 RN satırı silindi", lambda: metin(g.TR, '"sefer.calibration.error.top": "Kalibrasyon en üst basamakta.",\n', "")),
        ("M9 K2 uç gövde taşıyor", lambda: metin(g.SERVIS, "apiClient.post('/sefer/kalibrasyon')", "apiClient.post('/sefer/kalibrasyon', {})")),
        ("M10 K2 uç yolu değişti", lambda: metin(g.SERVIS, "apiClient.post('/sefer/kalibrasyon')", "apiClient.post('/sefer/calibrate')")),
        ("M11 K3 KAPALI 409'a bağlandı", lambda: metin(g.DURUM, "h.status === 404 && h.code === 'SEFER_KALIBRASYON_KAPALI'", "h.status === 409 && h.code === 'SEFER_KALIBRASYON_KAPALI'")),
        ("M12 K3 KAPALI OFFLINE sözüne bağlandı", lambda: metin(g.DURUM, "return skT('sk.m3.durum.kapali'", "return skT('sk.m3.durum.offline'")),
        ("M13 K3 PENCERE_ACIK top sözüne bağlandı", lambda: metin(g.DURUM, "return seferT('sefer.calibration.error.windowOpen')", "return seferT('sefer.calibration.error.top')")),
        ("M14 K3 TAVAN satırı silindi", lambda: metin(g.DURUM, "    if (h.status === 409 && h.code === 'SEFER_KALIBRASYON_TAVAN') return seferT('sefer.calibration.error.top');\n", "")),
        ("M15 K4 düğme pencere açıkken de doğar", lambda: metin(g.EKRAN, "k && k.pencere === null && b.basamak === k.basamak + 1 ? (", "k && b.basamak === k.basamak + 1 ? (")),
        ("M16 K4 düğme mevcut basamakta", lambda: metin(g.EKRAN, "k && k.pencere === null && b.basamak === k.basamak + 1 ? (", "k && k.pencere === null && b.basamak === k.basamak ? (")),
        ("M17 K4 sayaç her basamakta", lambda: metin(g.EKRAN, "k?.pencere && k.pencere.hedefBasamak === b.basamak ? (", "k?.pencere ? (")),
        ("M18 K4 sayaç tekil (çoğulsuz)", lambda: metin(g.EKRAN, "cogulTf('sefer.calibration.counter', k.pencere.hedef, ", "tf('sefer.calibration.counter', ")),
        ("M19 K4 ikinci YATIR düğmesi", lambda: metin(g.EKRAN, "<YatirDugmesi b={b} />", "<YatirDugmesi b={b} /><YatirDugmesi b={b} />")),
        ("M20 K4 rungUp istemci basamağından", lambda: metin(g.EKRAN, "yukselen === null ? undefined : d.katalog.basamaklar.find(b => b.basamak === yukselen)", "d.katalog.basamaklar.find(b => b.basamak === d.kalibrasyonBasamagi)")),
        ("M21 K5 alan yokken sıfırla dolduruldu", lambda: metin(g.TIPLER, "o.kalibrasyon === undefined || o.kalibrasyon === null ? null : kalibrasyonDurumuCoz(o.kalibrasyon)", "o.kalibrasyon ? kalibrasyonDurumuCoz(o.kalibrasyon) : { basamak: 0, pencere: null }")),
        ("M22 K5 pencere alanı isteğe bağlı", lambda: metin(g.TIPLER, "  if (!('pencere' in o)) throw new CozumHatasi('pencere');\n", "")),
        ("M23 V1 vakum: TR tablo boş", lambda: (kok / g.TR).write_text(
            '{\n  "sefer.calibration.error.windowOpen": "Bir kalibrasyon penceresi zaten açık. Artık onu yalnız zincir ilerletir.",\n'
            '  "sefer.calibration.error.top": "Kalibrasyon en üst basamakta."\n}\n', encoding="utf-8")),
    ]

    satirlar = []
    taban, cikti = kos(kok, defter)
    satirlar.append(f"taban: {taban} {cikti.strip().splitlines()[-1] if cikti.strip() else ''}")
    if taban != 0:
        print("\n".join(satirlar))
        print("⚪ taban yeşil değil — sınav geçersiz")
        return 2
    oldu = 0
    for ad, uygula in MUT:
        try:
            uygula()
            kod, cikti = kos(kok, defter, ek)
            durum = "öldü" if kod == 1 else f"YAŞADI ({kod})"
            oldu += kod == 1
            satirlar.append(f"{ad}: {durum}")
        finally:
            geri()
    son, _ = kos(kok, defter)
    satirlar.append(f"geri yükleme sonrası taban: {son}")
    satirlar.append(f"SONUÇ: {oldu}/{len(MUT)} öldü")
    shutil.rmtree(tmp)
    KARNE.write_text("# kalib_433 mutasyon karnesi (tools/nobet/kalib_433_mutasyon.py)\n" + "\n".join(satirlar) + "\n", encoding="utf-8")
    print("\n".join(satirlar))
    return 0 if oldu == len(MUT) and son == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
