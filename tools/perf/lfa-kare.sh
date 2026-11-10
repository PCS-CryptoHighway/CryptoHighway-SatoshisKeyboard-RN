#!/usr/bin/env bash
# LFA kare zamanı ölçeği (X114-D4-0). Ürün kodu değil, ölçüm aracı.
#
# Kullanım:  bash tools/perf/lfa-kare.sh <etiket> [dokunus_sayisi=40] [x=540] [y=1200] [log]
#   Önkoşul: AVD açık, uygulama ölçülecek ekranda (bu betik gezinmez).
#   1) `dumpsys gfxinfo <paket> reset` — sayaçlar sıfırlanır.
#   2) Cihazın KENDİ kabuğunda <dokunus_sayisi> kez `input tap x y` (adb gidiş-dönüşü yok;
#      her `input` ~0,2–0,4 s sürer, yani yük gerçekçi bir dokunma temposudur, sabit değil).
#   3) `dumpsys gfxinfo <paket>` özeti ayrıştırılır: toplam kare, janky oranı, p50/p90/p95/p99
#      kare süresi (ms), kaçan vsync, yavaş UI iş parçacığı, yavaş çizim komutu.
#   Çıktı: tek satır TSV (stdout); [log] verilirse sonuna eklenir.
#
# SINIR (dürüst): emülatör 60 Hz sürer. Bu betik GÖRELİ ölçer (önce/sonra, aynı AVD, aynı yük).
# CLAUDE.md 120 Hz kapısı (min fps ≥ 110, hitch ≤ 5 ms/s) gerçek 120 Hz cihaz ister; burada
# "ölçülemedi" kalır. Makine yükü sonucu oynatır: satıra `uptime` yükü de yazılır.
set -euo pipefail

ETIKET="${1:?etiket gerekli (ör. classic, mini, laser, oyun)}"
ADET="${2:-40}"
X="${3:-540}"
Y="${4:-1200}"
LOG="${5:-}"
PAKET="${SK_PAKET:-com.pcs.cryptohighway}"
ADB="${ADB:-$HOME/sk-data/android-sdk/platform-tools/adb}"

"$ADB" get-state >/dev/null 2>&1 || { echo "⚪ ölçülemedi: adb cihaz yok" >&2; exit 2; }

"$ADB" shell dumpsys gfxinfo "$PAKET" reset >/dev/null
"$ADB" shell "i=0; while [ \$i -lt $ADET ]; do input tap $X $Y; i=\$((i+1)); done"
OZET="$("$ADB" shell dumpsys gfxinfo "$PAKET")"
YUK="$(uptime | sed -E 's/.*load averages?: ([0-9.]+).*/\1/')"
HZ="$("$ADB" shell dumpsys display 2>/dev/null | grep -o 'fps=[0-9.]*' | head -1 | cut -d= -f2 || true)"

PYKOD="$(cat <<'PY'
import re, sys
etiket, adet, yuk, hz, log = sys.argv[1:6]
s = sys.stdin.read()
def bul(desen, tur=float):
    m = re.search(desen, s)
    return tur(m.group(1)) if m else None
toplam = bul(r'Total frames rendered:\s*(\d+)', int)
janky = bul(r'Janky frames:\s*(\d+)', int)
p = {k: bul(rf'{k}th percentile:\s*(\d+)ms', int) for k in (50, 90, 95, 99)}
vsync = bul(r'Number Missed Vsync:\s*(\d+)', int)
ui = bul(r'Number Slow UI thread:\s*(\d+)', int)
cizim = bul(r'Number Slow issue draw commands:\s*(\d+)', int)
if not toplam:
    print(f'⚪ ölçülemedi: {etiket} — gfxinfo kare saymadı (ekran çizmedi ya da paket yanlış)', file=sys.stderr)
    sys.exit(3)
oran = 100.0 * (janky or 0) / toplam
satir = '\t'.join(str(v) for v in [
    etiket, adet, toplam, janky, f'{oran:.1f}%', p[50], p[90], p[95], p[99], vsync, ui, cizim, f'yuk={yuk}', f'hz={hz}'])
print('etiket\tdokunus\tkare\tjanky\tjanky%\tp50\tp90\tp95\tp99\tvsync\tyavasUI\tyavasCizim\tyuk\thz')
print(satir)
if log:
    with open(log, 'a') as f:
        f.write(satir + '\n')
PY
)"
printf '%s' "$OZET" | python3 -c "$PYKOD" "$ETIKET" "$ADET" "$YUK" "${HZ:-?}" "$LOG"
