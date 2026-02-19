package com.cryptohighwayrn.unity;

import android.app.Activity;
import android.view.ViewGroup;
import android.view.ViewParent;
import android.os.Looper;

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
        synchronized (LOCK) {
            isViewAttached = true;
        }
    }

    public static void detachUnityPlayerFromParent(boolean pauseAfterDetach) {
        UnityPlayer player = getUnityPlayer();
        if (player == null) {
            return;
        }

        removeUnityViewFromParent();
        player.windowFocusChanged(false);
        if (pauseAfterDetach) {
            player.onPause();
        }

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
            group.removeView(player);
            player.windowFocusChanged(false);
            if (pauseAfterDetach) {
                player.onPause();
            }
            synchronized (LOCK) {
                isViewAttached = false;
            }
        }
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
}
