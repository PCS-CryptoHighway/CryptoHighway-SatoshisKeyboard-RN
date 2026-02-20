package com.cryptohighwayrn.unity;

import android.app.Activity;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.unity3d.player.IUnityPlayerLifecycleEvents;
import com.unity3d.player.UnityPlayer;

import java.lang.ref.WeakReference;

public class UnityModule extends ReactContextBaseJavaModule {
    // WeakReference prevents the static field from leaking the Activity/Context
    // when the React host is recreated (e.g. configuration change).
    private static WeakReference<ReactApplicationContext> reactContextRef;

    private interface UnityPlayerOperation {
        void run(UnityPlayer player);
    }

    public UnityModule(ReactApplicationContext context) {
        super(context);
        reactContextRef = new WeakReference<>(context);
    }

    @NonNull
    @Override
    public String getName() {
        return "UnityModule";
    }

    @ReactMethod
    public void postMessage(String gameObject, String methodName, String message) {
        withUnityPlayer(
            true,
            player -> UnityPlayer.UnitySendMessage(gameObject, methodName, message));
    }

    @ReactMethod
    public void pause() {
        withUnityPlayer(false, UnityPlayer::onPause);
    }

    @ReactMethod
    public void resume() {
        withUnityPlayer(true, UnityPlayer::onResume);
    }

    /**
     * Pre-warm the UnityPlayer during splash / early app lifecycle.
     * Creates the native player instance (expensive) so the first game open
     * does not pay the full initialisation cost.
     * The player is immediately paused to avoid consuming CPU/GPU.
     */
    @ReactMethod
    public void preWarmUnity() {
        withUnityPlayer(true, UnityPlayer::onPause);
    }

    // ── Unity → RN message bridge ──────────────────────────────────────────

    public static void onMessageFromUnity(String message) {
        android.util.Log.d("UnityModule", "onMessageFromUnity: " + message);
        ReactApplicationContext context = reactContextRef != null ? reactContextRef.get() : null;
        if (context != null) {
            context
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                .emit("onUnityMessage", message);
        } else {
            android.util.Log.e("UnityModule", "reactContext is NULL (GC'd or not set), cannot emit message!");
        }
    }

    // ── Helpers ────────────────────────────────────────────────────────────

    private void withUnityPlayer(boolean createIfNeeded, UnityPlayerOperation operation) {
        Activity activity = getCurrentActivity();
        if (!(activity instanceof IUnityPlayerLifecycleEvents)) {
            return;
        }

        UnityPlayerUtils.runOnUiThread(
            activity,
            () -> {
                UnityPlayer player =
                    createIfNeeded
                        ? UnityPlayerUtils.getOrCreateUnityPlayer(activity)
                        : UnityPlayerUtils.getUnityPlayer();
                if (player != null) {
                    operation.run(player);
                }
            });
    }
}
