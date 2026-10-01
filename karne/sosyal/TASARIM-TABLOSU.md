# A-14 · Sosyal (World Chat · Messages · DM) — iOS ↔ M0 ↔ RN tablosu (2026-10-01)

**Kaynak:** iOS `origin/sk` @ `4e6228de` `View/Main/Chat/**` + `ChatViewModel` · `DirectMessageViewModel` · `DmInboxViewModel` · `ChatModerationService` · `DmThreadsService` · `RealTimeService` (chat zarfları). Server `origin/sk` @ `07838f36` `features/chat/*` + `sockets/wssOnline.ts`. Hepsi `git show` ile salt okundu.
**Emülatör karesi: ÖLÇÜLEMEDİ** — bu Mac'te AVD yok (SDK'da `cmdline-tools` yok); kurulsa da SK kabuğu girişin arkasında ve kimlik girilmez. Tablo kod düzeyindeki birebirliği ölçer; kareler A-11'de toplu.
**M0:** `M0/m0/ch-sk-m0.html` › `ch-dm` = iskelet (`chStub`), `chat` sheet'i = WORLD · PARTY · MESSAGES · CLASH rayı. iOS bugün ray yerine **ayrı ekranlar** çiziyor; RN iOS'u izler. M0 ↔ iOS farkı iOS sahibinin (aşağıda).

| # | Yüzey | iOS (kaynak · değer) | RN (dosya · değer) | Kanıt | Kare |
|---|---|---|---|---|---|
| 1 | Dünya sohbeti açılışı | `onAppear` → `chat:subscribe {channels:[world]}` + `chat:history {channel:world, limit:50}`; `onDisappear` → unsubscribe | `useSohbet({tur:'dunya'})`: aynı iki zarf **her bağlanışta**; çıkışta unsubscribe | `ekranlar.test` açılış · çıkış · yeniden bağlanma | ölçülemedi |
| 2 | Moderasyon notu | `chat.moderation.note` üstte, her zaman (10 regular, soluk ikincil) | `ModerasyonNotu` · `bilgi` rolü · `solukIkincil` | `ekranlar.test` · mutasyon (not silindi → 🔴2) | ölçülemedi |
| 3 | Mesaj satırı | ad (sunucudan, yoksa id ilk 8; kendi → `•`) 9 semibold soluk ikincil + gövde 13 medium metin; `verbatim` | `MesajSatiri` · `ad` rolü + `satirMetni` · aynı ad kuralı · gövde olduğu gibi | `cekirdek.test` ad · `ekranlar.test` `@oya` | ölçülemedi |
| 4 | Alttan başlar | `defaultScrollAnchor(.bottom)` + yeni mesajda en alta (`karne/probe/chat.png` dersi) | `FlatList inverted`, veri yeniden eskiye | `ekranlar.test` `['3','2','1']` + `inverted` | ölçülemedi |
| 5 | Boş durum | dört parça: ⓘ → `chat.empty` → sebep → `chat.empty.cta` (alana odak) | `BosDurum` · ⓘ + `kartBasligi` + `satirMetni` soluk + `dugme`/`dugmeKutu` kapsül | `ekranlar.test` | ölçülemedi |
| 6 | Yazma şeridi | çevrimdışı satırı (`chat.offline`) · ret satırı `colorError` · sonuç satırı `colorPrimary2` · alan `rdlGirdi` köşe 8 · 300 sınırı · gönder `colorPrimary2`/soluk, boşken ya da kopukken kapalı | `YazmaSeridi` aynı üç satır · `SOSYAL_RENK` (iOS asset'ten üretilir) · `girdi` · 8 · `taslakKirp` + `maxLength` 300 · aynı kapı | `ekranlar.test` ret · çevrimdışı · 300 | ölçülemedi |
| 7 | Ret cümleleri | `ChatViewModel.cumle`: 13 kod → cümle; `CHAT_MUTED` bitişi söyler, bilinmezse süresiz | `gonderimCumlesi` — harita iOS'tan **üretilir**; susturma aynı kural | `cekirdek.test` · `sozlesme.test` (Server'ın 19 kodu → cümle; bayat yok) | — |
| 8 | Moderasyon sayfası | başkasının mesajına dokun → sheet 300: gövde · RAPORLA (`colorPrimary2` / `rdlGirdi`) · ENGELLE (`brandRed`) · not; kendi mesajına dokunuş yok | `ModerasyonSayfasi` (Modal) aynı dört öğe · `girdi` zemin · `brandRed` (temadan) · kendi satır `disabled` | `ekranlar.test` · mutasyon (ENGELLE silindi → 🔴3) | ölçülemedi |
| 9 | Rapor | `POST /chat/reports {messageId, reason: chat.report.reason}` · mesaj GİZLENMEZ | `mesajiRaporla` aynı gövde · satır yerinde | `ekranlar.test` · `sozlesme.test` REST | — |
| 10 | Engelle (dünya) | `POST /chat/blocks {userId}` · engellenenin geçmiş satırları düşer | `kullaniciyiEngelle` · `gondereniDusur` | `ekranlar.test` · mutasyon 🔴1 | — |
| 11 | Gelen kutusu | liste: `@ad` 14 semibold + son mesaj 11 soluk + rozet `min(n,99)` (`colorPrimary2` + `inkOnGold`) · kart · dokun → okundu (önce yerel) + DM | `DmGelenKutusuEkrani` · `kartBasligi` + `satirMetni` + `rozet` · `kart` rolü · aynı akış | `ekranlar.test` | ölçülemedi |
| 12 | Canlı rozet | `chatMessages` aboneliği: satır üste, sayaç +1, açık sohbetin sayacı artmaz, bilinmeyen kanal → yeniden çek | `canliDmIsle` + `useGelenKutusuCanli` (ekran açıkken) | `cekirdek.test` · `ekranlar.test` | — |
| 13 | Boş kutu | dört parça; ileri yol `pushFriends()` | `yolYurut('friends')` | `ekranlar.test` → `Profile` | ölçülemedi |
| 14 | DM açılışı | `chat:subscribe {channels:[], dmPeers:[peerId]}` + `chat:history {channel:dm, peerId}` · anahtar SUNUCUDAN | aynı · `dmKanaliMi` (tam parça) | `ekranlar.test` · mutasyon (ham anahtar → 🔴2) | ölçülemedi |
| 15 | DM bekleme | `dm.connecting` üstte + şeritte; anahtar gelene dek gönder kapalı | aynı iki yer | `ekranlar.test` | ölçülemedi |
| 16 | DM satırı | `YOU` / karşı ad; kendi satır sağda | `MesajSatiri bicim={{dm}}` · sağ hiza | `ekranlar.test` | ölçülemedi |
| 17 | DM engelle | REST + mesajlar boşalır + `router.pop()` | REST + `goBack()` | `ekranlar.test` | — |
| 18 | DM çıkışı | unsubscribe · `sohbetAcildi(nil)` · `markRead` | aynı üçü | `ekranlar.test` | — |
| 19 | Başlık | `.pageTitle(page.chat / page.dm / page.dm.inbox)` + Classic `HeaderView` | `SosyalBaslik` — itilen SK ekranının çubuğu (geri + `bolum`; `SkBosKokEkrani` ile aynı rol) | `ekranlar.test` | ölçülemedi |
| 20 | Kimlik ambiyansı | `DoctrineAtmosphere(identityAmbienceLine)` + boş durumda `worn` satırları | **yok** — RN'de kimlik seti/ambiyans yok (A-12) | — | — |

## iOS'tan bilerek farklı (bulgu → iOS sahibine)

| # | iOS bugün | RN | Gerekçe |
|---|---|---|---|
| F1 | Kendi gönderdiğin mesaj ekranda **görünmüyor** (sunucu gönderene yayınlamaz, iOS onaylı mesajı eklemiyor) | Onay (`chat:sendResult ok`) gelince sunucunun `messageId`siyle satır yazılır | uydurma değil, sunucunun kaydı; sonraki geçmiş listeyi bütünüyle değiştirir |
| F2 | Abonelik yalnız `onAppear`da; soket kopup gelince canlı mesaj **gelmez** | Her bağlanışta abonelik + geçmiş yeniden | sunucu aboneliği sokete bağlı tutar (`ws.chatChannels`) |
| F3 | DM taslağı gönderir göndermez siliniyor; ret (küfür/süre) yazılanı kaybettiriyor | Dünya gibi onayda silinir | aynı moderasyon dili; ret cümlesi yazıyı geri istemez |
| F4 | Gelen kutusu çekimi düşünce liste boşaltılıp "henüz sohbet yok" deniyor | Son bilinen liste kalır + `OFFLINE · NOT CONNECTED` (kabuk dil tablosu, boş kökle aynı rol) | plan §0.3: bağlantı yoksa OFFLINE dürüstçe |
| F5 | `chat:sendResult` her dinleyiciye gider (dünya + DM aynı anda açıksa ikisi de işler) | Gönderim defteri: yüzey yalnız kendi gönderdiğinin cevabını alır | ileride terminalin FUN CHAT paneli de aynı sokete yazacak |
| F6 | DM kanal eşleşmesi `kanal.contains(peerId)` | `dm:a|b` iki parça tam eşleşme ({ben, eş}) | bir kimliğin başka kimlikte geçtiği hâli reddeder |
| F7 | Taslak `prefix(300)` grafem sayar | UTF-16 birimi (sunucunun `length`i), vekil çifti bölünmez | emojili 300 grafem sunucuda 300'ü aşıp reddedilebilir |
| F8 | REST reddi: dünyada `ErrorMapper` genel metni, DM'de hep `*.failed` | İkisinde de: bilinen kodun cümlesi, yoksa `chat.block.failed` / `chat.report.failed` | tek moderasyon dili |
