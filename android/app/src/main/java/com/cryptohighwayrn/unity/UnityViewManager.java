package com.cryptohighwayrn.unity;

import android.app.Activity;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;
import android.widget.FrameLayout;

import androidx.annotation.NonNull;

import com.facebook.react.uimanager.SimpleViewManager;
import com.facebook.react.uimanager.ThemedReactContext;
import com.unity3d.player.UnityPlayer;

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
        // Create a FrameLayout to hold the Unity View
        FrameLayout view = new FrameLayout(reactContext);
        
        // We need to attach the UnityPlayer to this view
        // IMPORTANT: The UnityPlayer is a singleton and usually attached to the Activity.
        // We have to be careful about managing its parent.
        
        if (UnityPlayer.currentActivity != null) {
             Activity activity = UnityPlayer.currentActivity;
             // Ensure we are on UI thread
             activity.runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    final View unityPlayerView = getUnityPlayerView();
                    if (unityPlayerView != null) {
                        // Detach from previous parent if exists
                        ViewParent parent = unityPlayerView.getParent();
                        if (parent instanceof ViewGroup) {
                            ((ViewGroup) parent).removeView(unityPlayerView);
                        }
                        
                        // Add to our layout
                        view.addView(unityPlayerView, new FrameLayout.LayoutParams(
                                ViewGroup.LayoutParams.MATCH_PARENT,
                                ViewGroup.LayoutParams.MATCH_PARENT));
                        
                        // Request focus
                        unityPlayerView.requestFocus();
                    }
                }
             });
        }
        
        return view;
    }
    
    @Override
    public void onDropViewInstance(@NonNull FrameLayout view) {
        super.onDropViewInstance(view);
        View unityPlayerView = UnityPlayerUtils.getUnityPlayer();
        if (unityPlayerView != null && unityPlayerView.getParent() == view) {
             view.removeView(unityPlayerView);
        }
    }

    // Helper to get the Unity Player view safely
    private View getUnityPlayerView() {
        // This assumes Unity is initialized. 
        // In a real library, we might access the UnityPlayer instance via reflection or a static helper
        // provided by the exported project's UnityPlayerActivity or similar.
        // For now, we assume standard Unity export where we can access the view if initialized.
        // Note: This part often requires custom handling depending on how Unity is launched.
        // A common pattern is to hold a reference to mUnityPlayer in the Activity or a Singleton.
        
        // For this implementation, we will try to find it or assume it's available.
        // Since we can't easily access the non-static 'getView()' of UnityPlayer without an instance,
        // we might need to modify the UnityPlayerActivity to expose it, or store it in a static field.
        
        // Placeholder for the actual view retrieval logic.
        // In many integrations, the UnityPlayer instance is stored in a static variable in the Activity 
        // or a helper class when the Activity is created.
        return UnityPlayerUtils.getUnityPlayer(); 
    }
}
