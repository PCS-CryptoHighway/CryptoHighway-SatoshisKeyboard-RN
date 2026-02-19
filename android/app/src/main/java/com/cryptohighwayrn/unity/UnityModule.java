package com.cryptohighwayrn.unity;

import android.app.Activity;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.unity3d.player.IUnityPlayerLifecycleEvents;
import com.unity3d.player.UnityPlayer;

public class UnityModule extends ReactContextBaseJavaModule {
    private static ReactApplicationContext reactContext;

    private interface UnityPlayerOperation {
        void run(UnityPlayer player);
    }

    public UnityModule(ReactApplicationContext context) {
        super(context);
        reactContext = context;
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

    public static void onMessageFromUnity(String message) {
        android.util.Log.d("UnityModule", "onMessageFromUnity: " + message);
        if (reactContext != null) {
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                .emit("onUnityMessage", message);
        } else {
            android.util.Log.e("UnityModule", "reactContext is NULL, cannot emit message!");
        }
    }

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
