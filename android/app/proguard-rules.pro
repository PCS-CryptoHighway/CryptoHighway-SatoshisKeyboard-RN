# R8 / ProGuard keep kuralları — release (A-0, 2026-09-28).
# Release'te `minifyEnabled` + `shrinkResources` açık (app/build.gradle).
#
# İlke: kütüphane kendi `consumerProguardFiles`ini taşıyorsa (ölçüldü:
# reanimated, worklets, react-native-iap, react-native-svg) burada TEKRAR
# yazılmaz. Taşımayan ve yansıma (reflection) / JNI ile çağrılan paketler
# aşağıda. React Native çekirdeği (react-android, hermes-android) ve Google
# SDK AAR'ları kendi kurallarını Maven paketinde getirir.
#
# ⚠ SDK bu Mac'te yok: `./gradlew bundleRelease` ile R8'in eksik sınıf
# uyarıları ÖLÇÜLEMEDİ. İlk release derlemesinde çıkan her `Missing class`
# satırı buraya adıyla eklenir; toptan `-dontwarn **` yazılmaz.

# ── React Native yerel köprüsü (TurboModule/Fabric codegen, JNI) ─────────────
-keep,allowobfuscation @interface com.facebook.proguard.annotations.DoNotStrip
-keep,allowobfuscation @interface com.facebook.proguard.annotations.KeepGettersAndSetters
-keep @com.facebook.proguard.annotations.DoNotStrip class *
-keepclassmembers class * { @com.facebook.proguard.annotations.DoNotStrip *; }
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.jni.** { *; }

# ── Nitro modülleri (react-native-iap 14 bunun üstünde; JNI ile çağrılır) ───
-keep class com.margelo.nitro.** { *; }
-keep class dev.hyo.openiap.** { *; }

# ── Firebase (RN Firebase kendi kuralını taşımıyor) ─────────────────────────
-keep class io.invertase.firebase.** { *; }
-dontwarn io.invertase.firebase.**

# ── Google Mobile Ads RN sarmalayıcısı ──────────────────────────────────────
-keep class io.invertase.googlemobileads.** { *; }

# ── Google Sign-In RN sarmalayıcısı ─────────────────────────────────────────
-keep class com.reactnativegooglesignin.** { *; }

# ── Görünüm yöneticileri (yansıma ile kaydedilir) ───────────────────────────
-keep class com.reactnativecommunity.webview.** { *; }
-keep class com.brentvatne.** { *; }
-keep class com.dylanvann.fastimage.** { *; }
-keep class com.swmansion.gesturehandler.** { *; }
-keep class com.swmansion.rnscreens.** { *; }
-keep class com.th3rdwave.safeareacontext.** { *; }
-keep class com.reactnativecommunity.blurview.** { *; }
-keep class com.BV.LinearGradient.** { *; }

# ── Unity (useUnity=true yolunda; UnityPlayer JNI/yansıma ile çağırır) ──────
-keep class com.unity3d.** { *; }
-dontwarn com.unity3d.**
-keep class com.cryptohighwayrn.unity.** { *; }

# ── Uygulama giriş noktaları ────────────────────────────────────────────────
-keep class com.pcs.cryptohighway.MainApplication { *; }
-keep class com.pcs.cryptohighway.MainActivity { *; }
