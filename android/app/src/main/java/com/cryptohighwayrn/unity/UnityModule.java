package com.cryptohighwayrn.unity;

// ============================================================
// [UNITY DISABLED] Geçici stub — unityLibrary devre dışıyken
// derleme hatası vermemek için tüm metotlar no-op yapıldı.
// ============================================================

import android.util.Log;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.lang.ref.WeakReference;

public class UnityModule extends ReactContextBaseJavaModule {
    private static final String TAG = "UnityModule[STUB]";
    private static WeakReference<ReactApplicationContext> reactContextRef;

    public UnityModule(ReactApplicationContext context) {
        super(context);
        reactContextRef = new WeakReference<>(context);
    }

    @NonNull
    @Override
    public String getName() { return "UnityModule"; }

    @ReactMethod
    public void postMessage(String gameObject, String methodName, String message) {
        Log.d(TAG, "postMessage: Unity is disabled (stub)");
    }

    @ReactMethod
    public void pause() {
        Log.d(TAG, "pause: Unity is disabled (stub)");
    }

    @ReactMethod
    public void resume() {
        Log.d(TAG, "resume: Unity is disabled (stub)");
    }

    @ReactMethod
    public void preWarmUnity() {
        Log.d(TAG, "preWarmUnity: Unity is disabled (stub)");
    }

    public static void onMessageFromUnity(String message) {
        Log.d(TAG, "onMessageFromUnity: Unity is disabled (stub)");
        ReactApplicationContext context = reactContextRef != null ? reactContextRef.get() : null;
        if (context != null) {
            context
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                .emit("onUnityMessage", message);
        }
    }
}
