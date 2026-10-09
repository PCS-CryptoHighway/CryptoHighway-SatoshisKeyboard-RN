#!/usr/bin/env python3
"""Kardeş depo (iOS · Server) okuyan her araç ve test filo env'ini dinler (RN Blok 162).

Ölçüm (Blok 157/158): `origin/sk`yi env dinlemeden okuyan araçlar, iOS/Server ilerledikçe
env'li koşuda bile eski dalı ölçüyordu (`paket/dil.test` `SK_AYNA_IOS` dışında env okumuyordu;
11 araç sabit `origin/sk`). Tek kural iki dilde tek yerde:
  JS     `tools/jest/kardesRef.js` › `kardesKaynak('IOS' | 'Server')`
  Python `tools/nobet/ortak.py`    › `kardes_kaynak('IOS' | 'Server')`
  kök: iOS `SK_IOS_KOK` → `SK_IOS_DIR` → ../IOS · Server `SK_SERVER_DIR` → `SK_AYNA_SERVER` → ../Server
  ref: iOS `SK_IOS_REF` · Server `SK_SERVER_REF` → yoksa `origin/sk`

Yasalar (yorumlar atlanır; `src/` · `tools/` · `__tests__/`, `.js/.mjs/.ts/.tsx/.py/.sh`):
  K1 SABİT DAL — `origin/sk` (başka dal adının öneki değilse) yalnız iki yardımcıda yazılır
  K2 ENV — kardeş depoyu `git … show` ile okuyan her dosya ya yardımcıyı çağırır ya da kökü
     VE ref'i kendi `SK_*` değişkeninden alır (dilim pin'li araçlar: `SK_HIS_IOS_KOK` +
     `SK_HIS_IOS_REF` gibi)
  K3 YARDIMCI — iki yardımcı aynı env adlarını aynı sırayla okur ve varsayılan ref aynı
  K4 VAKUM — ≥ 30 `git show` okuyucusu bulunur, yardımcıyı çağıran ≥ 15
  K5 KAPI — `kosullu(…)` / `kosulluBlok(…)` koşulu bir env değişkeninin VARLIĞINA bağlanamaz
     (`process.env.SK_X` ya da ondan doğrudan atanmış ad): kardeş depo VARKEN env verilmedi diye
     test "ölçülemedi" atlanır (`paket/dil.test` ad/oran, Blok 162 ölçümü). Bu yanlış atlamayı
     filo `jest_hukum` 🔴 sayar ama pre-push `--hizli` jest koşmaz → kural burada statik
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import KOK, YESIL, KIRMIZI, bitir  # noqa: E402

AD = "kardes_ref"
YARDIMCI_JS = "tools/jest/kardesRef.js"
YARDIMCI_PY = "tools/nobet/ortak.py"
# Yardımcının KENDİ testi varsayılanı (`origin/sk`) beklenen değer olarak yazar — adlı tek istisna.
K1_ISTISNA = ("tools/jest/__tests__/kardesRef.test.ts",)
UZANTI = (".js", ".mjs", ".ts", ".tsx", ".py", ".sh")
DAL = re.compile(r"origin/sk(?![-\w])")
SHOW = re.compile(r"""['"]show['"]|\bgit\b[^\n]*(?<![-\w])show\s""")
# Çağrı sayılır, yalnız `import` sayılmaz (mutasyon M12): JS/TS `kardesKaynak(` · Python `kardes_kaynak(` ·
# kabuk `node <kardesRef.js> IOS|Server kok|ref`.
YARDIMCI_CAGRI = re.compile(r"\bkardesKaynak\(|\bkardes_kaynak\(|\b(?:IOS|Server) (?:kok|ref)\)")
KOK_ENV = re.compile(r"\bSK_\w*(?:KOK|DIR|IOS|SERVER)\b")
REF_ENV = re.compile(r"\bSK_\w*REF\b")


def yorumsuz(metin, yol):
    """Yorumları boşlukla değiştirir (satır numarası korunur)."""
    bosalt = lambda m: re.sub(r"[^\n]", " ", m.group(0))
    if yol.endswith(".py"):
        metin = re.sub(r'"""[\s\S]*?"""|\'\'\'[\s\S]*?\'\'\'', bosalt, metin)
        return "\n".join(re.sub(r"(^|\s)#.*$", r"\1", s) for s in metin.splitlines())
    if yol.endswith(".sh"):
        return "\n".join(re.sub(r"(^|\s)#.*$", r"\1", s) for s in metin.splitlines())
    metin = re.sub(r"/\*[\s\S]*?\*/", bosalt, metin)
    return "\n".join(re.sub(r"(^|[^:'\"`])//.*$", r"\1", s) for s in metin.splitlines())


def dosyalar():
    for kok in ("src", "tools", "__tests__"):
        for d, _, adlar in os.walk(os.path.join(KOK, kok)):
            if "node_modules" in d:
                continue
            for a in adlar:
                if a.endswith(UZANTI) and not a.endswith("_mutasyon.py"):
                    yield os.path.relpath(os.path.join(d, a), KOK)


def main():
    k = []
    okuyucu = yardimci_cagiran = 0
    for yol in sorted(dosyalar()):
        if yol == os.path.relpath(os.path.abspath(__file__), KOK):
            continue
        kod = yorumsuz(open(os.path.join(KOK, yol), encoding="utf-8").read(), yol)
        if yol not in (YARDIMCI_JS, YARDIMCI_PY) + K1_ISTISNA:
            for m in DAL.finditer(kod):
                satir = kod[:m.start()].count("\n") + 1
                k.append(f"K1 {yol}:{satir} sabit `origin/sk` (yardımcıdan oku)")
        if not SHOW.search(kod) or yol in (YARDIMCI_JS, YARDIMCI_PY):
            continue
        okuyucu += 1
        if YARDIMCI_CAGRI.search(kod):
            yardimci_cagiran += 1
            continue
        if not (KOK_ENV.search(kod) and REF_ENV.search(kod)):
            k.append(f"K2 {yol} kardeş depoyu okuyor ama kök + ref env'ini dinlemiyor (yardımcıyı çağır)")
    # ── K5 kapı koşulu env varlığına bağlı değil ─────────────────────────────
    for yol in sorted(dosyalar()):
        if not yol.endswith((".ts", ".tsx")) or yol.startswith("tools/jest/"):
            continue
        kod = yorumsuz(open(os.path.join(KOK, yol), encoding="utf-8").read(), yol)
        env_adlari = set(re.findall(r"\b(?:const|let)\s+(\w+)\s*=\s*process\.env\.SK_\w+\s*;", kod))
        for m in re.finditer(r"\bkosullu(?:Blok)?\(([^,]+),", kod):
            kosul = m.group(1)
            adlar = set(re.findall(r"\b\w+\b", kosul))
            if "process.env" in kosul or adlar & env_adlari:
                satir = kod[:m.start()].count("\n") + 1
                k.append(f"K5 {yol}:{satir} kardeş kapısı env değişkeninin varlığına bağlı (`{kosul.strip()}`) — kardeş VARKEN atlanır")
    # Yorumsuz okunur: env adı yalnız açıklamada geçiyorsa okunmuyor demektir (mutasyon M5/M7).
    js = yorumsuz(open(os.path.join(KOK, YARDIMCI_JS), encoding="utf-8").read(), YARDIMCI_JS) if os.path.exists(os.path.join(KOK, YARDIMCI_JS)) else ""
    py = yorumsuz(open(os.path.join(KOK, YARDIMCI_PY), encoding="utf-8").read(), YARDIMCI_PY)
    beklenen = ["SK_IOS_KOK", "SK_IOS_DIR", "SK_IOS_REF", "SK_SERVER_DIR", "SK_AYNA_SERVER", "SK_SERVER_REF"]
    if not js:
        k.append(f"K3 {YARDIMCI_JS} yok")
    else:
        for ad in beklenen:
            if ad not in js:
                k.append(f"K3 JS yardımcı `{ad}` okumuyor")
        sira_js = [js.find(a) for a in beklenen]
        if sorted(sira_js) != sira_js:
            k.append("K3 JS yardımcıda env sırası değişti")
    py_govde = py[py.find("def kardes_kaynak("):] if "def kardes_kaynak(" in py else ""
    if not py_govde:
        k.append(f"K3 {YARDIMCI_PY} `kardes_kaynak` yok")
    else:
        for ad in beklenen:
            if ad not in py_govde:
                k.append(f"K3 Python yardımcı `{ad}` okumuyor")
        sira_py = [py_govde.find(a) for a in beklenen]
        if sorted(sira_py) != sira_py:
            k.append("K3 Python yardımcıda env sırası JS'ten farklı")
    if okuyucu < 30 or yardimci_cagiran < 15:
        k.append(f"K4 VAKUM `git show` okuyucusu {okuyucu} (≥ 30) · yardımcıyı çağıran {yardimci_cagiran} (≥ 15)")
    if k:
        for x in k:
            print(f"  · {x}")
        bitir(KIRMIZI, f"{AD}: {len(k)} ihlal")
    bitir(YESIL, f"{AD}: {okuyucu} kardeş depo okuyucusu env'i dinliyor ({yardimci_cagiran} yardımcıdan, "
                 f"{okuyucu - yardimci_cagiran} dilim pin'li env'iyle) · sabit `origin/sk` yalnız 2 yardımcıda · JS = Python kuralı")


if __name__ == "__main__":
    main()
