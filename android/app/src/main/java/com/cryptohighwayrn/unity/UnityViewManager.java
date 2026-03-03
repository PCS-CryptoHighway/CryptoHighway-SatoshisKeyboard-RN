package com.cryptohighwayrn.unity;

import android.app.Activity;
import android.widget.FrameLayout;
import android.util.Log;

import androidx.annotation.NonNull;

import com.facebook.react.uimanager.SimpleViewManager;
import com.facebook.react.uimanager.ThemedReactContext;
import com.unity3d.player.IUnityPlayerLifecycleEvents;

public class UnityViewManager extends SimpleViewManager<FrameLayout> {
    public static final String REACT_CLASS = "UnityView";
    private static final String TAG = "UnityViewManager";
    private static final int MAX_ATTACH_RETRIES = 80;
    private static final long ATTACH_RETRY_DELAY_MS = 50L;

    @NonNull
    @Override
    public String getName() {
        return REACT_CLASS;
    }

    @NonNull
    @Override
    protected FrameLayout createViewInstance(@NonNull ThemedReactContext reactContext) {
        FrameLayout view = new FrameLayout(reactContext);
        Log.d(TAG, "createViewInstance called");
        tryAttachUnityPlayer(reactContext, view, 0);
        return view;
    }

    @Override
    public void onDropViewInstance(@NonNull FrameLayout view) {
        super.onDropViewInstance(view);
        UnityPlayerUtils.detachUnityPlayerFromGroup(view, true);
    }

    private void tryAttachUnityPlayer(
        @NonNull ThemedReactContext reactContext,
        @NonNull FrameLayout view,
        int attempt
    ) {
        Activity activity = reactContext.getCurrentActivity();
        if (!(activity instanceof IUnityPlayerLifecycleEvents)) {
            Activity resolvedActivity = UnityPlayerUtils.resolveActivity(reactContext);
            if (resolvedActivity instanceof IUnityPlayerLifecycleEvents) {
                activity = resolvedActivity;
            }
        }
        if (activity instanceof IUnityPlayerLifecycleEvents) {
            final Activity finalActivity = activity;
            Log.d(TAG, "Attaching UnityPlayer to RN view (attempt=" + attempt + ")");
            UnityPlayerUtils.runOnUiThread(
                finalActivity,
                () -> {
                    UnityPlayerUtils.getOrCreateUnityPlayer(finalActivity);
                    UnityPlayerUtils.attachUnityPlayerToGroup(view);
                });
            return;
        }

        if (attempt >= MAX_ATTACH_RETRIES) {
            Log.e(TAG, "Failed to attach UnityPlayer: currentActivity unavailable");
            return;
        }

        if (attempt == 0 || attempt % 10 == 0) {
            Log.w(TAG, "currentActivity unavailable, retrying attach (attempt=" + attempt + ")");
        }

        view.postDelayed(
            () -> tryAttachUnityPlayer(reactContext, view, attempt + 1),
            ATTACH_RETRY_DELAY_MS);
    }
}
