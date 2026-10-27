#!/usr/bin/env python3
"""SUNUCU KÖKÜ — sınama + mutasyon (RN Blok 505).

`tools/nobet/sunucu_koku.sh` geçici git depolarıyla sınanır:
  S1 SK_SUNUCU_KOK yok, ../Server HEAD = origin/sk      → ✅ kök yazılır, boş env adları dolar
  S2 SK_SUNUCU_KOK yok, ../Server HEAD ≠ origin/sk      → 🔴 (bayat ağaç)
  S3 SK_SUNUCU_KOK yok, ../Server yok                   → 🔴
  S4 SK_SUNUCU_KOK = olmayan klasör                     → 🔴
  S5 SK_SUNUCU_KOK = bayat ama açıkça verilmiş worktree → ✅ (açık seçim, sessiz varsayılan değil)
  S6 SK_SERVER_DIR önceden verilmiş                     → ezilmez
  K1 kanca: SK_SUNUCU_KOK=/yok ile pre-push nöbet koşmadan çıkış 1
Mutasyonlar betiğin kopyasında koşar; her biri en az bir sınamayı kırmızıya düşürmeli:
  M1 HEAD = origin/sk denetimi silinir    → S2 kaçmalı
  M2 SK_SUNUCU_KOK git denetimi silinir   → S4 kaçmalı
  M3 env ezme koruması silinir            → S6 kaçmalı
"""
import os
import subprocess
import sys
import tempfile

KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BETIK = os.path.join(KOK, "tools/nobet/sunucu_koku.sh")
TEMIZ = {k: v for k, v in os.environ.items()
         if k not in ("SK_SUNUCU_KOK", "SK_SERVER_DIR", "SK_AYNA_SERVER", "SK_SOZ402_SERVER")
         and not k.startswith("GIT_")}


def git(d, *a):
    subprocess.run(["git", "-C", d, *a], check=True, capture_output=True,
                   env={**TEMIZ, "GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@t",
                        "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@t"})


def sunucu(d, bayat):
    os.makedirs(d)
    git(d, "init", "-q")
    git(d, "commit", "-q", "--allow-empty", "-m", "a")
    git(d, "commit", "-q", "--allow-empty", "-m", "b")
    git(d, "update-ref", "refs/remotes/origin/sk", "HEAD")
    if bayat:
        git(d, "checkout", "-q", "HEAD~1")


def kos(betik, rn, env):
    p = subprocess.run(["bash", betik, rn], capture_output=True, text=True, env={**TEMIZ, **env})
    return p.returncode, p.stdout, p.stderr


def sinamalar(betik):
    sonuc = {}
    with tempfile.TemporaryDirectory() as t:
        t = os.path.realpath(t)
        # düzen: <t>/a/RN + <t>/a/Server (uçta) · <t>/b/RN + <t>/b/Server (bayat) · <t>/c/RN (Server yok)
        for k in "abc":
            os.makedirs(os.path.join(t, k, "RN"))
        sunucu(os.path.join(t, "a", "Server"), bayat=False)
        sunucu(os.path.join(t, "b", "Server"), bayat=True)
        kod, out, _ = kos(betik, os.path.join(t, "a", "RN"), {})
        sv = os.path.join(t, "a", "Server")
        sonuc["S1"] = kod == 0 and f"SK_SUNUCU_KOK='{sv}'" in out and f"SK_SOZ402_SERVER='{sv}'" in out
        kod, _, err = kos(betik, os.path.join(t, "b", "RN"), {})
        sonuc["S2"] = kod == 1 and "ucunda değil" in err
        kod, _, _ = kos(betik, os.path.join(t, "c", "RN"), {})
        sonuc["S3"] = kod == 1
        kod, _, _ = kos(betik, os.path.join(t, "a", "RN"), {"SK_SUNUCU_KOK": os.path.join(t, "yok")})
        sonuc["S4"] = kod == 1
        kod, out, _ = kos(betik, os.path.join(t, "c", "RN"), {"SK_SUNUCU_KOK": "../../b/Server"})
        sonuc["S5"] = kod == 0 and f"SK_SUNUCU_KOK='{os.path.join(t, 'b', 'Server')}'" in out
        kod, out, _ = kos(betik, os.path.join(t, "a", "RN"), {"SK_SERVER_DIR": "/elle"})
        sonuc["S6"] = kod == 0 and "export SK_SERVER_DIR=" not in out and "export SK_AYNA_SERVER=" in out
    return sonuc


def main():
    ok = True
    s = sinamalar(BETIK)
    for ad, v in s.items():
        print(f"{'✅' if v else '🔴'} {ad}")
        ok &= v
    p = subprocess.run(["bash", os.path.join(KOK, "tools/nobet/pre-push")], cwd=KOK, capture_output=True,
                       text=True, stdin=subprocess.DEVNULL, env={**TEMIZ, "SK_SUNUCU_KOK": "/yok-505"}, timeout=60)
    k1 = p.returncode == 1 and "Server kökü çözülemedi" in p.stdout
    print(f"{'✅' if k1 else '🔴'} K1 kanca nöbet koşmadan reddeder (çıkış {p.returncode})")
    ok &= k1
    asil = open(BETIK, encoding="utf-8").read()
    mutantlar = {
        "M1": ('[ -z "$UC" ] || [ "$BAS" != "$UC" ]', "false", "S2"),
        "M2": ('[ ! -d "$SUNUCU" ] || ! git -C "$SUNUCU" rev-parse --is-inside-work-tree >/dev/null 2>&1; then\n    echo "🔴 SUNUCU KÖKÜ: SK_SUNUCU_KOK=',
               'false; then\n    echo "🔴 SUNUCU KÖKÜ: SK_SUNUCU_KOK=', "S4"),
        "M3": ('[ -z "${!ad:-}" ] && ', "", "S6"),
    }
    with tempfile.TemporaryDirectory() as t:
        # Mutant kopyası betiğin yanındaki `../jest/kardesRef.js`i bulabilsin diye aynı düzen kurulur.
        os.makedirs(os.path.join(t, "tools", "nobet"))
        os.symlink(os.path.join(KOK, "tools", "jest"), os.path.join(t, "tools", "jest"))
        for ad, (eski, yeni, hedef) in mutantlar.items():
            if eski not in asil:
                print(f"🔴 {ad} çapa yok (betik değişti — mutantı güncelle)"); ok = False; continue
            m = os.path.join(t, "tools", "nobet", f"{ad}.sh")
            open(m, "w", encoding="utf-8").write(asil.replace(eski, yeni, 1))
            gordu = not sinamalar(m)[hedef]
            print(f"{'✅' if gordu else '🔴'} {ad} → {hedef} {'kırmızı (görüldü)' if gordu else 'KAÇTI'}")
            ok &= gordu
    print("KARNE:", "tamam" if ok else "KIRMIZI")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
