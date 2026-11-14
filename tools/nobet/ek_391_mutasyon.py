#!/usr/bin/env python3
"""EK 391 mutasyon sınavı — nöbetin her yasası kendi bozulmasında 🔴, özel ad kontrolleri ✅ (Blok 391, KARAR 121).

Ağacın TR dosyaları geçici bir kopyaya alınır (depo dokunulmaz); her mutasyon yalnız kopyada uygulanır ve nöbet
`SK_EK391_KOK` / `SK_EK391_DEFTER` ile o kopyaya koşar. Karne yanındaki `ek-391-mutasyon-karnesi.txt`ye yazılır.
"""
from __future__ import annotations
import importlib.util
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

BURASI = pathlib.Path(__file__).resolve().parent
NOBET = next(p for p in BURASI.iterdir() if p.name.startswith("ek_391") and "mutasyon" not in p.name and p.suffix == ".py")
k = BURASI
while k != k.parent and not (k / ".git").exists():
    k = k.parent
KOK = k


def nobet_modulu(kok: pathlib.Path, defter: pathlib.Path):
    os.environ["SK_EK391_KOK"] = str(kok)
    os.environ["SK_EK391_DEFTER"] = str(defter)
    spec = importlib.util.spec_from_file_location("ek391", NOBET)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def kos(kok: pathlib.Path, defter: pathlib.Path, nobet: pathlib.Path = NOBET) -> tuple[int, str]:
    r = subprocess.run([sys.executable, "-I", str(nobet)], capture_output=True, text=True,
                       env={**os.environ, "SK_EK391_KOK": str(kok), "SK_EK391_DEFTER": str(defter)})
    return r.returncode, r.stdout


def kopya() -> tuple[pathlib.Path, pathlib.Path, list]:
    g = nobet_modulu(KOK, BURASI)
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="ek391-"))
    kok, defter = tmp / "kok", tmp / "defter"
    dosyalar = sorted({f for f, _, _ in g.tr_degerleri()})
    for f in dosyalar:
        (kok / f).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(KOK / f, kok / f)
        # X36 (RN Y9): TR JSON'un EN ikizi de kopyalanır — çevrilmemiş kanon istisnası ikize bakar
        for tr_son, en_son in (("/tr.json", "/en.json"), (".tr.json", ".en.json")):
            if f.endswith(tr_son) and (KOK / (f[: -len(tr_son)] + en_son)).exists():
                shutil.copy2(KOK / (f[: -len(tr_son)] + en_son), kok / (f[: -len(tr_son)] + en_son))
    # Blok 432-R: yalnız gerçek deponun işaretleri kurulur (önce dördü birden kuruluyordu → kopya her depoda iOS sanılırdı)
    for isaret in ("CryptoHighway/Localization", "src/sk/bilgi", "src/localization", "src/content/sk/i18n", "src/i18n/tr"):
        if (KOK / isaret).exists():
            (kok / isaret).mkdir(parents=True, exist_ok=True)
    shutil.copytree(BURASI, defter, ignore=shutil.ignore_patterns("*.py", "__pycache__"))
    return kok, defter, list(g.tr_degerleri())


def TRDOSYA(f: str) -> bool:
    return "/tr" in f or "tr.lproj" in f or ".tr." in f or "-tr/" in f


def ham(dosya: str, v: str) -> str:
    return json.dumps(v, ensure_ascii=False)[1:-1] if dosya.endswith(".json") else v


def enjekte(kok: pathlib.Path, satir, ek: str) -> None:
    f, _, v = satir
    p = kok / f
    t = p.read_text(encoding="utf-8")
    a = '"' + ham(f, v) + '"'
    assert a in t, (f, v[:40])
    p.write_text(t.replace(a, '"' + ham(f, v + ek) + '"', 1), encoding="utf-8")


def main() -> int:
    kok, defter, degerler = kopya()
    capa = json.loads((defter / "ek391_capa.json").read_text(encoding="utf-8"))
    capa_k = {(c["dosya"], c["anahtar"]) for c in capa}
    hedef = next(x for x in degerler if TRDOSYA(x[0]) and not x[0].endswith((".swift", ".stringsdict")) and (x[0], x[1]) not in capa_k
                 and len(x[2]) > 12 and "'" not in x[2] and '"' not in x[2] and "\\" not in x[2])
    c0 = next(c for c in capa if not c["dosya"].endswith(".swift") and c["kaynak"] == "tc")
    yedek = {p: p.read_bytes() for p in kok.rglob("*") if p.is_file()}
    dyedek = {p: p.read_bytes() for p in defter.rglob("*") if p.is_file()}

    def geri():
        for p in [q for q in kok.rglob("*") if q.is_file() and q not in yedek]:
            p.unlink()  # mutasyonun yarattığı dosya (M23 RN) kopyadan silinir
        for p, b in yedek.items():
            p.write_bytes(b)
        for p, b in dyedek.items():
            p.write_bytes(b)

    def capa_geri(k):
        p = kok / c0["dosya"]
        t = p.read_text(encoding="utf-8")
        p.write_text(t.replace('"' + ham(c0["dosya"], c0["yeni"]) + '"', '"' + ham(c0["dosya"], c0["eski"]) + '"', 1), encoding="utf-8")

    hedef_sat = f"{c0['dosya']}\t{c0['anahtar']}"

    # KARAR 123 S1 (Blok 427): kademe çapası (kaynak k123s1) eski «Tier» baytına döner → Y4 + Y7
    c1 = next((c for c in capa if c["kaynak"] == "k123s1" and not c["dosya"].endswith(".swift")), c0)

    def capa_k123(k):
        p = kok / c1["dosya"]
        t = p.read_text(encoding="utf-8")
        p.write_text(t.replace('"' + ham(c1["dosya"], c1["yeni"]) + '"', '"' + ham(c1["dosya"], c1["eski"]) + '"', 1), encoding="utf-8")

    def defter_sil(k):
        # onay 87'den beri satır onaylı defterde: iki defterden de silinirse Y5 🔴
        for ad in ("ek391_onaysiz_tr.txt", "ek391_onayli.txt"):
            p = defter / ad
            sat = p.read_text(encoding="utf-8").split("\n")
            p.write_text("\n".join(l for l in sat if l != hedef_sat), encoding="utf-8")

    def iki_defter(k):
        # satır hangi defterde değilse oraya da yazılır → iki defterde birden
        for ad in ("ek391_onaysiz_tr.txt", "ek391_onayli.txt"):
            p = defter / ad
            if hedef_sat not in p.read_text(encoding="utf-8").split("\n"):
                with open(p, "a", encoding="utf-8") as h:
                    h.write(hedef_sat + "\n")

    def taban_combo(k):
        # ters kural (onay 87 D-2): COMBO özel ad, tabana geri yazılırsa Y3 🔴
        with open(defter / "ek391_taban.txt", "a", encoding="utf-8") as h:
            h.write("\n" + "\t".join((hedef[0], hedef[1], "COMBO")) + "\n")

    kaynak = NOBET.read_text(encoding="utf-8")

    def kume_oynat(cikar: dict[str, str], ekle: dict[str, str]):
        # Y6 (KARAR 123 d): nöbetin kendi kümesi kopyada bozulur; söz kümeden çıkar ve/veya öbür kümeye eklenir
        def fn(k):
            t = kaynak
            for kume_adi, soz in cikar.items():
                bas = t.index(kume_adi + ' = kume("""')
                son = t.index('""")', bas)
                govde = t[bas:son].split("\n")
                # söz kümede yoksa (kırmızı ağaç) mutasyon boşa düşer; K0 zaten 🔴 olur
                govde = [" ".join(w for w in s.split(" ") if w != soz) if soz in s.split() else s for s in govde]
                t = t[:bas] + "\n".join(govde) + t[son:]
            for kume_adi, soz in ekle.items():
                a = kume_adi + ' = kume("""\n'
                assert t.count(a) == 1, kume_adi
                t = t.replace(a, a + soz + "\n", 1)
            return t
        return fn

    def taban_dash(k):
        # ters kural: Dash özel ad (KARAR 123 d), tabana geri yazılırsa Y3 🔴
        with open(defter / "ek391_taban.txt", "a", encoding="utf-8") as h:
            h.write("\n" + "\t".join((hedef[0], hedef[1], "Dash")) + "\n")

    # Onay 94-I (Blok 427-I): Y7c canlı baytı okuyanın sha'sına çiviler
    sat94 = f"{c1['dosya']}\t{c1['anahtar']}"

    def bayt_sapar94(k):
        p = kok / c1["dosya"]
        t = p.read_text(encoding="utf-8")
        p.write_text(t.replace('"' + ham(c1["dosya"], c1["yeni"]) + '"', '"' + ham(c1["dosya"], c1["yeni"] + ".") + '"', 1), encoding="utf-8")

    def sha94_sil(k):
        p = defter / "ek391_onay94.txt"
        p.write_text("\n".join(l for l in p.read_text(encoding="utf-8").split("\n") if not l.startswith(sat94 + "\t")), encoding="utf-8")

    def onaysiza_doner94(k):
        p = defter / "ek391_onayli.txt"
        p.write_text("\n".join(l for l in p.read_text(encoding="utf-8").split("\n") if l != sat94), encoding="utf-8")
        with open(defter / "ek391_onaysiz_tr.txt", "a", encoding="utf-8") as h:
            h.write(sat94 + "\n")

    depo_adi = nobet_modulu(KOK, BURASI).DEPO

    def swift_tier(k):
        # Y7b (Blok 427 iOS · 432-R RN): çevrilmeden çizilen literal; iOS Swift «TIER \(n)», RN TS «`TIER ${n}`»
        if depo_adi == "RN":
            ts = k / "src" / "sk" / "M23.tsx"
            ts.parent.mkdir(parents=True, exist_ok=True)
            ts.write_text("export const m23 = (tier: number) => `TIER ${tier}`;\n", encoding="utf-8")
            return
        sw = next((p for p in sorted(k.rglob("*.swift"))), None) or (k / "CryptoHighway" / "M23.swift")
        sw.parent.mkdir(parents=True, exist_ok=True)
        with open(sw, "a", encoding="utf-8") as h:
            h.write('\nlet m23 = Text("TIER \\(tier)")\n')

    ODAK = "src/sk/bilgi/icerik-tr/lfa.icerik.tr.json"

    def zincir_kopar(k):
        # RN 471 (Server 466 aynası): lfa.focus.nedir çapası iki halka (tc → soz-466); ikinci halkanın «eski»si bozulur → Y4 zincir
        p = defter / "ek391_capa.json"
        t = p.read_text(encoding="utf-8")
        a = '"eski": "Tek bir coin için kilitli süreli seans.",'
        assert t.count(a) == 1
        p.write_text(t.replace(a, '"eski": "Tek bir coin için kilitli seans.",', 1), encoding="utf-8")

    def ara_halka_canli(k):
        # RN 471: canlı bayt ara halkaya (tc'nin «yeni»si) döner → son halka tutmaz, Y4
        p = kok / ODAK
        t = p.read_text(encoding="utf-8")
        a = '"LSA: tek bir coin için kilitli süreli seans."'
        assert t.count(a) == 1
        p.write_text(t.replace(a, '"Tek bir coin için kilitli süreli seans."', 1), encoding="utf-8")

    def kaynak_oynat(eski: str, yeni: str):
        # X36: nöbetin kendi kaynağı kopyada bozulur (tek çapa)
        def fn(k):
            assert kaynak.count(eski) == 1, eski
            return kaynak.replace(eski, yeni, 1)
        return fn

    kanon = next((x for x in degerler if x[1] == "whatRemains.lore.5"), None)

    def kanon_degisir(k):
        # EN ikizinden farklı TR değeri artık kanon değil: Y9 onu görür
        assert kanon is not None, "whatRemains.lore.5 TR değeri yok"
        enjekte(k, kanon, " Again.")

    MUT = [
        ("M1 çapa eski bayta döner (Y1+Y4)", capa_geri, True, ("Y1", "Y4")),
        ("M2 yapışık «coinin» (Y1)", lambda k: enjekte(k, hedef, " coinin fiyatı"), True, ("Y1",)),
        ("M3 kesmeli «token'ları» (Y1)", lambda k: enjekte(k, hedef, " token'ları"), True, ("Y1",)),
        ("M4 «Tier'ı» (Y1)", lambda k: enjekte(k, hedef, " Tier'ı"), True, ("Y1",)),
        ("M5 büyük «TOKENLER» (Y1)", lambda k: enjekte(k, hedef, " SANAL TOKENLER"), True, ("Y1",)),
        ("M6 küçük «streak'in» (Y1)", lambda k: enjekte(k, hedef, " güncel streak'in"), True, ("Y1",)),
        ("M7 kıvrık ’ (Y2)", lambda k: enjekte(k, hedef, " Binance’ten"), True, ("Y2",)),
        ("M8 yeni cins isim «sniper'lar» (Y3)", lambda k: enjekte(k, hedef, " sniper'lar"), True, ("Y3",)),
        ("M9 tanınmayan söz «Zorblax'ı» (Y3)", lambda k: enjekte(k, hedef, " Zorblax'ı"), True, ("Y3",)),
        ("M10 defter satırı silinir (Y5)", defter_sil, True, ("Y5",)),
        ("M11 satır hem onaysız hem onaylı (Y5)", iki_defter, True, ("Y5",)),
        ("M12 ters kural: tabana özel ad «COMBO» satırı (Y3)", taban_combo, True, ("Y3",)),
        ("M13 küme kararı: COMBO OZEL'den CINS'e döner (Y6)", kume_oynat({"OZEL": "COMBO"}, {"CINS": "COMBO"}), True, ("Y6",)),
        ("M14 küme kararı: COMBO kümesiz kalır (Y6)", kume_oynat({"OZEL": "COMBO"}, {}), True, ("Y6",)),
        ("M15 küme kararı: Restore CINS'ten OZEL'e döner (Y6)", kume_oynat({"CINS": "Restore"}, {"OZEL": "Restore"}), True, ("Y6",)),
        ("M16 küme kararı: Dash OZEL'den CINS'e döner (Y6)", kume_oynat({"OZEL": "Dash"}, {"CINS": "Dash"}), True, ("Y6",)),
        ("M17 küme kararı: küçük master OZEL'e de girer (Y3 + Y6)", kume_oynat({}, {"OZEL": "master"}), True, ("Y3", "Y6")),
        ("M18 ters kural: tabana özel ad «Dash» satırı (Y3)", taban_dash, True, ("Y3",)),
        ("M19 cins «Restore'u» yeni satır (Y3)", lambda k: enjekte(k, hedef, " Restore'u yenile"), True, ("Y3",)),
        ("M20 ekisiz «TIER %d» (Y7, KARAR 123 S1)", lambda k: enjekte(k, hedef, " TIER %d"), True, ("Y7",)),
        ("M21 ekisiz küçük «1 tier kaldı» (Y7)", lambda k: enjekte(k, hedef, " 1 tier kaldı"), True, ("Y7",)),
        ("M22 kademe çapası eski «Tier» baytına döner (Y4 + Y7)", lambda k: capa_k123(k), True, ("Y4", "Y7")),
        ("M23 literal «TIER \\(n)» / «`TIER ${n}`» geri gelir (Y7b)", swift_tier, True, ("Y7b",)),
        ("M24 onay 94-I baytı sapar (Y4 + Y7c)", bayt_sapar94, True, ("Y4", "Y7c")),
        ("M25 onay 94-I sha satırı silinir (Y7c)", sha94_sil, True, ("Y7c",)),
        ("M26 onaylı satır onaysız deftere döner (Y7c)", onaysiza_doner94, True, ("Y7c",)),
        ("M27 çapa zinciri koptu (Y4, RN 471)", zincir_kopar, True, ("Y4",)),
        ("M28 canlı bayt ara halkaya döner (Y4, RN 471)", ara_halka_canli, True, ("Y4",)),
        ("M29 yapışık «stopsuz» (Y9, X36)", lambda k: enjekte(k, hedef, " stopsuz işlem"), True, ("Y9",)),
        ("M30 yapışık «stopun» (Y9, X36)", lambda k: enjekte(k, hedef, " stopun yeri"), True, ("Y9",)),
        ("M31 EN ikizi istisnası kalkar → kanon «shortened» (Y9, X36)", kaynak_oynat("        if en_ikizi(f, k) != v:\n", "        if True:\n"), True, ("Y9",)),
        ("M32 kanon satırı TR'de değişir → istisna düşer (Y9, X36)", kanon_degisir, True, ("Y9",)),
        # «suz»u kalıptan silmek eşdeğer mutant: `[a-zçğıöşü]*` kuyruğu «stopsuz»u «u»/«su…» yoluyla yine yakalar (ölçüldü).
        ("M33 Y9 söz listesi CINS yerine OZEL'den → «stopsuz» geçer (Y9, X36)", lambda k: (enjekte(k, hedef, " stopsuz işlem"), kaynak.replace("_Y9_SOZ = sorted(CINS - Y9_TR_SOZU", "_Y9_SOZ = sorted(OZEL - Y9_TR_SOZU", 1))[1], True, ("Y9",)),
        ("C8 TR sözü «bonusu» · ekisiz «stop emri» ✅ (Y9)", lambda k: enjekte(k, hedef, " bonusu stop emri"), False, ()),
        ("C1 özel ad «Standard'a» ✅", lambda k: enjekte(k, hedef, " Standard'a"), False, ()),
        ("C2 özel ad «Daily Streak'in» ✅", lambda k: enjekte(k, hedef, " Daily Streak'in"), False, ()),
        ("C3 sayı «+9'a» · kısaltma «LFA'ya» · marka «Binance'ten» ✅", lambda k: enjekte(k, hedef, " +9'a LFA'ya Binance'ten"), False, ()),
        ("C4 eksiz «token fiyatı» ✅", lambda k: enjekte(k, hedef, " token fiyatı"), False, ()),
        ("C5 kademe adı «COMBO'dan» özel ad ✅ (onay 87 D-2)", lambda k: enjekte(k, hedef, " COMBO'dan"), False, ()),
        ("C6 hamle adı «Dash'tir» özel ad ✅ (KARAR 123 d)", lambda k: enjekte(k, hedef, " Dash'tir"), False, ()),
        ("C7 yer tutucu «{{tier}}» · anahtar «pass.tier» · özel ad «Highway Pass · Premium Pass» ✅ (Y7)", lambda k: enjekte(k, hedef, " {{tier}} pass.tier Highway Pass · Premium Pass"), False, ()),
    ]
    karne, gecti = [], 0
    rc0, o0 = kos(kok, defter)
    karne.append(f"K0 bozulmamış kopya: {'✅' if rc0 == 0 else '🔴'}")
    for ad, fn, kirmizi, yasalar in MUT:
        geri()
        oyna = fn(kok)
        nobet = NOBET
        if isinstance(oyna, str):
            nobet = kok.parent / NOBET.name
            nobet.write_text(oyna, encoding="utf-8")
        rc, out = kos(kok, defter, nobet)
        ok = (rc != 0 and all(f"🔴 {y}" in out for y in yasalar)) if kirmizi else rc == 0
        gecti += ok
        karne.append(f"{'✓' if ok else '✗'} {ad} → {'🔴' if rc else '✅'}")
    geri()
    shutil.rmtree(kok.parent, ignore_errors=True)
    toplam = len(MUT)
    karne.append(f"SONUÇ {gecti}/{toplam} · K0 {'✅' if rc0 == 0 else '🔴'}")
    metin = "\n".join(karne)
    print(metin)
    (BURASI / "ek-391-mutasyon-karnesi.txt").write_text(f"# EK 391 mutasyon karnesi ({NOBET.name}, hedef {hedef[0]})\n{metin}\n", encoding="utf-8")
    return 0 if gecti == toplam and rc0 == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())  # kuyruk bilerek farklı: mutasyon betiği nöbet keşfine girmez
