package com.cryptohighwayrn.unity;

import android.app.Activity;
import android.util.Log;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.unity3d.player.IUnityPlayerLifecycleEvents;
import com.unity3d.player.UnityPlayer;

import java.lang.ref.WeakReference;

public class UnityModule extends ReactContextBaseJavaModule {
    private static final String TAG = "UnityModule";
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
        Log.d(
            TAG,
            "postMessage gameObject="
                + gameObject
                + " method="
                + methodName
                + " messageLen="
                + (message != null ? message.length() : 0));
        withUnityPlayer(
            true,
            player -> UnityPlayer.UnitySendMessage(gameObject, methodName, message));
    }

    @ReactMethod
    public void pause() {
        Log.d(TAG, "pause");
        withUnityPlayer(false, player -> {
            UnityPlayerUtils.setUnityResumed(false);
            player.onPause();
        });
    }

    @ReactMethod
    public void resume() {
        Log.d(TAG, "resume");
        withUnityPlayer(true, player -> {
            player.onResume();
            UnityPlayerUtils.setUnityResumed(true);
        });
    }

    /**
     * Pre-warm the UnityPlayer during splash / early app lifecycle.
     * Creates the native player instance (expensive) so the first game open
     * does not pay the full initialisation cost.
     * The player is immediately paused to avoid consuming CPU/GPU.
     */
    @ReactMethod
    public void preWarmUnity() {
        Log.d(TAG, "preWarmUnity");
        if (UnityPlayerUtils.isUnityViewAttached()) {
            Log.d(TAG, "preWarmUnity skipped: Unity view already attached/active");
            return;
        }
        withUnityPlayer(
            true,
            player -> {
                if (UnityPlayerUtils.isUnityViewAttached()) {
                    Log.d(TAG, "preWarmUnity pause skipped: Unity became active");
                    return;
                }
                player.onPause();
            });
    }

    // ── Unity → RN message bridge ──────────────────────────────────────────

    public static void onMessageFromUnity(String message) {
        Log.d(TAG, "onMessageFromUnity: " + message);
        ReactApplicationContext context = reactContextRef != null ? reactContextRef.get() : null;
        if (context != null) {
            context
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                .emit("onUnityMessage", message);
        } else {
            Log.e(TAG, "reactContext is NULL (GC'd or not set), cannot emit message!");
        }
    }

    // ── Helpers ────────────────────────────────────────────────────────────

    private void withUnityPlayer(boolean createIfNeeded, UnityPlayerOperation operation) {
        Activity activity = getCurrentActivity();
        UnityPlayer existingPlayer = UnityPlayerUtils.getUnityPlayer();
        if (!(activity instanceof IUnityPlayerLifecycleEvents)) {
            if (existingPlayer != null) {
                Log.w(
                    TAG,
                    "withUnityPlayer: currentActivity unavailable, using existing player "
                        + "(createIfNeeded="
                        + createIfNeeded
                        + ")");
                UnityPlayerUtils.runOnMainThread(() -> operation.run(existingPlayer));
            } else if (createIfNeeded) {
                Log.e(TAG, "withUnityPlayer: currentActivity unavailable, cannot create player");
            } else {
                Log.d(TAG, "withUnityPlayer: no-op (player missing and createIfNeeded=false)");
            }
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
                } else {
                    Log.w(
                        TAG,
                        "withUnityPlayer: player is null after lookup "
                            + "(createIfNeeded="
                            + createIfNeeded
                            + ")");
                }
            });
    }
}
