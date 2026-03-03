package com.cryptohighwayrn.unity;

import android.app.Activity;
import android.graphics.Color;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;
import android.view.Window;
import android.view.WindowManager;
import android.os.Looper;
import android.os.Handler;
import android.view.Choreographer;

import com.unity3d.player.IUnityPlayerLifecycleEvents;
import com.unity3d.player.UnityPlayer;

public class UnityPlayerUtils {
    private static final String TAG = "UnityPlayerUtils";
    private static final Object LOCK = new Object();
    private static UnityPlayer mUnityPlayer;
    private static boolean isViewAttached;
    private static boolean isUnityResumed;
    private static Boolean lastWindowFocus;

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

    /**
     * Returns true only when Unity is both attached to the view hierarchy
     * AND currently resumed (i.e. the game scene is active and visible).
     * Use this instead of isUnityViewAttached() for decisions about forwarding
     * window focus or skipping RN status bar enforcement.
     */
    public static boolean isUnityActive() {
        synchronized (LOCK) {
            return isViewAttached && isUnityResumed;
        }
    }

    public static void setUnityResumed(boolean resumed) {
        synchronized (LOCK) {
            isUnityResumed = resumed;
        }
    }

    public static void runOnUiThread(Activity activity, Runnable runnable) {
        if (activity == null) {
            runOnMainThread(runnable);
            return;
        }
        if (Looper.myLooper() == Looper.getMainLooper()) {
            runnable.run();
            return;
        }
        activity.runOnUiThread(runnable);
    }

    public static void runOnMainThread(Runnable runnable) {
        if (Looper.myLooper() == Looper.getMainLooper()) {
            runnable.run();
            return;
        }
        new Handler(Looper.getMainLooper()).post(runnable);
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

        synchronized (LOCK) {
            isViewAttached = true;
            isUnityResumed = true;
            // Reset focus-forward state for the new attach cycle.
            lastWindowFocus = null;
        }

        player.requestFocus();
        player.onResume();
        // Unity may stay on a blank splash color until it receives window focus.
        // First attach can happen before the view is fully attached to window, so
        // we send focus immediately and then re-check on posted frames.
        Activity activity = resolveActivity(group.getContext());
        boolean initialFocus = activity != null ? activity.hasWindowFocus() : group.hasWindowFocus();
        notifyUnityWindowFocus(activity, initialFocus);
        group.post(
            () -> {
                Activity postedActivity = resolveActivity(group.getContext());
                boolean postedFocus =
                    postedActivity != null ? postedActivity.hasWindowFocus() : group.hasWindowFocus();
                notifyUnityWindowFocus(postedActivity, postedFocus);
            });
        group.postDelayed(
            () -> {
                Activity delayedActivity = resolveActivity(group.getContext());
                boolean delayedFocus =
                    delayedActivity != null
                        ? delayedActivity.hasWindowFocus()
                        : group.hasWindowFocus();
                notifyUnityWindowFocus(delayedActivity, delayedFocus);
            },
            120L);

    }

    public static void notifyUnityWindowFocus(Activity activity, boolean hasFocus) {
        UnityPlayer player = getUnityPlayer();
        if (player == null) {
            return;
        }
        boolean shouldForward;
        synchronized (LOCK) {
            if (!hasFocus) {
                // Ignore transient focus-loss callbacks (system overlays / edge gesture windows).
                // Keeping last focus state avoids forwarding a new TRUE after every short overlay pulse.
                Log.v(TAG, "notifyUnityWindowFocus: ignore hasFocus=false");
                return;
            }
            // Forward TRUE only once per attach cycle.
            // Repeated TRUE callbacks tend to re-trigger Unity's system UI mode changes and cause
            // status/navigation bar flicker on some OEM builds.
            shouldForward = lastWindowFocus == null;
            lastWindowFocus = true;
        }
        if (!shouldForward) {
            Log.v(TAG, "notifyUnityWindowFocus: skip duplicate hasFocus=true");
            return;
        }
        try {
            Log.d(TAG, "notifyUnityWindowFocus: forward hasFocus=true to UnityPlayer");
            player.windowFocusChanged(true);
        } catch (Throwable t) {
            Log.w(TAG, "notifyUnityWindowFocus failed (hasFocus=" + hasFocus + ")", t);
        }
    }

    public static void detachUnityPlayerFromParent(boolean pauseAfterDetach) {
        UnityPlayer player = getUnityPlayer();
        if (player == null) {
            return;
        }

        if (pauseAfterDetach) {
            player.onPause();
        }
        removeUnityViewFromParentNextFrame();

        synchronized (LOCK) {
            isViewAttached = false;
            isUnityResumed = false;
            lastWindowFocus = null;
        }
        Activity activity = resolveActivity(player.getContext());
        enforceStatusBar(activity);
    }

    public static void detachUnityPlayerFromGroup(ViewGroup group, boolean pauseAfterDetach) {
        UnityPlayer player = getUnityPlayer();
        if (player == null) {
            return;
        }

        ViewParent parent = player.getParent();
        if (parent == group) {
            if (pauseAfterDetach) {
                player.onPause();
            }
            removeUnityViewFromGroupNextFrame(group, player);
            synchronized (LOCK) {
                isViewAttached = false;
                isUnityResumed = false;
                lastWindowFocus = null;
            }
            enforceStatusBar(resolveActivity(group.getContext()));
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

    public static Activity resolveActivity(android.content.Context context) {
        android.content.Context current = context;
        while (current instanceof android.content.ContextWrapper) {
            if (current instanceof Activity) {
                return (Activity) current;
            }
            android.content.Context base =
                ((android.content.ContextWrapper) current).getBaseContext();
            if (base == current) {
                break;
            }
            current = base;
        }
        if (current instanceof Activity) {
            return (Activity) current;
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
