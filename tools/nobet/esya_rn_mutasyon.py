#!/usr/bin/env python3
"""esya_rn mutasyon koşusu (Blok 255 · 272 E6 · 272 eki 2 KARAR 103 · eki 3 onay 16 D-1/D-2 · eki 4 onay 17 KARAR 101/104 · 283 RefinementScreen · 297 KARAR 105 · 320 KARAR 110 · onay 40/43 · 334 E8 · 341 E9 · 343 item · onay 47 · onay 48 · 350 onay 52 · 354 KARAR 114 b · onay 57 · 379 259 ayna · onay 80; elle koşulur, nöbet değil).

Her mutant tek satırı değiştirir; `tools/nobet/esya_rn.py` KIRMIZI (çıkış 1) vermeli, yoksa YAŞADI.
Dosya her durumda geri yazılır.
"""
import os
import subprocess
import sys

KOK = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
NOBET = ["python3", "tools/nobet/esya_rn.py"]
LO = "src/localization/locales/tr.json"
LE = "src/localization/locales/en.json"
RS = "src/screens/RefinementScreen/index.tsx"
RST = "src/screens/RefinementScreen/components/RefinementStats.tsx"

M = [
    ("M1 item döner (cüzdan boş hâli)", LO, "\"Henüz eşya yok\"", "\"Henüz item yok\""),
    ("M2 ürün döner (Caravan boş hâli)", LO, "\"Şu an eşya yok.\"", "\"Şu an ürün yok.\""),
    ("M3 nesne girer (LFA loadout)", LO, "\"LFA eşyası bulunamadı\"", "\"LFA nesnesi bulunamadı\""),
    ("M4 trade rolünde takas döner (kilit ekranı)", LO, "pazarda al ve sat.", "pazarda takas et."),
    ("M5 kurban döner (rehber, dil-ustune satırı)", "src/sk/ekranlar/rehber/dil/tr.json",
     "\"forge.tut.rate.sacrifice.title\": \"Aynı seviye feda\"", "\"forge.tut.rate.sacrifice.title\": \"Aynı seviye kurban\""),
    # Blok 343: ayna istisnası kapandı (AYNA_ITEM boş) → iOS'tan üretilen satıra «item» dönerse kırmızı.
    ("M6 iOS'tan üretilen mağaza satırına item döner (ayna istisnası yok)", "src/sk/ekranlar/magaza/dil/tr.json",
     "seansından sonra eşya düşebilir", "seansından sonra item düşebilir"),
    ("M7 takas izni bayat (barter üçlüsü değişti)", LO,
     "hediye edilemez, takas edilemez, satılamaz", "hediye edilemez, devredilemez, satılamaz"),
    # Onay 19: defter boşaldı → defter satırına bağlı mutantlar (M8 · M9 · M26 · M27 · M41 · M46 · M55) çıktı; defter ↔ BEKLENEN
    # küme eşitliğini hata_sen sınar (M5 · M8). Defter yeniden dolunca çapa oraya döner.
    ("M10 SK ⓘ içeriğine item girer (icerik-tr)", "src/sk/bilgi/icerik-tr/inventory.icerik.tr.json",
     "öteki eşyalarının", "öteki item'larının"),
    ("M11 öge döner (Caravan arama)", LO, "\"Eşya ara…\"", "\"Öge ara…\""),
    ("M12 'trade yap' döner (karşılama)", LO, "kripto al ve sat.", "kripto trade yap."),
    ("M13 'Teklif işlem' döner (teklif başarı)", LO, "tutarındaki teklifin gönderildi.", "tutarındaki Teklif işlemin gönderildi."),
    ("M14 'BID' döner (satış geçmişi boş hâli)", LO, "eşya ya da teklif bulunamadı.", "eşya ya da BID bulunamadı."),
    ("M15 üç nokta döner (yükleniyor)", LO, "\"Yükleniyor…\"", "\"Yükleniyor...\""),
    ("M16 emir defteri Bid etiketi geri gelir (onay 15 §B istisnası yok)", LO, "\"bidShort\": \"Alış\"", "\"bidShort\": \"Bid\""),
    # Blok 272 · E6 (KARAR 98–102). Defter dışı yaprak (`walletScreen.noItems`) yalnız sözü sınar; defter satırları ayrı.
    ("M17 tıkla döner (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Henüz eşya yok — tıkla\""),
    ("M18 tık birimi döner", LO, "\"Henüz eşya yok\"", "\"Henüz eşya yok · 3 tık\""),
    ("M19 buton döner", LO, "\"Henüz eşya yok\"", "\"Henüz eşya yok — butona bas\""),
    ("M20 slot döner", LO, "\"Henüz eşya yok\"", "\"Henüz slot yok\""),
    ("M21 iç ad TR'ye girer", LO, "\"Henüz eşya yok\"", "\"Henüz eşya yok (Zustand)\""),
    ("M22 EN click döner", "src/localization/locales/en.json", "\"No items yet\"", "\"No items yet — click\""),
    ("M23 EN iç ad döner (LFA Mini kartı)", "src/localization/locales/en.json",
     "\"storeTitle\": \"📊 Saved on this device\"", "\"storeTitle\": \"📊 Store: LFA3Store\""),
    ("M24 EN button ↔ TR tuş (rehber, dil-ustune satırı)", "src/sk/ekranlar/rehber/dil/tr.json",
     "\"Sağ düğme parlar. Hızlı dokun.\"", "\"Sağ tuş parlar. Hızlı dokun.\""),
    # RN 471: TUS_IZIN boş — prototip eski «tuş + düğme» baytına dönerse istisnasız kırmızı.
    ("M25 tuş + düğme döner (istisna kapandı)", "src/sk/bilgi/icerik-tr/lfa.icerik.tr.json",
     "\"Yuva düğmeleri.\"", "\"1, 2 ve 3 tuşları ya da yuva düğmeleri.\""),
    ("M28 Pair döner (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Henüz Pair yok\""),
    ("M29 Al-Sat döner (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Henüz Al-Sat yok\""),
    # Blok 272 eki 2 · KARAR 103 (Denetim 274 §A R1–R9)
    ("M30 trade döner (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Henüz trade yok\""),
    ("M31 trader ek takılı döner (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Henüz trader'ların eşyası yok\""),
    ("M32 Trading döner (Activity kartı, SK ekran tablosu)", "src/sk/ekran/dil/tr.json",
     "\"Pro İşlem · Blockchain\"", "\"Pro Trading · Blockchain\""),
    ("M33 alım-satım döner (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Henüz alım-satım yok\""),
    ("M34 tiresiz alım satım döner (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Henüz alım satım yok\""),
    ("M35 yuva değişiminde takas döner (izin daraldı)", "src/sk/ekranlar/salon/dil/tr.json",
     "Dolu — değiştirmek için", "Dolu — takas için"),
    ("M36 mecaz takas döner (izin daraldı)", "src/sk/ekranlar/ayarlar/dil/tr.json",
     "okunurluktan ödün verilmez", "okunurluk takas edilmez"),
    ("M37 Trades filtresi Geçmiş'e döner", LO, "\"trades\": \"İşlemler\"", "\"trades\": \"Geçmiş\""),
    ("M38 Android primer trade döner", "src/sk/ekranlar/ayarlar/dil/android.json",
     "Sistem, Pazar, İşlem", "Sistem, Pazar, Trade"),
    # Blok 505: eski M39 «PİYASA · TRADE» → «İŞLEM» istisna BAYAT yolunu sınıyordu; ayna indi, AYNA_TRADE
    # boşaldı, çapa 0 kez (geçersiz). Canlı risk tersi: istisna yokken çekmece aynasına TRADE geri döner.
    ("M39 çekmece aynasına TRADE döner (AYNA_TRADE boş, istisna kapandı)", "src/sk/kabuk/dil/tr.json",
     "\"sk.bolum.market.trade\": \"PİYASA · İŞLEM\"", "\"sk.bolum.market.trade\": \"PİYASA · TRADE\""),
    ("M40 Koşullar §8 «(Real World Trading)»a döner (hukuki istisna kapandı, RN 477)", LO,
     "(gerçek dünya işlemi)", "(Real World Trading)"),
    # Blok 272 eki 3 · onay 16 D-1/D-2 (orkestra KARARI)
    ("M42 TR CPC döner (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Henüz CPC yok\""),
    ("M43 EN CPC döner (defter dışı yaprak)", "src/localization/locales/en.json", "\"No items yet\"", "\"No CPC yet\""),
    # Blok 505: Laser loadout cümlesi RN 338'de yeniden yazıldı («items coming from the server:» gitti, çapa
    # 0 kez); aynı rolün bugünkü satırı `slotsBody`.
    ("M44 EN backend döner (Laser loadout yuvaları)", "src/localization/locales/en.json",
     "the items you own from the server.", "the items you own from the backend."),
    ("M45 LFA Mini etiketi katalogdan sabit CPC'ye döner", "src/screens/LFAMiniScreen/index.tsx",
     ">{t('lfa.screen.cpc')}</Text>", ">CPC</Text>"),
    # Blok 272 eki 4 · onay 17 RN (KARAR 101 · 104)
    ("M47 tamamlanamadı döner (lonca geri çekme)", "src/sk/ekranlar/lonca/dil/tr.json",
     "\"Geri çekme tamamlanmadı\"", "\"Geri çekme tamamlanamadı\""),
    ("M48 yerleşmedi döner (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Henüz eşya yerleşmedi\""),
    ("M49 eşit seviyeli döner (deneme defteri)", "src/sk/ekranlar/defterler/dil/tr.json",
     "Aynı parça aynı seviye bir feda", "Aynı parça eşit seviyeli bir feda"),
    ("M50 TR'ye Sacrifice girer (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Henüz Sacrifice yok\""),
    ("M51 eşyaya teklif CTA'sı Teklif/Satış'a döner", LO, "\"bid\": \"Teklif Ver\"", "\"bid\": \"Teklif/Satış\""),
    ("M52 eşyaya teklif CTA'sı emir defteri sözüne kayar (Alış/Satış)", LO, "\"bid\": \"Teklif Ver\"", "\"bid\": \"Alış/Satış\""),
    ("M53 realize düğmesi Gerçekleştir'e döner", "src/sk/ekran/dil/tr.json", "\"Tümünü Kapat\"", "\"Tümünü Gerçekleştir\""),
    ("M54 realize düğmesi Realize Et olur (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Tümünü Realize Et\""),
    # Blok 272 eki 5 · onay 19 D-1 (öğe ğ yazımı) — defter yeniden doldu: satır çapaları description3'e
    # 11-11 (KARAR 132, Reader «ölü anahtarlar silinsin»): `inventory.nfts` silindi → çapa komşusu `refinement`.
    ("M56 ğ'li öğe döner (kenar çubuğu envanter)", LO, "\"items\": \"Eşyalar\",\n        \"refinement\"", "\"items\": \"Öğeler\",\n        \"refinement\""),
    # Blok 480: hukuki öğe istisnası kapandı (Şartlar Server'a eşit); M57 yeni hukuki ürün istisnasının bayatlığını sınar.
    ("M57 hukuki ürün istisnası bayat (Server §4 başlığı değişir)", LO, "\"4. SANAL ÜRÜNLER VE UYGULAMA-İÇİ SATIN ALMALAR\"", "\"4. SANAL EŞYALAR VE UYGULAMA-İÇİ SATIN ALMALAR\""),
    # Onay 22: defter yine boş → M58/M59 boş-defter kuralına (E4: defter ⊆ BEKLENEN kümeleri)
    ("M58 onaylı satır deftere geri girer (description3)", "tools/i18n/onaysiz_tr.txt", "# Defter 0 satır.\n",
     "# Defter 0 satır.\nonboarding.description3\t\"Mini oyunları keşfet, nadir eşyalar topla ve sanal portföyünü tek bir yerde büyüt.\"\n"),
    ("M59 kümeye yazılmadan deftere satır girer", "tools/i18n/onaysiz_tr.txt", "# Defter 0 satır.\n",
     "# Defter 0 satır.\nterminal.sheet.buy\t\"Satın Al\"\n"),
    # Blok 272 eki 6 · KARAR 57 f (Quantum Reforge)
    ("M60 TR katalogda Refinement döner (çekmece satırı)", LO, "\"refinement\": \"Quantum Reforge\"\n", "\"refinement\": \"Refinement\"\n"),
    ("M61 EN ekran başlığı Refinement'a döner", "src/localization/locales/en.json",
     "\"title\": \"Quantum Reforge\"", "\"title\": \"Refinement\""),
    ("M62 çekmece yedeği Refinement'a döner", "src/components/Sidebar/index.tsx",
     "refinement', 'Quantum Reforge')", "refinement', 'Refinement')"),
    # Blok 283: blok büyüdü → çapa başlık satırına; istisna kapandı → M64 yedek sözü döner
    ("M63 ekran başlığı katalog anahtarı silinir (yedeğe düşer)", LO,
     "\n  \"refinement\": {\n    \"title\": \"Quantum Reforge\",", "\n  \"refinement\": {"),
    ("M64 Refinement yedeği döner (istisna yok)", RS, "t('refinement.failed', 'Miss')", "t('refinement.failed', 'Refinement Failed')"),
    # Blok 283 · ek 8: RefinementScreen anahtarları EN+TR katalogda
    ("M67 TR katalogdan ekran anahtarı silinir", LO, "\n    \"chance\": \"Başarı Oranı\",", ""),
    ("M68 EN katalogdan ekran anahtarı silinir", LE, "\n    \"costGold\": \"Cost (Gold)\"", "\n    \"costGoldX\": \"Cost (Gold)\""),
    ("M69 yedek katalog EN'inden ayrılır", RST, "t('refinement.chance', 'Success Rate')", "t('refinement.chance', 'Success Chance')"),
    ("M70 TR değeri İngilizce kalır", LO, "\"chance\": \"Başarı Oranı\"", "\"chance\": \"Success Rate\""),
    ("M71 çok satırlı yedekte API adı döner", RS,
     "'Your items loaded, but the server did not say which ones can be reforged.'",
     "'Inventory loaded but itemCode is missing.'"),
    ("M72 EN katalog değerine API yolu girer (yedek de aynı)", LE,
     "\"noItemsBackend\": \"Your items loaded, but the server did not say which ones can be reforged.\"",
     "\"noItemsBackend\": \"Your items loaded, but the server did not say which ones can be reforged.\",\n    \"apiNot\": \"See /user/1/items\""),
    ("M73 genel hata anahtarı katalogda olmayan ada döner", RS, "t('common.error', 'Error')", "t('error', 'Error')"),
    ("M74 ekrana katalogsuz yeni anahtar girer", RST, "t('refinement.level', 'Level')", "t('refinement.levelX', 'Level')"),
    ("M75 item_stats TR anahtarı EN'den ayrılır", LO, "\"mugetsu_multiplier\": \"Mugetsu Çarpanı\"", "\"mugetsu_multiplierX\": \"Mugetsu Çarpanı\""),
    ("M77 onaylı düğme adı tek başına Reforge olur", LO, "\"refineBtn\": \"Quantum Reforge\"", "\"refineBtn\": \"Reforge\""),
    # Ek 10 · E6 ek 9 (onay 23 §D-1): item_stats ⊇ Server translationKey
    ("M78 EN item_stats Server anahtarı silinir", LE, "\"omegatsu_multiplier\": \"Omegatsu Multiplier\"", "\"omegatsu_multiplierX\": \"Omegatsu Multiplier\""),
    ("M79 TR item_stats Server anahtarı silinir", LO, "\"fire_stacks\": \"Fire Yığın Tavanı\"", "\"fire_stacksX\": \"Fire Yığın Tavanı\""),
    ("M80 TR item_stats İngilizce kalır", LO, "\"combo_damage\": \"Kombo Hasar Bonusu\"", "\"combo_damage\": \"Combo Damage Bonus\""),
    ("M81 Server blueprint okunamaz (ÖLÇÜLEMEDİ)", "tools/nobet/esya_rn.py", "show\", f\"{_sv['ref']}:src/features/items/item.blueprint.ts\"",
     "show\", f\"{_sv['ref']}:src/features/items/yok.ts\""),
    # Onay 24: defter boşaldı → deftere bağlı M82 · M83 çıktı (boş-defter kuralını M58/M59 sınar).
    # Ek 12 · E6 ek 11 (onay 24 §D-2): stat "Limit" TR tek söz «Tavanı»
    ("M84 Reforge stat etiketi Limiti olur (defter dışı)", LO, "\"aps_bonus\": \"APS Bonus Tavanı\"", "\"aps_bonus\": \"APS Bonus Limiti\""),
    ("M85 ölü cps_limit istisnası bayat", LO, "\"cps_limit\": \"CPS Limiti\"", "\"cps_limit\": \"CPS Tavanı\""),
    ("M86 CPS Master etiketi Limiti'ye döner", LO, "\"statLabel\": \"Maks. CPT Tavanı\"", "\"statLabel\": \"Maks. CPT Limiti\""),
    # Onay 30: ek 12 satırı ONAY → defterden çıktı; deftere bağlı M87 çıktı (defter satırını M102 sınar).
    # Blok 272 eki 7 · iOS 266 aynası (KARAR 104 a, tireli yazım)
    ("M65 tireli eş-seviye döner (rehber, dil-ustune satırı)", "src/sk/ekranlar/rehber/dil/tr.json",
     "\"Aynı seviye feda + 5 Boost", "\"Eş-seviye feda + 5 Boost"),
    # Onay 23: defter boşaldı → defter satırına bağlı M66 · M76 çıktı (boş-defter kuralını M58/M59 sınar).
    # Blok 297 · E6 ek 13 (KARAR 105 L2): eşya adı tek kaynak Server kataloğu; istemci ad üretmez
    ("M88 TR eşya adı Karanlık Usta'ya döner", LO, "\"name\": \"Omegatsu Master\"", "\"name\": \"Karanlık Usta\""),
    ("M89 EN bilgi başlığı Mugetsu Master'a döner", LE, "\"mugetsuTitle\": \"🌙 Omegatsu Master\"", "\"mugetsuTitle\": \"🌙 Mugetsu Master\""),
    ("M90 TR bilgi başlığına eşya kodu döner", LO, "\"fireTitle\": \"🔥 Fire Master\"", "\"fireTitle\": \"🔥 Fire Master (ITM_104)\""),
    ("M91 EN bilgi başlığı TR'den ayrılır", LE, "\"cpsMasterTitle\": \"⚡ APS Master\"", "\"cpsMasterTitle\": \"⚡ APS-Master\""),
    ("M92 Atack oyuncu metnine girer (defter dışı)", LO, "\"Henüz eşya yok\"", "\"Henüz Atack Master yok\""),
    ("M93 EN değere eşya kodu girer (defter dışı)", LE, "\"No items yet\"", "\"No items yet (ITM_001)\""),
    ("M94 mağaza esyaAdi koddan ad üretir (split)", "src/sk/ekranlar/magaza/kurallar.ts",
     "string => i.name ?? i.itemCode;", "string => i.name ?? i.itemCode.split('_').join(' ');"),
    ("M95 rozet esyaAdi harf oyunu (split'siz)", "src/sk/lfa/rozetPasif.ts",
     "ad.trim() !== '' ? ad : kod;", "ad.trim() !== '' ? ad : kod.toLowerCase();"),
    ("M96 Activity çipine istemci ad tablosu döner", "src/sk/ekranlar/aktivite/ekipman.ts",
     "export const setEsyaAdi =", "const SET_ADI = { ATACK_MASTER: 'AtackMaster' };\nexport const setEsyaAdi ="),
    ("M97 ad işlevi adı değişir (VAKUM)", "src/sk/lfa/rozetPasif.ts", "export const esyaAdi = (kod", "export const esyaAdiX = (kod"),
    ("M98 yetim listesinden anahtar düşer (yeni yetim)", "tools/nobet/esya_rn.py",
     "YETIM_STAT = {\"mugetsu_multiplier\", \"cps_limit\"}", "YETIM_STAT = {\"mugetsu_multiplier\"}"),
    ("M99 yetim listesi bayat (Server anahtarı yetim sayılır)", "tools/nobet/esya_rn.py",
     "YETIM_STAT = {\"mugetsu_multiplier\", \"cps_limit\"}", "YETIM_STAT = {\"mugetsu_multiplier\", \"cps_limit\", \"aps_bonus\"}"),
    ("M100 mağaza aynasında paket satırı adı düşer", "src/sk/ekranlar/magaza/sunucu-aynasi/sunucu.json",
     "\"name\"\n  ],\n  \"kurucuPaketSatiri\"", "\"level\"\n  ],\n  \"kurucuPaketSatiri\""),
    ("M101 sözleşme paket satırı adını okumaz", "src/sk/ekranlar/magaza/sozlesme.ts",
     "paketSatiri: ['itemCode', 'quantity', 'name'],", "paketSatiri: ['itemCode', 'quantity'],"),
    ("M103 bilgi başlığı CPS Master'a döner", LO, "\"cpsMasterTitle\": \"⚡ APS Master\"", "\"cpsMasterTitle\": \"⚡ CPS Master\""),
    ("M104 Classic kataloğu yetim ad anahtarını yeniden okur", "src/constants/items.ts",
     "nameKey: 'lfa.items.APS_MASTER.name',", "nameKey: 'lfa.items.CPS_MASTER.name',"),
    ("M105 yetim ad anahtarı Reader'sız silinir (VAKUM)", LE, "\"name\": \"CPS Master\",", "\"nameX\": \"CPS Master\","),
    ("M106 EN eşya adı CPS Master olur", LE, "\"name\": \"APS Master\"", "\"name\": \"CPS Master\""),
    # Onay 31: fireTitle + 5 rehber satırı ONAY → defter 0 satır; deftere bağlı çapalar 0-satır kuralına döndü (onay 19/22 emsali).
    ("M102 onaylı fireTitle satırı deftere geri yazılır", "tools/i18n/onaysiz_tr.txt",
     "# (onaysiz_272 + onaysiz_299 boş, aynı commit). Defter 0 satır.\n",
     "# (onaysiz_272 + onaysiz_299 boş, aynı commit). Defter 0 satır.\nlfa.classic.info.fireTitle\t\"🔥 Fire Master\"\n"),
    ("M107 Classic başlığı kısa ada döner (onay 30 #2)", LE, "\"fireTitle\": \"🔥 Fire Master\"", "\"fireTitle\": \"🔥 Fire\""),
    # Blok 299 eki (KARAR 105 e · Denetim 33 §E-1): rehber «Refine Master» boşluklu
    ("M108 TR rehber bitişik RefineMaster döner", "src/sk/ekranlar/rehber/dil/tr.json",
     "\"Her basamağı Refine Master açar\"", "\"Her basamağı RefineMaster açar\""),
    ("M109 EN rehber bitişik RefineMaster döner", "src/sk/ekranlar/rehber/dil/en.json",
     "\"Refine Master gates every rung\"", "\"RefineMaster gates every rung\""),
    ("M110 TR rehber büyük harf REFINEMASTER", "src/sk/ekranlar/rehber/dil/tr.json",
     "\"Bunların hepsinden önce: Refine Master\"", "\"Bunların hepsinden önce: REFINEMASTER\""),
    # Onay 36: 309 gövdeleri ONAY → defter 0 satır; boş-defter kuralı 309 satırı için de.
    ("M112 onaylı 309 gövde satırı deftere geri yazılır", "tools/i18n/onaysiz_tr.txt",
     "# Onay 36 (DENETIM-TR-ONAY-36-RN-2026-10-15, başka göz): 3/3 ONAY → silindi. Defter 0 satır.\n",
     "# Onay 36 (DENETIM-TR-ONAY-36-RN-2026-10-15, başka göz): 3/3 ONAY → silindi. Defter 0 satır.\nlfa.mini.info.cpsBody\t\"x\"\n"),
    ("M111 onaylı rehber 299 satırı deftere geri yazılır", "tools/i18n/onaysiz_tr.txt",
     "# (onaysiz_272 + onaysiz_299 boş, aynı commit). Defter 0 satır.\n",
     "# (onaysiz_272 + onaysiz_299 boş, aynı commit). Defter 0 satır.\nsrc/sk/ekranlar/rehber/dil/tr.json:forge.tut.gate.row.title\t\"Refine Master seviyesi\"\n"),
    # Blok 320 · E7 (KARAR 110 L2; Denetim 316 §B · §C · §F). Defter dışı yaprak (`walletScreen.noItems`) yalnız sözü sınar.
    ("M113 TR drop döner (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Henüz drop yok\""),
    ("M114 TR drop + kesmeli ek döner (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Henüz drop'ların yok\""),
    ("M115 TR kesmesiz Droplar döner (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Henüz Droplar yok\""),
    ("M116 TR büyük DROP etiketi döner (sezon, dil-ustune satırı)", "src/sk/ekranlar/sezon/dil/tr.json",
     "\"highway.earn.drop\": \"LFA düşüşü\"", "\"highway.earn.drop\": \"LFA DROP\""),
    ("M117 TR Unrealized döner (defter dışı yaprak)", LO, "\"Henüz eşya yok\"", "\"Unrealized PNL yok\""),
    ("M118 TR Gerçekleşmiş PNL döner (PnL Analysis)", LO,
     "\"realizedPnl\": \"Sonuçlanmış PNL\"", "\"realizedPnl\": \"Gerçekleşmiş PNL\""),
    ("M119 EN makronsuz dojo döner (ayarlar, dil-ustune en)", "src/sk/ekranlar/ayarlar/dil/en.json",
     "(dōjō warp emblem", "(dojo warp emblem"),
    ("M120 TR Dōjō eki kesmesiz", "src/sk/ekranlar/sezon/dil/tr.json", "\"Dōjō'ya dön\"", "\"Dōjōya dön\""),
    # Onay 43: defter 0 satır → M121/M122/M125 boş-defter kuralına (onaylı 320 satırı geri yazılırsa 🔴, onay 36/38 kalıbı).
    ("M121 onaylı capReached satırı deftere geri yazılır", "tools/i18n/onaysiz_tr.txt",
     "# Onay 43 (DENETIM-TR-ONAY-43-IOS-RN-2026-10-15, başka göz): 2/2 ONAY (capFull.hxp · capReached) → silindi. Defter 0 satır.\n",
     "# Onay 43 (DENETIM-TR-ONAY-43-IOS-RN-2026-10-15, başka göz): 2/2 ONAY (capFull.hxp · capReached) → silindi. Defter 0 satır.\nsrc/sk/ekranlar/sezon/dil/tr.json:highway.earn.capReached\t\"Sönük satırların bugünkü HXP kotası doldu. Koşuların sayılmaya devam ediyor — skor, Sanal $ ve düşüş etkilenmiyor. HXP yarın yenilenir.\"\n"),
    ("M122 onaylı capFull.hxp satırı deftere geri yazılır", "tools/i18n/onaysiz_tr.txt",
     "# Onay 43 (DENETIM-TR-ONAY-43-IOS-RN-2026-10-15, başka göz): 2/2 ONAY (capFull.hxp · capReached) → silindi. Defter 0 satır.\n",
     "# Onay 43 (DENETIM-TR-ONAY-43-IOS-RN-2026-10-15, başka göz): 2/2 ONAY (capFull.hxp · capReached) → silindi. Defter 0 satır.\nsrc/sk/ekranlar/defterler/dil/tr.json:dayLedger.day.capFull.hxp\t\"x\"\n"),
    ("M123 rehber düşüş satırında item geri gelir (ayna istisnası kapandı)", "src/sk/ekranlar/rehber/dil/tr.json",
     "\"Normal düşüş — Standard eşya\"", "\"Normal düşüş — Standard item\""),
    ("M124 düşüş satırları geri drop'a döner (rehber oranlar başlığı)", "src/sk/ekranlar/rehber/dil/tr.json",
     "\"lfa.tut.rates.title\": \"Düşüş Oranları\"", "\"lfa.tut.rates.title\": \"Drop Oranları\""),
    # Onay 40/43: onaylı satır geri gelmez · onaylı metin tabloda geri dönmez (defter boş → esya_rn E7 ONAY_320 çivisi).
    ("M125 onay 40'ta onaylı 320 satırı deftere geri yazılır", "tools/i18n/onaysiz_tr.txt",
     "# Onay 43 (DENETIM-TR-ONAY-43-IOS-RN-2026-10-15, başka göz): 2/2 ONAY (capFull.hxp · capReached) → silindi. Defter 0 satır.\n",
     "# Onay 43 (DENETIM-TR-ONAY-43-IOS-RN-2026-10-15, başka göz): 2/2 ONAY (capFull.hxp · capReached) → silindi. Defter 0 satır.\nsrc/sk/ekranlar/sezon/dil/tr.json:highway.earn.drop\t\"LFA düşüşü\"\n"),
    ("M126 capReached tabloda «Turların»a döner (onay 40 A-6)", "src/sk/ekranlar/sezon/dil/tr.json",
     "kotası doldu. Koşuların sayılmaya", "kotası doldu. Turların sayılmaya"),
    ("M127 capFull.hxp tabloda «score»a döner (onay 40 A-5)", "src/sk/ekranlar/defterler/dil/tr.json",
     "ediyor: skor, Sanal $", "ediyor: score, Sanal $"),
    # Blok 334 · E8 (KARAR 110 c realize = sonuçlanmış · 104; onay 40 D-3): «gerçekleş» yalnız adlı istisnada.
    ("M128 realize açıklaması «Gerçekleşen kâr»a döner", LO,
     "fiyatından kapatır. Sonuçlanmış kâr", "fiyatından kapatır. Gerçekleşen kâr"),  # Blok 354: çapa KARAR 114 b metnine
    ("M129 piyasa tablosu «GERÇEKLEŞEN İŞLEM»e döner", "src/sk/piyasa/dil/tr.json",
     "BUGÜN SONUÇLANMIŞ İŞLEM YOK", "BUGÜN GERÇEKLEŞEN İŞLEM YOK"),
    ("M130 defter dışı yaprağa «gerçekleşen kâr» girer", LO, "\"Henüz eşya yok\"", "\"Henüz gerçekleşen kâr yok\""),
    ("M131 emir dolumu istisnası bayatlar (söz gitti, satır kaldı)", LO, "Emrin tamamı gerçekleşti", "Emrin tamamı doldu"),
    # Onay 45: defter 334 boşaldı → M132 boş-defter kuralına; M134/M135 yalnız ONAY_334 çivisi yakalar (söz «gerçekleş» değil).
    ("M132 onaylı 334 satırı deftere geri yazılır", "tools/i18n/onaysiz_tr.txt",
     "# Onay 45 (DENETIM-TR-ONAY-45-RN-WEB-2026-10-15, başka göz): 4/4 ONAY → silindi. Defter 0 satır.\n",
     "# Onay 45 (DENETIM-TR-ONAY-45-RN-WEB-2026-10-15, başka göz): 4/4 ONAY → silindi. Defter 0 satır.\nsrc/sk/piyasa/dil/tr.json:sk.m3.piyasa.board.bos\t\"BOŞ · BUGÜN SONUÇLANMIŞ İŞLEM YOK\"\n"),
    # Blok 341 · E9 (KARAR 113 ilan + harvest rolü; Denetim 3 D-1 ilan birimi GOLD).
    ("M136 ilan başlığı «Merchant Aç»a döner", LO, '"title": "İlan Aç"', '"title": "Merchant Aç"'),
    ("M137 ilan CTA «Satışa Çıkar»a döner", LO, '"listForSale": "Listele"', '"listForSale": "Satışa Çıkar"'),
    ("M138 harvest başlığı şapkasız «Kar»", LO, '"title": "Kâr Hasadı"', '"title": "Kar Hasadı"'),
    ("M139 harvest gövdesi «hasatı»na döner", LO,
     "{{harvested}} pozisyon için sanal {{profit}} kâr hasadı.", "{{harvested}} pozisyon için sanal {{profit}} kâr hasatı."),
    ("M140 ilan hatası «sanal $»a döner (TR)", LO, "Geçerli bir GOLD miktarı gir.", "Geçerli bir sanal $ miktarı gir."),
    ("M141 ilan hatası «virtual $»a döner (EN)", LE, "Enter a valid GOLD amount.", "Enter a valid virtual $ amount."),
    ("M142 EN fiyat etiketi birimsiz döner", LE, '"price": "Price (GOLD)"', '"price": "Price"'),
    ("M143 Merchant istisnası bayatlar (kenar çubuğu adı değişti, satır kaldı)", LO, '"merchant": "Merchant"', '"merchant": "Terminal"'),
    ("M144 defter dışı yaprağa «Merchant» + TR ek girer", LO, "\"Henüz eşya yok\"", "\"Henüz Merchant'ın yok\""),
    # Onay 47: defter 341 boşaldı → M145 boş-defter kuralına; M150–M152 yalnız ONAY_341 çivisi yakalar (söz kuralı değil).
    ("M145 onaylı 341 satırı deftere geri yazılır", "tools/i18n/onaysiz_tr.txt",
     "# ONAY_341'de bayt bayt çivili. Defter 341 0 satır (aşağıdaki Blok 343 satırları ayrı okuma).\n",
     "# ONAY_341'de bayt bayt çivili. Defter 341 0 satır (aşağıdaki Blok 343 satırları ayrı okuma).\nopenMerchant.total\t\"Toplam (GOLD)\"\n"),
    ("M150 ilan toplam etiketi birimsiz döner (TR)", LO, '"total": "Toplam (GOLD)"', '"total": "Toplam"'),
    ("M151 ilan CTA onaylı metinden sapar («Satışa Çıkar»sız)", LO, '"listForSale": "Listele"', '"listForSale": "Listeye Koy"'),
    ("M152 ücretsiz hasat gövdesi onaylı metinden sapar", LO, "Ücretsiz. Devam edilsin mi?", "Ücret yok. Devam edilsin mi?"),
    # Blok 343 · KARAR 94 «item» kalanları (adlı istisna yalnız dünya adı · hukuki · köken notu).
    ("M146 lonca ilan kilidi «ITEM»e döner", "src/sk/ekranlar/lonca/dil/tr.json", "%d EŞYA TUTULUYOR", "%d ITEM TUTULUYOR"),
    ("M147 rehber satırına «item'lar» döner", "src/sk/ekranlar/rehber/dil/tr.json",
     "Tüm para birimleri ve eşyalar oyunun", "Tüm para birimleri ve item'lar oyunun"),
    # Onay 48: defter 343 boşaldı → M148 boş-defter kuralına; M149/M153 yalnız ONAY_343 çivisi yakalar (söz «item» değil).
    ("M148 onaylı 343 satırı deftere geri yazılır", "tools/i18n/onaysiz_tr.txt",
     "# Onay 48 (DENETIM-TR-ONAY-48-SERVER-RN-2026-10-15, başka göz): 4/4 ONAY → silindi (BEKLENEN_343 boş, aynı commit); onaylı metin\n",
     "# Onay 48 (DENETIM-TR-ONAY-48-SERVER-RN-2026-10-15, başka göz): 4/4 ONAY → silindi (BEKLENEN_343 boş, aynı commit); onaylı metin\nsrc/sk/ekranlar/magaza/dil/tr.json:guide.forge.i1\t\"Eşyaları 4 kademede yükselt: Standard > Paragon > Ancient > Primal Ancient\"\n"),
    ("M149 mağaza rehberi forge.i1 onaylı metinden sapar", "src/sk/ekranlar/magaza/dil/tr.json",
     "Eşyaları 4 kademede yükselt", "Eşyaları 4 aşamada yükselt"),
    ("M153 mağaza rehberi subs.i3 onaylı metinden sapar", "src/sk/ekranlar/magaza/dil/tr.json",
     "ikinci ay Standard'a döner", "üçüncü ay Standard'a döner"),
    # Blok 350: iOS a250a961'den gelen onay 52 satırları (E11 ONAY_350) — eski RN baytı dönerse yalnız çivi yakalar.
    ("M154 rehber hurts.i1.d «İşlem kızardığındaki»ne döner", "src/sk/ekranlar/rehber/dil/tr.json",
     "Pozisyon kızardığındaki", "İşlem kızardığındaki"),
    ("M155 rehber laser.sub «Master verimi» iddiasına döner (KARAR 111)", "src/sk/ekranlar/rehber/dil/tr.json",
     "\"Laser Verimi — sunucu hasadı\"", "\"Master verimi — hasat merkezi\""),
    ("M156 EN rehber laser.sub «Masters' yield»e döner", "src/sk/ekranlar/rehber/dil/en.json",
     "\"Laser Yield — server harvest\"", "\"Masters' yield — harvest hub\""),
    ("M134 piyasa board.bos onaylı metinden sapar (gerçekleş'siz)", "src/sk/piyasa/dil/tr.json",
     "BUGÜN SONUÇLANMIŞ İŞLEM YOK", "BUGÜN KAPANAN İŞLEM YOK"),
    ("M135 sefer.empty onaylı metinden sapar", "src/sk/ekranlar/sefer/dil/tr.json",
     "alır: LFA'da düşen", "alır: LFA'de düşen"),
    ("M133 realize eylemi «gerçekleştir» olarak girer (KARAR 104 eylem = kapat)", LO,
     "pozisyonun tümünü güncel piyasa fiyatlarından kapatır.", "pozisyonun tümünü güncel piyasa fiyatlarından gerçekleştirir."),
    # Blok 354 · E12 (KARAR 114 b Realize All count = 1). M157–M160 söz kuralı + çivi, M161–M163 yalnız çivi/defter yakalar,
    # M164 kod dalı (tsx; mutant önce tsc ile derlendi — DURUM Blok 354).
    ("M157 TR count = 1 gövdesi «tüm 1 … pozisyonu»na döner", LO,
     "Bu işlem, {{count}} açık pozisyonunu güncel piyasa fiyatından kapatır.",
     "Bu işlem, güncel piyasa fiyatından tüm {{count}} açık pozisyonu kapatır."),
    ("M158 EN count = 1 gövdesi \"all 1\"e döner", LE, "close your {{count}} open position at", "close all {{count}} open position at"),
    ("M159 TR count ≥ 2 «tüm {{count}} … pozisyonu»na döner", LO,
     "Bu işlem, {{count}} açık pozisyonun tümünü güncel piyasa fiyatlarından kapatır.",
     "Bu işlem, güncel piyasa fiyatlarından tüm {{count}} açık pozisyonu kapatır."),
    ("M160 TR count ≥ 2 «tamamını»na döner (düğme sözünden ayrılır)", LO, "pozisyonun tümünü güncel", "pozisyonun tamamını güncel"),
    ("M161 EN count ≥ 2 gövdesi sapar (değişmez satır)", LE,
     "close all {{count}} open positions at current market prices.", "close all {{count}} open positions at market prices."),
    ("M162 TR count = 1 iyelik düşer («tüm»süz, yalnız çivi)", LO, "açık pozisyonunu güncel", "açık pozisyonu güncel"),
    # Onay 57: defter 354 boşaldı → M163 boş-defter kuralına (onaylı satır geri yazılır); M162 yalnız ONAY_354 çivisi yakalar.
    ("M163 onaylı 354 satırı deftere geri yazılır", "tools/i18n/onaysiz_tr.txt",
     "# E12 ONAY_354'te bayt bayt çivili (ters kural: defter dışında, tabloda aynı bayt). Defter 0 veri satırı.\n",
     "# E12 ONAY_354'te bayt bayt çivili (ters kural: defter dışında, tabloda aynı bayt). Defter 0 veri satırı.\n"
     "realizeSheet.explanationOne\t\"Bu işlem, {{count}} açık pozisyonunu güncel piyasa fiyatından kapatır. Sonuçlanmış kâr ya da zararın cüzdan bakiyene yansır.\"\n"),
    ("M164 RealizeSheet count = 1 dalı kayar (tek pozisyon explanationOther okur)",
     "src/screens/TerminalScreen/Contents/CryptoContent/components/RealizeSheet/index.tsx",
     "{openCount === 1", "{openCount === 0"),
    # RN 379 + onay 80: 259 dört satırı ONAY_259'da bayt bayt (ters kural); defter 0.
    ("M165 259 ayna satırı onay baytından sapar (dil/tr.json sonGorulen)", "src/sk/terminal/dil/tr.json",
     "ÇEVRİMDIŞI · son görülen %@ · %@ önce", "ÇEVRİMDIŞI · son görülen %@ · %@ evvel"),
    ("M166 259 yerli yaş satırı onay baytından sapar (yerli.json yas.dk)", "src/sk/terminal/dil/yerli.json",
     "\"sk.terminal.grafik.yas.dk\": \"%d dk\"", "\"sk.terminal.grafik.yas.dk\": \"%d dak\""),
    ("M167 onaylı 259 satırı deftere döner (onay 80 ters kural)", "tools/i18n/onaysiz_tr.txt",
     "ONAY_259 dört satır bayt bayt, aynı commit).\n",
     "ONAY_259 dört satır bayt bayt, aynı commit).\nsrc/sk/terminal/dil/yerli.json:sk.terminal.grafik.yas.sn\t\"%d sn\"\n"),
    ("M168 ONAY_259 çivisi iOS baytından kayar (sonGorulen)", "tools/nobet/onaysiz_259.py",
     "\"ÇEVRİMDIŞI · son görülen %@ · %@ önce\",", "\"ÇEVRİMDIŞI · son görülen %@ · %@ önce.\","),
]


def main():
    tuttu, gecersiz = 0, 0
    for ad, yol, eski, yeni in M:
        p = os.path.join(KOK, yol)
        with open(p, encoding="utf-8") as f:
            asil = f.read()
        if asil.count(eski) != 1:
            print(f"{ad}: GEÇERSİZ (çapa {asil.count(eski)} kez)")
            gecersiz += 1
            continue
        try:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil.replace(eski, yeni))
            kod = subprocess.run(NOBET, cwd=KOK, capture_output=True).returncode
        finally:
            with open(p, "w", encoding="utf-8") as f:
                f.write(asil)
        if kod == 1:
            tuttu += 1
            print(f"{ad}: öldü (nobet=1)")
        else:
            print(f"{ad}: YAŞADI (nobet={kod})")
    temiz = subprocess.run(["git", "status", "--porcelain", "--", "src", "tools/nobet/esya_rn.py", "tools/i18n"],
                           cwd=KOK, capture_output=True, text=True).stdout.strip()
    print(f"\nTUTTU {tuttu}/{len(M)} · geçersiz {gecersiz}")
    print("ağaç: temiz" if not temiz else f"ağaç: KİRLİ\n{temiz}")
    sys.exit(0 if tuttu == len(M) and not temiz else 1)


if __name__ == "__main__":
    main()
