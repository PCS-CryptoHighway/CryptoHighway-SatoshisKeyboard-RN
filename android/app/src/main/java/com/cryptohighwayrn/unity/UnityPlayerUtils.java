package com.cryptohighwayrn.unity;

// ============================================================
// [UNITY DISABLED] Geçici stub — unityLibrary devre dışıyken
// derleme hatası vermemek için tüm metotlar no-op yapıldı.
// Geri açmak için orijinal UnityPlayerUtils.java'yı restore et.
// ============================================================

import android.app.Activity;
import android.graphics.Color;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.os.Looper;
import android.os.Handler;

public class UnityPlayerUtils {
    private static final String TAG = "UnityPlayerUtils[STUB]";

    public static Object getOrCreateUnityPlayer(Activity activity) { return null; }
    public static void setUnityPlayer(Object player) {}
    public static Object getUnityPlayer() { return null; }
    public static boolean isUnityViewAttached() { return false; }
    public static boolean isUnityActive() { return false; }
    public static void setUnityResumed(boolean resumed) {}

    public static void runOnUiThread(Activity activity, Runnable runnable) {
        if (activity == null) { runOnMainThread(runnable); return; }
        if (Looper.myLooper() == Looper.getMainLooper()) { runnable.run(); return; }
        activity.runOnUiThread(runnable);
    }

    public static void runOnMainThread(Runnable runnable) {
        if (Looper.myLooper() == Looper.getMainLooper()) { runnable.run(); return; }
        new Handler(Looper.getMainLooper()).post(runnable);
    }

    public static void attachUnityPlayerToGroup(ViewGroup group) {
        Log.d(TAG, "attachUnityPlayerToGroup: Unity is disabled (stub)");
    }

    public static void detachUnityPlayerFromParent(boolean pauseAfterDetach) {
        Log.d(TAG, "detachUnityPlayerFromParent: Unity is disabled (stub)");
    }

    public static void detachUnityPlayerFromGroup(ViewGroup group, boolean pauseAfterDetach) {
        Log.d(TAG, "detachUnityPlayerFromGroup: Unity is disabled (stub)");
    }

    public static void notifyUnityWindowFocus(Activity activity, boolean hasFocus) {}

    @SuppressWarnings("deprecation")
    static void enforceStatusBar(Activity activity) {
        if (activity == null || activity.isFinishing()) return;
        Window window = activity.getWindow();
        if (window == null) return;
        window.clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        window.setStatusBarColor(Color.TRANSPARENT);
        window.getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    public static Activity resolveActivity(android.content.Context context) {
        android.content.Context current = context;
        while (current instanceof android.content.ContextWrapper) {
            if (current instanceof Activity) return (Activity) current;
            android.content.Context base = ((android.content.ContextWrapper) current).getBaseContext();
            if (base == current) break;
            current = base;
        }
        if (current instanceof Activity) return (Activity) current;
        return null;
    }
}
