package com.cryptohighwayrn.unity;

import android.app.Activity;
import android.graphics.Color;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;
import android.view.Window;
import android.view.WindowManager;
import android.os.Looper;
import android.view.Choreographer;

import com.unity3d.player.IUnityPlayerLifecycleEvents;
import com.unity3d.player.UnityPlayer;

public class UnityPlayerUtils {
    private static final Object LOCK = new Object();
    private static UnityPlayer mUnityPlayer;
    private static boolean isViewAttached;

    public static UnityPlayer getOrCreateUnityPlayer(Activity activity) {
        synchronized (LOCK) {
            if (mUnityPlayer == null && activity instanceof IUnityPlayerLifecycleEvents) {
                mUnityPlayer = new UnityPlayer(activity, (IUnityPlayerLifecycleEvents) activity);
                // Unity player constructor may set system UI flags — revert
                enforceStatusBar(activity);
            }
            return mUnityPlayer;
        }
    }

    public static void setUnityPlayer(UnityPlayer player) {
        synchronized (LOCK) {
            mUnityPlayer = player;
        }
    }

    public static UnityPlayer getUnityPlayer() {
        synchronized (LOCK) {
            return mUnityPlayer;
        }
    }

    public static boolean isUnityViewAttached() {
        synchronized (LOCK) {
            return isViewAttached;
        }
    }

    public static void runOnUiThread(Activity activity, Runnable runnable) {
        if (Looper.myLooper() == Looper.getMainLooper()) {
            runnable.run();
            return;
        }
        activity.runOnUiThread(runnable);
    }

    public static void attachUnityPlayerToGroup(ViewGroup group) {
        UnityPlayer player = getUnityPlayer();
        if (player == null) {
            return;
        }

        removeUnityViewFromParent();

        if (player.getParent() != group) {
            group.addView(
                player,
                new ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT));
        }

        player.requestFocus();
        player.windowFocusChanged(true);
        player.onResume();

        // Unity's windowFocusChanged + onResume modify the Activity's system UI
        // flags (fullscreen/immersive) which shifts the entire RN layout.
        // Re-apply the correct flags immediately after.
        Activity activity = getActivityFromView(group);
        if (activity != null) {
            enforceStatusBar(activity);
        }

        synchronized (LOCK) {
            isViewAttached = true;
        }
    }

    public static void detachUnityPlayerFromParent(boolean pauseAfterDetach) {
        UnityPlayer player = getUnityPlayer();
        if (player == null) {
            return;
        }

        player.windowFocusChanged(false);
        if (pauseAfterDetach) {
            player.onPause();
        }
        removeUnityViewFromParentNextFrame();

        synchronized (LOCK) {
            isViewAttached = false;
        }
    }

    public static void detachUnityPlayerFromGroup(ViewGroup group, boolean pauseAfterDetach) {
        UnityPlayer player = getUnityPlayer();
        if (player == null) {
            return;
        }

        ViewParent parent = player.getParent();
        if (parent == group) {
            player.windowFocusChanged(false);
            if (pauseAfterDetach) {
                player.onPause();
            }
            removeUnityViewFromGroupNextFrame(group, player);
            synchronized (LOCK) {
                isViewAttached = false;
            }
        }
    }

    // ── Status bar enforcement ─────────────────────────────────────────

    /**
     * Re-apply the translucent status bar configuration that React Native expects.
     * Must be called after any Unity operation that may modify system UI flags.
     */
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

    // ── Internal helpers ───────────────────────────────────────────────

    private static Activity getActivityFromView(View view) {
        if (view.getContext() instanceof Activity) {
            return (Activity) view.getContext();
        }
        // ThemedReactContext wraps the Activity — try unwrapping
        if (view.getContext() instanceof android.content.ContextWrapper) {
            android.content.Context base = ((android.content.ContextWrapper) view.getContext()).getBaseContext();
            if (base instanceof Activity) {
                return (Activity) base;
            }
        }
        return null;
    }

    private static void removeUnityViewFromParent() {
        UnityPlayer player = getUnityPlayer();
        if (player != null) {
            ViewParent parent = player.getParent();
            if (parent instanceof ViewGroup) {
                ((ViewGroup) parent).removeView(player);
            }
        }
    }

    private static void removeUnityViewFromParentNextFrame() {
        Choreographer.getInstance()
            .postFrameCallback(
                frameTimeNanos -> {
                    removeUnityViewFromParent();
                });
    }

    private static void removeUnityViewFromGroupNextFrame(ViewGroup group, UnityPlayer player) {
        Choreographer.getInstance()
            .postFrameCallback(
                frameTimeNanos -> {
                    ViewParent parent = player.getParent();
                    if (parent == group) {
                        group.removeView(player);
                    }
                });
    }
}
