#!/usr/bin/env python3
"""Açık kaynak lisansları listesi bayat olmamalı (X151).

Android uygulamasının dağıttığı her üçüncü taraf yazılım (release JS paketi, autolink yerel
modülleri, Maven releaseRuntimeClasspath, gömülü kod/font) `android/app/src/main/assets/lisanslar/
lisanslar.html`de lisansı ve bildirimiyle yazılı olmalı (Apache-2.0 §4, MIT/BSD/ISC, OFL-1.1).
Liste elle tutulmaz: `node tools/lisans/uret.mjs` üretir; bu nöbet `--dogrula` koşar:
yarn.lock üretim kapanışı / Gradle dosyaları / yamalar / sabit metinler / üreteç kayıttaki izden
saptıysa, HTML baytı kayıtta değilse ya da kurulu paketin sürümü/lisans dosyası değiştiyse 🔴.
node_modules yoksa kurulu paket kısmı ⚪.
"""
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ortak import KOK  # noqa: E402

r = subprocess.run(["node", "tools/lisans/uret.mjs", "--dogrula"], cwd=KOK)
sys.exit(r.returncode if r.returncode in (0, 1, 2) else 1)
