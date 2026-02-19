package com.cryptohighwayrn.unity;

import android.app.Activity;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;

import com.unity3d.player.UnityPlayer;

public class UnityPlayerUtils {
    private static UnityPlayer mUnityPlayer;

    public static void setUnityPlayer(UnityPlayer player) {
        mUnityPlayer = player;
    }

    public static UnityPlayer getUnityPlayer() {
        return mUnityPlayer;
    }

    public static View getUnityView() {
        if (mUnityPlayer != null) {
            return mUnityPlayer.getView(); // getView() might be deprecated in newer Unity versions? No, it's usually frame layout or surface view.
            // Actually UnityPlayer extends FrameLayout in many versions or has a getView().
            // Wait, UnityPlayer IS a FrameLayout.
        }
        return null;
    }
    
    // Add logic to detach unity player from its current parent
    public static void removeUnityViewFromParent() {
        if (mUnityPlayer != null) {
            ViewParent parent = mUnityPlayer.getParent();
            if (parent instanceof ViewGroup) {
                ((ViewGroup) parent).removeView(mUnityPlayer);
            }
        }
    }
    
    public static void addUnityViewToGroup(ViewGroup group) {
        removeUnityViewFromParent();
        if (mUnityPlayer != null) {
             group.addView(mUnityPlayer, new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));
             mUnityPlayer.requestFocus();
             mUnityPlayer.windowFocusChanged(true);
        }
    }
}
