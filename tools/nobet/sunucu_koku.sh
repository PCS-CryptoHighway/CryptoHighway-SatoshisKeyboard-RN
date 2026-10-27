#!/usr/bin/env bash
# SUNUCU KÖKÜ — pre-push'un Server çalışma ağacını TEK yerden çözmesi (RN Blok 505).
#
# Kusur: kanca kökü hiç sormuyordu; her nöbet kendi varsayılanına düşüyordu ve
# varsayılan `../Server`dı. Ana `Server/` klasörü canlı yerel sunucu yüzünden
# bayat uçta kalabiliyor (2026-10-27: 5453afec, origin/sk 64fd9cee). `git show
# origin/sk:` okuyanlar etkilenmez ama ÇALIŞMA AĞACINI okuyanlar (soz_402,
# lfa_ws, sk_uyanis_ayna, sanal_dolar, klasik_katalog) bayat dosyayı ölçüp
# sahte 🔴 ya da sahte ✅ veriyordu — ve hangisi olduğunu söylemiyordu.
#
# Kural (iOS `SK_SUNUCU_WORKTREE` kuralının RN eşi):
#   1. `SK_SUNUCU_KOK` verildiyse o kullanılır (göreli yol depo kökünden);
#      klasör yoksa ya da git çalışma ağacı değilse 🔴.
#   2. Verilmediyse `../Server` YALNIZ HEAD'i kendi `origin/sk`sine eşitse
#      kullanılır; değilse 🔴 ve hangi iki ucun ayrıştığı yazılır.
#   Sessiz varsayılan yok. Bulunan kök, boş olan her Server env adına yazılır
#   (önceden elle verilmiş ad ezilmez) → bütün nöbetler aynı ağacı okur.
#
# Kullanım:  eval "$(bash tools/nobet/sunucu_koku.sh <rn-kök>)"   (çıkış ≠ 0 → 🔴)
set -uo pipefail
KOK="${1:?rn kökü}"
# Ref filo yardımcısından (kardes_ref K1): `SK_SERVER_REF`, yoksa varsayılan dal.
REF="$(node "$(cd "$(dirname "$0")/../jest" && pwd)/kardesRef.js" Server ref)" || {
  echo "🔴 SUNUCU KÖKÜ: Server ref'i yardımcıdan okunamadı (tools/jest/kardesRef.js)." >&2; exit 1; }

if [ -n "${SK_SUNUCU_KOK:-}" ]; then
  case "$SK_SUNUCU_KOK" in /*) SUNUCU="$SK_SUNUCU_KOK" ;; *) SUNUCU="$KOK/$SK_SUNUCU_KOK" ;; esac
  if [ ! -d "$SUNUCU" ] || ! git -C "$SUNUCU" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo "🔴 SUNUCU KÖKÜ: SK_SUNUCU_KOK=$SK_SUNUCU_KOK git çalışma ağacı değil — nöbetler neyi ölçeceğini bilmiyor." >&2
    exit 1
  fi
else
  SUNUCU="$KOK/../Server"
  if [ ! -d "$SUNUCU" ] || ! git -C "$SUNUCU" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo "🔴 SUNUCU KÖKÜ: SK_SUNUCU_KOK verilmedi ve ../Server yok — SK_SUNUCU_KOK=<$REF ucundaki Server worktree> ver." >&2
    exit 1
  fi
  BAS="$(git -C "$SUNUCU" rev-parse HEAD 2>/dev/null)"
  UC="$(git -C "$SUNUCU" rev-parse "$REF" 2>/dev/null)"
  if [ -z "$UC" ] || [ "$BAS" != "$UC" ]; then
    echo "🔴 SUNUCU KÖKÜ: SK_SUNUCU_KOK verilmedi ve ../Server $REF ucunda değil (HEAD ${BAS:0:8} ≠ $REF ${UC:0:8})." >&2
    echo "   Çalışma ağacını okuyan nöbetler bayat dosyayı ölçerdi. SK_SUNUCU_KOK=<$REF ucundaki Server worktree> ver." >&2
    exit 1
  fi
fi

SUNUCU="$(cd "$SUNUCU" && pwd -P)"
echo "export SK_SUNUCU_KOK='$SUNUCU'"
for ad in SK_SERVER_DIR SK_AYNA_SERVER SK_SOZ402_SERVER; do
  [ -z "${!ad:-}" ] && echo "export $ad='$SUNUCU'"
done
echo "echo 'ⓘ Server kökü: $SUNUCU ($(git -C "$SUNUCU" rev-parse --short HEAD))' >&2"
exit 0
