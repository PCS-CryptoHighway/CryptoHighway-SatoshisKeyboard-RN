package com.cryptohighwayrn.unity;

import android.app.Activity;
import android.widget.FrameLayout;

import androidx.annotation.NonNull;

import com.facebook.react.uimanager.SimpleViewManager;
import com.facebook.react.uimanager.ThemedReactContext;
import com.unity3d.player.IUnityPlayerLifecycleEvents;

public class UnityViewManager extends SimpleViewManager<FrameLayout> {
    public static final String REACT_CLASS = "UnityView";

    @NonNull
    @Override
    public String getName() {
        return REACT_CLASS;
    }

    @NonNull
    @Override
    protected FrameLayout createViewInstance(@NonNull ThemedReactContext reactContext) {
        FrameLayout view = new FrameLayout(reactContext);

        Activity activity = reactContext.getCurrentActivity();
        if (!(activity instanceof IUnityPlayerLifecycleEvents)) {
            return view;
        }

        UnityPlayerUtils.runOnUiThread(
            activity,
            () -> {
                UnityPlayerUtils.getOrCreateUnityPlayer(activity);
                UnityPlayerUtils.attachUnityPlayerToGroup(view);
            });

        return view;
    }

    @Override
    public void onDropViewInstance(@NonNull FrameLayout view) {
        super.onDropViewInstance(view);
        UnityPlayerUtils.detachUnityPlayerFromGroup(view, true);
    }
}
