# Wallet Screen — RN UI Specification

## Referans Görüntü

![Wallet Screen Mockup](/Users/ustareader/.gemini/antigravity/brain/4619b417-612d-4021-a81b-fb76d90ae526/wallet_screen_design_1774905328085.png)

---

## Genel Bakış

Eski wallet ekranı (pool sistemi, CROSS/ISOLATED mod, dağıtım yüzdeleri) **komple kaldırılacak**. Yeni ekran Barbell Strategy toggle'ı merkezli, 4 bölümlü (General, Signal, Item, Crypto) basit bir yapıda olacak.

---

## Ekran Bileşenleri (Yukarıdan Aşağıya)

### 1. Hero Balance Card
- **Arka Plan:** Dark gradient, aurora borealis efektli kedi karakteri
- **Toplam Bakiye:** `$1,628` — büyük, beyaz, bold
- **Değişim:** `+$2.18 +%2.53` — küçük, cyan renk
- **Hesaplama:** `General + Signal + Item + Crypto` toplamı

### 2. Barbell Strategy Toggle
- **Kart:** Dark background, rounded corners
- **Sol:** "Barbell Strategy ⭐" başlık + "Aktif" / "Pasif" alt yazı (cyan)
- **Sağ:** Toggle switch (cyan aktif, gri pasif)

**Toggle Davranışı:**

| Toggle | strategyMode | Açıklama |
|--------|-------------|----------|
| ON ✅ | `BARBELL` | Manuel trading açık (%10 risk limiti), sinyal takip isteğe bağlı |
| OFF ⬜ | `SIGNAL_FOLLOW` | Manuel trading kapalı, sadece sinyal takip, market pozisyonları otomatik kapanır |

**API Çağrısı (toggle değiştiğinde):**
```
PATCH /wallets/strategy-mode
Headers: Authorization: Bearer <token>
Body: { "mode": "BARBELL" }  veya  { "mode": "SIGNAL_FOLLOW" }

Response: { "data": { ...walletObject, "strategyMode": "BARBELL" } }
```

> ⚠️ **SIGNAL_FOLLOW'a geçerken** açık market pozisyonları otomatik kapanır. Kullanıcıya onay dialog'u göster:
> "Barbell Strategy'yi kapatmak açık market pozisyonlarınızı otomatik kapatacaktır. Devam etmek istiyor musunuz?"

---

### 3. Kategori Kartları

Her kart aynı yapıda: cyan dot bullet + kategori adı + büyük bakiye + "Auto: %XX" alt yazı.

#### 3a. General (Serbest Bakiye)
```
• General
400$
Auto: %20
```
- **Veri:** Wallet'ın toplam serbest USD bakiyesi (market/signal pozisyonları hariç)
- **Auto %:** Bu değer şu an statik gösterilebilir (ileride dinamik yapılacak)

#### 3b. Signal (Sinyal Pozisyonları)
```
• Signal
400$
Auto: %40
```
- **Veri:** Kullanıcının açık sinyal pozisyonlarındaki toplam margin USD
- **API:** `GET /positions?query=source:SIGNAL,status:OPEN` → `marginUsd` toplamı

#### 3c. Item (Envanter Değeri)
```
• Item
98,82$
Auto: %10

Sahip Olduğunuz Item'ler          ▼ Gizle
  [icon] Item Name     Item'de %5    20$
  [icon] Item Name     Item'de %5    20$
```
- **Veri:** Kullanıcının sahip olduğu item'lerin market değeri toplamı
- **API:** `GET /users/me/items` → her item'in market fiyatı × quantity
- **Genişletilebilir:** "Sahip Olduğunuz Item'ler" → toggle açılır/kapanır
- **Item Satırı:** Icon + İsim + portföy yüzdesi + USD değer

#### 3d. Crypto (Kripto Varlıklar)
```
• Crypto
98,82$
Auto: %10

Sahip Olduğunuz Crypto'lar        ▼ Gizle
  [SOL icon] SOL    Item'de %5     20$
  [BTC icon] BTC    Item'de %5     20$
```
- **Veri:** Kullanıcının Solana wallet'ındaki kripto varlıkları
- **API:** Solana wallet bağlıysa token bakiyelerini getir, değilse "Wallet Bağla" butonu göster
- **Genişletilebilir:** "Sahip Olduğunuz Crypto'lar" → toggle açılır/kapanır

---

## API Endpoint'leri

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/wallets/me` | Wallet bilgisi (strategyMode dahil) |
| `PATCH` | `/wallets/strategy-mode` | Toggle: `{ mode: "BARBELL" \| "SIGNAL_FOLLOW" }` |
| `GET` | `/positions?query=status:OPEN` | Açık pozisyonlar (signal/market ayrımı için `source` filtrele) |
| `GET` | `/users/me/items` | Kullanıcı item envanteri |

---

## Wallet Response Örneği

```json
{
  "data": {
    "id": "uuid",
    "userId": "firebase-uid",
    "strategyMode": "BARBELL",
    "mode": "CROSS",
    "solanaPublicKey": "abc123...",
    "solanaLinkStatus": "VERIFIED",
    "poolBalances": [
      { "pool": "MAIN", "usdBalance": "46981", "usdReserved": "0" }
    ]
  }
}
```

> **Not:** `poolBalances` artık sadece MAIN pool'u içerir (diğerleri deprecated). Toplam bakiye = `poolBalances[0].usdBalance`.

---

## Renk Paleti

| Element | Renk |
|---------|------|
| Arka plan | `#0A0A0A` / `#121212` |
| Kart arka plan (açık) | `#E8E8E8` / `rgba(255,255,255,0.08)` |
| Barbell kart | `#1A1A2E` |
| Cyan accent | `#00E5CC` / `#00D4AA` |
| Metin (başlık) | `#FFFFFF` |
| Metin (alt yazı) | `#888888` |
| Toggle aktif | `#00E5CC` |
| Toggle pasif | `#555555` |

---

## Kaldırılacak Eski Bileşenler

- ❌ Pool dağıtım slider'ları (MAIN/ACTIVITY/TERMINAL/MARKET)
- ❌ CROSS / ISOLATED mod seçici
- ❌ Manual / Automatic dağıtım toggle'ı
- ❌ Pool transfer butonu
- ❌ Dağıtım yüzdeleri formu
