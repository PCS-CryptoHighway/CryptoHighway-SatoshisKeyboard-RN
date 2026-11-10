# tools/perf — kare zamanı ölçeği (X114-D4-0)

`lfa-kare.sh` LFA ekranlarının kare süresini AVD'de ölçer: `dumpsys gfxinfo` sayaçlarını sıfırlar,
cihazın kendi kabuğunda dokunuşla yük verir, özeti tek satır TSV olarak yazar
(toplam kare · janky oranı · p50/p90/p95/p99 ms · kaçan vsync · yavaş UI iş parçacığı · yavaş çizim
komutu · makine yükü · ekran Hz).

```bash
bash tools/perf/lfa-kare.sh mini 40 540 1200 /tmp/lfa-kare.tsv
```

- Betik gezinmez: uygulama ölçülecek ekranda olmalı (X83 iskelesi ya da elle).
- **Göreli ölçer.** Aynı AVD, aynı dokunuş sayısı ve noktası, yakın makine yüküyle önce/sonra
  karşılaştırılır. Emülatör 60 Hz sürer; CLAUDE.md'nin 120 Hz kapısı (min fps ≥ 110,
  hitch ≤ 5 ms/s) gerçek 120 Hz cihaz ister ve burada **ölçülemedi** kalır.
- Makine yükü (`uptime`) satıra yazılır; yük yüksekken alınan ölçü karşılaştırmaya girmez.
