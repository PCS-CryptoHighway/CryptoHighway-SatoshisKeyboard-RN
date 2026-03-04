package com.cryptohighwayrn.unity;

// ============================================================
// [UNITY DISABLED] Geçici stub — unityLibrary devre dışıyken
// derleme hatası vermemek için IUnityPlayerLifecycleEvents
// import'u kaldırıldı, tryAttach no-op yapıldı.
// ============================================================

import android.app.Activity;
import android.util.Log;
import android.widget.FrameLayout;

import androidx.annotation.NonNull;

import com.facebook.react.uimanager.SimpleViewManager;
import com.facebook.react.uimanager.ThemedReactContext;

public class UnityViewManager extends SimpleViewManager<FrameLayout> {
    public static final String REACT_CLASS = "UnityView";
    private static final String TAG = "UnityViewManager[STUB]";

    @NonNull
    @Override
    public String getName() { return REACT_CLASS; }

    @NonNull
    @Override
    protected FrameLayout createViewInstance(@NonNull ThemedReactContext reactContext) {
        Log.d(TAG, "createViewInstance: Unity is disabled (stub), returning empty FrameLayout");
        return new FrameLayout(reactContext);
    }

    @Override
    public void onDropViewInstance(@NonNull FrameLayout view) {
        super.onDropViewInstance(view);
        // no-op: Unity disabled
    }
}
