#!/usr/bin/env bash
# RN nöbetleri — tek koşucu (ANDROID-MIMARI-NOTU §7; A-0, 2026-09-28).
#
# Her nöbet tools/nobet/ altında; çıkış kodları ortak (tools/nobet/ortak.py):
#   0 🟢 yeşil · 1 🔴 kırmızı · 2 ⚪ ölçülemedi · 3 🟠 borç (bilinen, tavanda)
# Özet çıkışı:
#   1 → en az bir 🔴 (push/CI DURUR)
#   3 → 🔴 yok ama ⚪/🟠 var: YEŞİL DEĞİL, yalnız durdurmaz (`--siki` ile 1)
#   0 → hepsi 🟢
# "Sıfır kırmızı" ile "bakamadım" aynı şekle sahip olamaz: ⚪ her zaman yazılır.
#
# Kullanım: tools/nobetler.sh [--siki] [--hizli]   (--hizli: tsc/eslint/jest atlanır)
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 1
# Kanca (worktree'de) GIT_DIR'i alt süreçlere verir; `git -C ../Server|../IOS`
# okumaları o zaman RN deposuna gider ve kardeş kaynağı "yok" görünür (sahte
# 🔴/⚪, 2026-10-08 ölçüldü). Kök bulundu, cwd yeter: değişkenler temizlenir.
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_PREFIX GIT_COMMON_DIR

SIKI=0; HIZLI=0
for a in "$@"; do
  case "$a" in
    --siki) SIKI=1 ;;
    --hizli) HIZLI=1 ;;
    *) echo "bilinmeyen seçenek: $a"; exit 1 ;;
  esac
done

NOBETLER=(
  "tools/nobet/ad_taramasi.py"
  "tools/nobet/gizli_deger.py"
  "tools/nobet/cdn_yok.py"
  "tools/nobet/simulated_yok.py"
  "tools/nobet/kesme_tek.py"
  "tools/nobet/hata_sen.py"
  "tools/nobet/metin_sen.py"
  "tools/nobet/esya_rn.py"
  "tools/nobet/kaldirac_soz.py"
  "tools/nobet/canli_dil.py"
  "tools/nobet/kosullar_esitlik.py"
  "tools/nobet/yol_paritesi.py"
  "tools/nobet/i18n_parite.py"
  "tools/nobet/sk_kabuk_sozlesme.py"
  "src/sk/tema/sozlesme/nobet.sh"
  "tools/nobet/sk_uyanis_ayna.py"
  "tools/nobet/hex_yok.py"
  "tools/nobet/sanal_dolar.py"
  "tools/nobet/lfa_ws.py"
  "tools/nobet/sayi_bicim.py"
  "tools/nobet/sifir_yasasi.py"
  "tools/nobet/okunamaz_sifir.py"
  "tools/nobet/tr_bicim.py"
  "tools/nobet/ingilizce_soz.py"
  "tools/nobet/tahta_sekme.py"
  "tools/nobet/sk_streak.py"
  "tools/nobet/tr_yaratici.py"
  "tools/nobet/tr_yatirilan.py"
  "tools/nobet/tr_sayi_eki.py"
  "tools/nobet/quest_serit.py"
  "tools/nobet/cekmece_kapi.py"
  "tools/nobet/acik_kaynak.py"
  "tools/nobet/lisans_etiket_x197.py"
  "tools/nobet/sheet_dinamik_boy.py"
  "tools/nobet/toren_ses.py"
  "tools/nobet/his_ayar.py"
  "tools/nobet/his_rol.py"
  "tools/nobet/tr_pano.py"
  "tools/nobet/odul_duvari.py"
  "tools/nobet/gunluk_donus.py"
  "tools/nobet/gunluk_sahne.py"
  "tools/nobet/gunluk_hatirlatici.py"
  "tools/nobet/tahta_serit.py"
  "tools/nobet/paket_ad_oran.py"
  "tools/nobet/tally_a11y.py"
  "tools/nobet/a11y_sabit_dize.py"
  "tools/nobet/kahraman_karti.py"
  "tools/nobet/truemind_ekipman.py"
  "tools/nobet/lfa_rozet_hali.py"
  "tools/nobet/uyanis_tek_kaynak.py"
  "tools/nobet/extras_nav.py"
  "tools/nobet/kardes_ref.py"
  "tools/nobet/details_acik.py"
  "tools/nobet/cogul_okuyucu.py"
  "tools/nobet/klasik_katalog.py"
  "tools/nobet/uretec_ios_kok.py"
  "tools/nobet/cuzdan_gecmisi.py"
  "tools/nobet/laser_etki.py"
  "tools/nobet/laser_hasat.py"
  "tools/nobet/deneme_vektor.py"
  "tools/nobet/unvan_369.py"
  "tools/nobet/ek_391.py"
  "tools/nobet/soz_402.py"
  "tools/nobet/soz_428.py"
  "tools/nobet/soz_431.py"
  "tools/nobet/tirnak_461b.py"
  "tools/nobet/kalib_433.py"
  "tools/nobet/x127_siyah_rol.py"
  "tools/nobet/alt_surec.py"
  # Ekran dilimlerinin sözleşme nöbetleri (A-14…A-25; RN-2 birleşiminde orkestra ekledi)
  "src/sk/ekranlar/sefer/nobet.sh"
  "src/sk/ekranlar/train/nobet.sh"
  "src/sk/ekranlar/sosyal/sozlesme/nobet.sh"
  "src/sk/piyasa/sozlesme/nobet.sh"
  "src/sk/ekranlar/sezon/nobet.sh"
  "src/sk/ekranlar/rehber/dil/nobet.sh"
  "src/sk/ekranlar/defterler/sozlesme/nobet.sh"
  "src/sk/ekranlar/ayarlar/nobet.sh"
  "src/sk/paket/nobet.sh"
  "src/sk/ekranlar/lonca/sozlesme/nobet.sh"
  "src/sk/ekranlar/magaza/nobet.sh"
)
[ "$HIZLI" -eq 1 ] || NOBETLER+=(
  "tools/nobet/tsc_nobet.sh"
  "tools/nobet/eslint_nobet.py"
  "tools/nobet/jest_nobet.sh"
)

declare -a OZET=()
YESIL=0; KIRMIZI=0; OLCULEMEDI=0; BORC=0
SECONDS=0
for n in "${NOBETLER[@]}"; do
  if [ ! -f "$n" ]; then
    echo "🔴 VAKUM: $n yok"; KIRMIZI=$((KIRMIZI+1)); OZET+=("🔴 $n (yok)"); continue
  fi
  echo "── $n"
  case "$n" in
    *.py) python3 "$n" ;;
    *.sh) bash "$n" ;;
  esac
  kod=$?
  case "$kod" in
    0) YESIL=$((YESIL+1)); OZET+=("🟢 $(basename "$n")") ;;
    2) OLCULEMEDI=$((OLCULEMEDI+1)); OZET+=("⚪ $(basename "$n")") ;;
    3) BORC=$((BORC+1)); OZET+=("🟠 $(basename "$n")") ;;
    *) KIRMIZI=$((KIRMIZI+1)); OZET+=("🔴 $(basename "$n")") ;;
  esac
done

echo
echo "═══ NÖBET ÖZETİ (${SECONDS} sn) ═══"
printf '  %s\n' "${OZET[@]}"
echo "  🟢 $YESIL · 🔴 $KIRMIZI · 🟠 $BORC borç · ⚪ $OLCULEMEDI ölçülemedi"
if [ "$KIRMIZI" -gt 0 ]; then echo "SONUÇ: 🔴 KIRMIZI"; exit 1; fi
if [ $((BORC+OLCULEMEDI)) -gt 0 ]; then
  echo "SONUÇ: YEŞİL DEĞİL (borç/ölçülemedi var; durdurmaz)"
  [ "$SIKI" -eq 1 ] && exit 1
  exit 3
fi
echo "SONUÇ: 🟢 YEŞİL"; exit 0
