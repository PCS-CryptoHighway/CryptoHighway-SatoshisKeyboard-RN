package com.cryptohighwayrn.unity;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.unity3d.player.UnityPlayer;

public class UnityModule extends ReactContextBaseJavaModule {
    private static ReactApplicationContext reactContext;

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
        if (UnityPlayer.currentActivity != null) {
            UnityPlayer.UnitySendMessage(gameObject, methodName, message);
        }
    }

    @ReactMethod
    public void pause() {
        if (UnityPlayer.currentActivity != null) {
            UnityPlayer.currentActivity.runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (UnityPlayer.currentActivity instanceof Activity) {
                        // ((UnityPlayerActivity) UnityPlayer.currentActivity).mUnityPlayer.pause();
                    }
                }
            });
        }
    }

    @ReactMethod
    public void resume() {
        if (UnityPlayer.currentActivity != null) {
             UnityPlayer.currentActivity.runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    // Resume logic if needed
                }
            });
        }
    }

    // Called from Unity (C#)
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
}
