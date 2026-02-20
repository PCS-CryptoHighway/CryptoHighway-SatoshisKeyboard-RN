# Unity Multi-Scene Architecture Guide

**Tarih:** 20 Şubat 2026
**Uygulama:** `com.pcs.cryptohighway`
**Hedef:** Tek bir Unity export içinde 3-5 farklı oyun scene'ini yönetmek.
**Platformlar:** Android (React Native) + iOS (Swift native — ayrı proje)

> **IMPORTANT:** Unity kodu **platform-agnostik** yazılmalıdır. Android tarafı bu projede
> React Native ile entegre edilirken, iOS tarafı ayrı bir Swift projede entegre ediliyor.
> SceneRouter, IGameBridge ve tüm C# kodları `#if UNITY_ANDROID / UNITY_IOS` gibi
> platform dallanmaları gerektirmemeli — yalnızca RN/Swift'e mesaj gönderme katmanı
> platforma özel olmalıdır (bkz. Bölüm 9: Platform-Agnostik Tasarım).

---

## Otomatik Uyumluluk (Backward Compatibility)

RN tarafı **dual-mode** çalışır — SceneRouter olsun ya da olmasın:

| Durum | RN Davranışı |
|-------|-------------|
| Unity **SceneRouter yok** (mevcut durum) | Eski format: `postMessage('MergeFall', 'MergeFallLoadData', ...)` — her şey eskisi gibi çalışır |
| Unity **SceneRouter var** (yeni export) | Yeni format: `postMessage('SceneRouter', 'LoadScene', 'MergeFall')` — otomatik geçer |

**Nasıl çalışıyor:** Unity başladığında SceneRouter varsa `ROUTER_AVAILABLE` mesajı gönderir. RN bu mesajı alırsa yeni protokole geçer. Mesaj gelmezse eski protokolde kalır. **Hiçbir config, flag veya build farkı gerekmez.**

Bu sayede:
- Lansmana **SceneRouter olmadan** çıkabilirsiniz — MergeFall aynen çalışır
- Unity ekibi hazır olduğunda yeni export yüklersiniz — RN otomatik algılar
- İki güncellemenin aynı anda çıkması **gerekmez**

## Unity Validation Checklist (Net 1-7)

Unity ekibi "hangi madde eksik" karismamasi icin bu liste birebir takip edilmelidir:

1. Build Settings:
- `Bootstrap` scene index `0`
- `MergeFall` scene listede

2. Bootstrap sahnesinde aktif GameObject:
- Isim birebir `SceneRouter` (veya alternatifte `SceneRoute`)
- Script bagli ve obje aktif

3. Router method imzalari:
- `public void LoadScene(string sceneName)`
- `public void UnloadScene(string unused)` (veya parametresiz overload)
- `public void ReceiveToken(string json)`

4. Router acilista host'a hazir mesaji atar:
- `SendMessageToHost("ROUTER_AVAILABLE");`

5. Scene yuklenince hazir mesaji atar:
- `SendMessageToHost("SCENE_READY:MergeFall");`

6. Android bridge class adi birebir:
- `com.cryptohighwayrn.unity.UnityModule`

7. Gecis doneminde legacy fallback korunur:
- `MergeFallLoadData(string json)`
- `OnMessageFromReact(string msg)`

### 4. Maddeyi Nasil Eklerler? (Copy/Paste)

Eger Unity tarafinda zaten `SceneRouter` (veya `SceneRoute`) scripti varsa ve sadece 4. madde eksikse:

1. `Awake()` icine, `DontDestroyOnLoad(gameObject);` satirindan hemen sonra su satiri ekleyin:

```csharp
SendMessageToHost("ROUTER_AVAILABLE");
```

2. `SendMessageToHost` metodu yoksa asagidaki minimum Android bridge kodunu ekleyin:

```csharp
using UnityEngine;

private void SendMessageToHost(string message)
{
#if UNITY_ANDROID && !UNITY_EDITOR
    try
    {
        using (var unityModule = new AndroidJavaClass("com.cryptohighwayrn.unity.UnityModule"))
        {
            unityModule.CallStatic("onMessageFromUnity", message);
        }
    }
    catch (System.Exception e)
    {
        Debug.LogError("[SceneRouter] Android SendMessage failed: " + e.Message);
    }
#else
    Debug.Log("[SceneRouter] Editor message (no host): " + message);
#endif
}
```

3. Dogrulama:
- Uygulamayi acinca logcat'te su mesaji gorun:
  - `onMessageFromUnity: ROUTER_AVAILABLE`
- RN tarafinda da su log gorunmeli:
  - `[UnityGameLayer] Router available message received: ROUTER_AVAILABLE`

---

## Genel Mimari

React Native tarafında artık **tek bir UnityPlayer** ve **tek bir UnityView** kullanılıyor. Bu view hiçbir zaman destroy edilmiyor — sadece pause/resume ve show/hide yapılıyor. Scene geçişleri tamamen **mesaj tabanlı** olacak.

```
┌─────────────────────────────────────────────────────┐
│  React Native                                       │
│                                                     │
│  UnityGameLayer (persistent, never unmounts)         │
│    └── UnityView (native SurfaceView)               │
│                                                     │
│  useUnityScene('MergeFall')                         │
│    - focus  → resume + LoadScene('MergeFall')       │
│    - blur   → UnloadScene + pause                   │
│    - token  → ReceiveToken(JSON)                    │
│                                                     │
├─────────── postMessage / onUnityMessage ────────────┤
│                                                     │
│  Unity                                              │
│                                                     │
│  SceneRouter (DontDestroyOnLoad, persistent)        │
│    ├── LoadScene(sceneName)                         │
│    ├── UnloadScene()                                │
│    ├── ReceiveToken(json)                           │
│    └── dispatches events to active scene            │
│                                                     │
│  Scenes (loaded additively):                        │
│    ├── MergeFall                                    │
│    ├── MineRift                                     │
│    └── FightArena (gelecek)                         │
└─────────────────────────────────────────────────────┘
```

---

## 1. SceneRouter — Oluşturulması Gereken Ana Bileşen

Unity projesinde `DontDestroyOnLoad` ile yaşayan kalıcı bir `SceneRouter` GameObject oluşturun. Bu nesne **hiçbir scene'a ait olmamalı**, başlangıç scene'inde yaratılıp sonsuza kadar yaşamalı.

### SceneRouter.cs

```csharp
using UnityEngine;
using UnityEngine.SceneManagement;
using System.Collections;

public class SceneRouter : MonoBehaviour
{
    public static SceneRouter Instance { get; private set; }

    private string currentScene;
    private bool isLoading;

    void Awake()
    {
        if (Instance != null && Instance != this)
        {
            Destroy(gameObject);
            return;
        }
        Instance = this;
        DontDestroyOnLoad(gameObject);

        // RN'e SceneRouter'ın mevcut olduğunu bildir.
        // RN bu mesajı alırsa yeni protokolü (LoadScene/UnloadScene) kullanır.
        // Bu mesaj gelmezse RN eski protokolü kullanmaya devam eder.
        // Yani bu satır sayesinde Unity güncellemesi ile RN güncellemesinin
        // aynı anda çıkması GEREKMEZ — her ikisi bağımsız deploy edilebilir.
        SendMessageToHost("ROUTER_AVAILABLE");
    }

    // ── RN'den çağrılacak metodlar ──────────────────────────────

    /// <summary>
    /// RN'den çağrılır: postMessage("SceneRouter", "LoadScene", "MergeFall")
    /// </summary>
    public void LoadScene(string sceneName)
    {
        if (isLoading) return;
        StartCoroutine(LoadSceneAsync(sceneName));
    }

    /// <summary>
    /// RN'den çağrılır: postMessage("SceneRouter", "UnloadScene", "")
    /// </summary>
    public void UnloadScene(string unused)
    {
        if (string.IsNullOrEmpty(currentScene)) return;
        StartCoroutine(UnloadSceneAsync());
    }

    /// <summary>
    /// RN'den çağrılır: postMessage("SceneRouter", "ReceiveToken", jsonString)
    /// JSON format: { "idToken": "...", "userId": "..." }
    /// Token'ı aktif scene'deki handler'a iletir.
    /// </summary>
    public void ReceiveToken(string json)
    {
        if (string.IsNullOrEmpty(currentScene)) return;

        // Aktif scene'deki IGameBridge'i bul ve token'ı ilet
        var bridges = FindObjectsOfType<MonoBehaviour>();
        foreach (var b in bridges)
        {
            if (b is IGameBridge bridge)
            {
                bridge.OnTokenReceived(json);
                break;
            }
        }
    }

    // ── Scene yükleme/boşaltma ──────────────────────────────────

    private IEnumerator LoadSceneAsync(string sceneName)
    {
        isLoading = true;

        // Mevcut scene varsa önce boşalt
        if (!string.IsNullOrEmpty(currentScene))
        {
            yield return UnloadCurrentScene();
        }

        // Yeni scene'i additif olarak yükle
        var op = SceneManager.LoadSceneAsync(sceneName, LoadSceneMode.Additive);
        yield return op;

        currentScene = sceneName;
        isLoading = false;

        // RN'e scene'in hazır olduğunu bildir
        SendMessageToHost("SCENE_READY:" + sceneName);
    }

    private IEnumerator UnloadSceneAsync()
    {
        isLoading = true;
        string sceneToUnload = currentScene;
        currentScene = null;

        yield return UnloadCurrentScene(sceneToUnload);

        isLoading = false;

        // RN'e scene'in boşaltıldığını bildir
        SendMessageToHost("SCENE_UNLOADED");
    }

    private IEnumerator UnloadCurrentScene(string sceneName = null)
    {
        string target = sceneName ?? currentScene;
        if (string.IsNullOrEmpty(target)) yield break;

        yield return SceneManager.UnloadSceneAsync(target);
        yield return Resources.UnloadUnusedAssets();
        System.GC.Collect();
    }

    // ── Host uygulamaya mesaj gönderme (platform-agnostik) ─────

    private void SendMessageToHost(string message)
    {
#if UNITY_ANDROID && !UNITY_EDITOR
        SendMessageToAndroid(message);
#elif UNITY_IOS && !UNITY_EDITOR
        SendMessageToIOS(message);
#else
        Debug.Log("[SceneRouter] Editor message (no host): " + message);
#endif
    }

    // ── Android: React Native bridge ──
    private void SendMessageToAndroid(string message)
    {
        try
        {
            using (var unityModule = new AndroidJavaClass("com.cryptohighwayrn.unity.UnityModule"))
            {
                unityModule.CallStatic("onMessageFromUnity", message);
            }
        }
        catch (System.Exception e)
        {
            Debug.LogError("[SceneRouter] Android SendMessage failed: " + e.Message);
        }
    }

    // ── iOS: Swift bridge ──
    // iOS tarafında Swift projesinin UnityFramework delegate'ine mesaj gönderir.
    // iOS ekibi bu metodu kendi bridge yapısına göre implement etmelidir.
    // Örnek: UnitySendMessage kullanılabilir veya native plugin üzerinden.
    [System.Runtime.InteropServices.DllImport("__Internal")]
    private static extern void sendMessageToSwift(string message);

    private void SendMessageToIOS(string message)
    {
        try
        {
            sendMessageToSwift(message);
        }
        catch (System.Exception e)
        {
            Debug.LogError("[SceneRouter] iOS SendMessage failed: " + e.Message);
        }
    }
}
```

### IGameBridge.cs — Her oyunun implement etmesi gereken interface

```csharp
public interface IGameBridge
{
    /// <summary>
    /// SceneRouter token aldığında aktif scene'deki bu metod çağrılır.
    /// JSON format: { "idToken": "...", "userId": "..." }
    /// </summary>
    void OnTokenReceived(string json);
}
```

---

## 2. Mevcut MergeFall Scene'inin Uyarlanması

### Geçiş Dönemi (Hemen yapılabilir)

Mevcut `MergeFall` GameObject'i zaten `MergeFallLoadData` ve `OnMessageFromReact` mesajlarını alıyor. Bu çalışmaya devam edecek. Ama ek olarak `IGameBridge` implement edin:

```csharp
public class MergeFallManager : MonoBehaviour, IGameBridge
{
    // Mevcut metodlar çalışmaya devam eder:
    // - MergeFallLoadData(string json) → token alır
    // - OnMessageFromReact(string msg) → RESTART_GAME alır

    public void OnTokenReceived(string json)
    {
        MergeFallLoadData(json);
    }
}
```

### Hedef Durum (SceneRouter hazır olunca)

RN tarafı zaten şu mesajları göndermeye hazır:
```
postMessage("SceneRouter", "LoadScene", "MergeFall")
postMessage("SceneRouter", "UnloadScene", "")
postMessage("SceneRouter", "ReceiveToken", jsonString)
```

Biz RN tarafında `useUnityScene` hook'unda bu geçişi yapacağız. Unity tarafında SceneRouter hazır olduğunda bize haber verin, biz switch edeceğiz.

---

## 3. Yeni Oyun Ekleme Adımları

Yeni bir oyun (örneğin MineRift) eklemek için:

### Unity Tarafı:
1. `MineRift` adında yeni bir scene oluşturun
2. Scene'e bir `MineRiftManager` ekleyin, `IGameBridge` implement edin
3. Build Settings'e scene'i ekleyin (Additive loading için)
4. Export alın

### RN Tarafı (biz yapacağız):
1. `src/screens/MineRiftScreen/index.tsx` dosyasında `useUnityScene` hook'unu çağıracağız
2. `src/store/unityStore.ts`'de `UNITY_MODULES` set'ine ekleyeceğiz
3. Navigation'a ekleyeceğiz

---

## 4. Mesaj Protokolü (RN ↔ Unity)

### RN → Unity

| Mesaj | GameObject | Method | Parametre | Açıklama |
|-------|-----------|--------|-----------|----------|
| Scene yükle | `SceneRouter` | `LoadScene` | `"MergeFall"` | Belirtilen scene'i additif olarak yükle |
| Scene boşalt | `SceneRouter` | `UnloadScene` | `""` | Aktif scene'i boşalt + GC |
| Token gönder | `SceneRouter` | `ReceiveToken` | `{"idToken":"...","userId":"..."}` | Auth token'ı aktif scene'e ilet |
| Oyunu yeniden başlat | `SceneRouter` | `RestartScene` | `""` | Aktif scene'i reload et |
| **[Geçici]** Mevcut format | `MergeFall` | `MergeFallLoadData` | `{"idToken":"...","userId":"..."}` | Eski format, SceneRouter gelene kadar kullanılır |
| **[Geçici]** Mevcut format | `MergeFall` | `OnMessageFromReact` | `"RESTART_GAME"` | Eski format |

### Unity → RN

| Mesaj | Açıklama | RN'de Ne Olur |
|-------|----------|---------------|
| `SCENE_READY:MergeFall` | Scene yüklendi ve hazır | Loading overlay kaldırılır, token gönderilir |
| `SCENE_UNLOADED` | Scene başarıyla boşaltıldı | Unity view gizlenir |
| `GAME_UNLOAD` | Kullanıcı oyundan çıkmak istiyor (mevcut) | Unity pause edilir, Terminal'e dönülür |

---

## 5. Performans Gereksinimleri

### 5a. Pause/Resume Yönetimi

`OnApplicationPause(bool)` ve `OnApplicationFocus(bool)` callback'lerinde render ve update yükünü düşürün:

**Pause durumunda:**
```csharp
void OnApplicationPause(bool paused)
{
    if (paused)
    {
        Application.targetFrameRate = 1; // Neredeyse durdur
        // Tüm coroutine'leri durdur
        // Ses kaynağını durdur
        // Network polling durdur
        // Particle system'leri durdur
    }
    else
    {
        Application.targetFrameRate = 60; // veya 30
        // Sistemleri geri aç
    }
}
```

### 5b. Scene Çıkışında Temiz Teardown

Her scene unload olmadan önce:
- Tüm aktif network/socket bağlantılarını kapatın
- Event subscription'ları unsubscribe edin
- Object pool'ları temizleyin
- `DontDestroyOnLoad` objelerde birikim olmadığından emin olun

### 5c. Bellek Yönetimi

- Scene değişimlerinde `Resources.UnloadUnusedAssets()` çağrılmalı (SceneRouter'da zaten var)
- Büyük asset'leri Addressables/AssetBundle ile yükleyip, scene unload'da explicit release edin
- `GC.Collect()` scene geçişlerinde bir kez çağrılmalı (frame-disrupt etmeyecek şekilde)

### 5d. Render Maliyeti

- Mobil kalite profili oluşturun (düşük shadow, az particle, transparan overdraw azaltma)
- Post-processing efektlerini minimize edin
- Tek frame spike üreten init işlerini parçalayın (lazy init / warmup adımları)
- Texture compression kullanın (ETC2/ASTC)
- LOD (Level of Detail) kullanın uzak objeler için

### 5e. BufferQueue Sorunu

Önceki testlerde `BufferQueue has been abandoned` hatası görülüyordu. Bu, Unity SurfaceView detach edilirken rendering'in hala devam etmesinden kaynaklanıyor. RN tarafında artık SurfaceView hiç detach edilmiyor (persistent layer), bu sorunun büyük ölçüde çözülmesi bekleniyor. Ama Unity tarafında da:

- `OnApplicationPause(true)` geldiğinde **rendering'i gerçekten durdurun** (sadece frame rate düşürmek değil)
- Camera'yı disable edin
- `GL.Flush()` çağırın render pipeline'ı temizlemek için

---

## 6. Başlangıç Scene Yapısı

Unity projesi şu scene yapısına sahip olmalı:

```
Build Settings → Scenes In Build:
  0: Bootstrap   ← Başlangıç scene (SceneRouter burada yaratılır, DontDestroyOnLoad)
  1: MergeFall   ← Additif olarak yüklenir
  2: MineRift    ← Additif olarak yüklenir
  3: FightArena  ← Additif olarak yüklenir (gelecek)
```

**Bootstrap scene:**
- Sadece `SceneRouter` GameObject'ini içerir
- Başka hiçbir görsel veya sistem yok
- Çok hafif — anında yüklenir
- Unity başladığında otomatik olarak bu scene açılır
- Hiçbir oyun scene'i otomatik yüklenmez — RN `LoadScene` komutu gönderene kadar bekler

---

## 7. Test Senaryoları (Kabul Kriterleri)

### Temel Testler
- [ ] MergeFall 10 kez gir/çık → crash yok, memory leak yok
- [ ] MergeFall → MineRift → MergeFall geçişi → doğru scene yükleniyor
- [ ] Scene geçişinde önceki scene'in objeleri tamamen temizleniyor
- [ ] Pause durumunda CPU/GPU kullanımı minimal (<5%)
- [ ] Token refresh doğru çalışıyor (15 dk interval)

### Performans Hedefleri
- [ ] TOTAL PSS < 600MB (şu an 909MB)
- [ ] Native Heap < 200MB (şu an 305MB)
- [ ] Janky frames < 5% (şu an 10.95%)
- [ ] p99 frame süresi < 50ms (şu an 121ms)
- [ ] `BufferQueue has been abandoned` hatası yok

### Mesaj Protokolü Testleri
- [ ] `SCENE_READY:XXX` mesajı scene yüklendiğinde geliyor
- [ ] `SCENE_UNLOADED` mesajı scene boşaltıldığında geliyor
- [ ] `ReceiveToken` doğru scene'e iletiyor
- [ ] Birden fazla hızlı LoadScene çağrısı crash yapmıyor (debounce/queue)

---

## 8. Zaman Çizelgesi Önerisi

| Aşama | İş | Süre |
|-------|-----|------|
| 1 | Bootstrap scene + SceneRouter oluşturma | 1-2 gün |
| 2 | MergeFall'u additive scene'e dönüştürme | 1 gün |
| 3 | IGameBridge implement + token routing | 0.5 gün |
| 4 | Pause/Resume optimizasyonları | 1 gün |
| 5 | Bellek + render optimizasyonları | 2-3 gün |
| 6 | MineRift scene'ini ekleme | 1-2 gün |
| 7 | Test + debug | 1-2 gün |

---

## 9. İletişim

RN tarafındaki değişiklikler tamamlandı:
- `UnityGameLayer` — persistent Unity view (hiç destroy edilmiyor)
- `useUnityScene` hook — her oyun için reusable lifecycle yönetimi
- `unityBridge` — singleton mesaj köprüsü
- `unityStore` — Zustand state (activeScene, sceneReady)
- `preWarmUnity` — splash sonrası Unity'yi önceden ısıtma

Unity tarafında SceneRouter hazır olduğunda, RN tarafında `useUnityScene` hook'undaki mesaj formatlarını güncelleyeceğiz. Mevcut format (doğrudan `MergeFall` GameObject'ine mesaj) geçiş döneminde çalışmaya devam edecek.

---

## 9. Platform-Agnostik Tasarım

Unity kodu iki farklı host uygulamada kullanılacak:
- **Android:** React Native uygulaması (bu proje)
- **iOS:** Swift native uygulaması (ayrı proje)

### Kurallar

1. **Tüm oyun logic'i platform-bağımsız olmalı.** `SceneRouter`, `IGameBridge`, tüm oyun manager'ları saf C# olmalı — `AndroidJavaClass` veya `DllImport` gibi platform-specific çağrılar **sadece** `SendMessageToHost` metodunun içinde olmalı.

2. **`#if UNITY_ANDROID / UNITY_IOS` dallanması sadece mesaj gönderme katmanında.** Oyun logic'inde, scene yönetiminde, token işlemede asla platform dallanması yapılmamalı.

3. **iOS bridge metodu:** iOS ekibi Unity'den Swift'e mesaj almak için bir native plugin yazacak. Unity tarafında `sendMessageToSwift` extern metodu tanımlı (yukarıdaki SceneRouter'da var). iOS ekibinin bu metodu `.mm` (Objective-C++) dosyasında implement etmesi gerekiyor:

```objc
// UnityBridge.mm (iOS tarafında)
extern "C" {
    void sendMessageToSwift(const char* message) {
        NSString *msg = [NSString stringWithUTF8String:message];
        // Swift delegate'e veya NotificationCenter'a ilet
        [[NSNotificationCenter defaultCenter]
            postNotificationName:@"UnityMessage"
            object:nil
            userInfo:@{@"message": msg}];
    }
}
```

4. **Mesaj protokolü her iki platformda aynı.** `SCENE_READY:MergeFall`, `SCENE_UNLOADED`, `GAME_UNLOAD` mesajları platforma göre değişmemeli. Her iki host uygulama aynı mesajları gönderiyor ve alıyor.

5. **Test:** Unity Editor'da platform-specific kodlar `#if !UNITY_EDITOR` ile korunduğu için Editor'da scene geçişlerini test edebilirsiniz. `SendMessageToHost` Editor'da sadece log basar.

### Mimari Katmanlar

```
┌──────────────────────────────────────┐
│  Oyun Logic (platform-agnostik)      │
│  SceneRouter, IGameBridge, Managers  │
│  Scene Loading, Token Handling       │
├──────────────────────────────────────┤
│  Mesaj Katmanı (platform-specific)   │
│  SendMessageToHost()                 │
│    ├── Android: AndroidJavaClass     │
│    └── iOS: DllImport extern         │
└──────────────────────────────────────┘
```

---

Sorular için: [RN takımına ulaşın]
