# Kök artıkları (1.3) — A-0 hijyeni, 2026-09-28

Bu klasör RN kökünden kaldırılan 1.3 dönemi araç ve not dosyalarını
**silmeden** saklar. Hiçbiri 2.0'ın çalışan yolunda değildir.

| Dosya | Neydi | Neden kökte değil |
|---|---|---|
| `cursorrules.txt` (eski `.cursorrules`) | Cursor ajanına kod-stili talimatı | 2.0'ın talimat evi `CLAUDE.md`; eski ajanın belgeleri tasarım girdisi değil |
| `agent-rules-code-style.md` (eski `.agent/rules/`) | aynı talimatın ikinci kopyası | aynı |
| `figma-export.png` | tek Figma dışa aktarımı | 2.0 anatomisi plan §0.3 + M0 taslakları |
| `fix_adb_wsl.sh` | WSL'de `adb` sarmalayıcısı | bu Mac'te WSL yok |
| `dev.sh` | WSL/Linux yolu (`$HOME/Android/Sdk`) ile Metro + `adb` döngüsü | Mac'te SDK yolu farklı; yerine `package.json` betikleri |
| `diagnostics/unity/` | Unity entegrasyon notları, `gfxinfo`/`meminfo` dökümleri | Unity R8'de (2. sürüm) geri döner; o zaman buradan okunur |

Kökten **silinen** (git geçmişinde duruyor, yeniden üretilebilir):
`eslint-errors-unstable.txt` · `eslint_output.txt` · `eslint_terminal.json` ·
`eslint_terminal_utf8.json` · `android/run_raw.log` · `android/run_filtered.log`.
