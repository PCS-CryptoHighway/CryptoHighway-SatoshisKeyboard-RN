// src/components/UnityGameLayer.tsx
//
// Persistent Unity rendering layer.
// Mounts the native UnityView ONCE and never unmounts it.
// Visibility is controlled by the unityStore's activeScene:
//   - activeScene !== null  → fades in, receives touch, Unity resumed
//   - activeScene === null  → fades out (opacity 0→1→0), Unity paused
//
// Rendered as an absolute overlay inside the tab content area so the
// bottom tab bar remains visible and interactive.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StatusBar, StyleSheet } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import UnityView, { UnityViewRef } from './UnityView';
import { useUnityStore } from '../store/unityStore';
import { useModuleStore } from '../store/moduleStore';
import { useAppStore } from '../store/appStore';
import {
  registerUnityRef,
  unregisterUnityRef,
  dispatchUnityMessage,
} from '../services/unity/unityBridge';

const FADE_IN_MS = 300;
const FADE_OUT_MS = 200;
// Overlay fades in with a small delay so instant resumes (Aşama 2 — scene
// already loaded) never flash the overlay at all.
const OVERLAY_APPEAR_DELAY_MS = 60;
const OVERLAY_FADE_IN_MS = 200;
const OVERLAY_FADE_OUT_MS = 350;

const UnityGameLayer: React.FC = () => {
  const unityRef = useRef<UnityViewRef>(null);
  const activeScene = useUnityStore(s => s.activeScene);
  const sceneReady = useUnityStore(s => s.sceneReady);
  const selectedModule = useModuleStore(s => s.selectedModule);
  const splashFinished = useAppStore(s => s.splashFinished);
  const setRouterAvailable = useUnityStore(s => s.setRouterAvailable);

  // Once a Unity scene has been requested we mount the native view.
  // We never unmount it again to avoid SurfaceView destroy/recreate flicker.
  const [nativeViewMounted, setNativeViewMounted] = useState(false);
  // Keeps the loading overlay in the tree until its fade-out finishes.
  const [overlayMounted, setOverlayMounted] = useState(false);

  const containerOpacity = useSharedValue(0);
  const overlayOpacity = useSharedValue(0);

  useEffect(() => {
    // Mount the native Unity view as soon as:
    // 1) splash is finished AND
    // 2) either a Unity scene is active OR selected module is a Unity module.
    const unityModuleSelected =
      selectedModule === 'MergeFall' || selectedModule === 'MineRift';
    if (splashFinished && (activeScene !== null || unityModuleSelected) && !nativeViewMounted) {
      console.log('[UnityGameLayer] Mounting native UnityView', {
        activeScene,
        selectedModule,
      });
      setNativeViewMounted(true);
    }
  }, [activeScene, splashFinished, nativeViewMounted, selectedModule]);

  // Register the ref with the bridge singleton
  useEffect(() => {
    if (nativeViewMounted) {
      registerUnityRef(unityRef);
      return () => unregisterUnityRef();
    }
  }, [nativeViewMounted]);

  // ROUTER_AVAILABLE is intercepted here (not forwarded to scene handlers).
  // All other messages are dispatched to the active scene's handler.
  const handleUnityMessage = useCallback(
    (message: string) => {
      const normalizedMessage = message
        .trim()
        .toUpperCase()
        .replace(/[^A-Z_]/g, '');
      const isRouterAvailableMessage =
        normalizedMessage.includes('ROUTER') &&
        (normalizedMessage.includes('AVAILABLE') ||
          normalizedMessage.includes('READY'));

      if (isRouterAvailableMessage) {
        console.log('[UnityGameLayer] Router available message received:', message);
        setRouterAvailable(true);
        return;
      }
      dispatchUnityMessage(message);
    },
    [setRouterAvailable],
  );

  const isVisible = activeScene !== null;
  const isSceneLoading = isVisible && !sceneReady;

  // ── Container fade ─────────────────────────────────────────────────────────
  useEffect(() => {
    containerOpacity.value = withTiming(isVisible ? 1 : 0, {
      duration: isVisible ? FADE_IN_MS : FADE_OUT_MS,
    });
  }, [isVisible, containerOpacity]);

  // ── Status bar ─────────────────────────────────────────────────────────────
  // Driven from JS so it transitions once, cleanly, instead of fighting
  // Unity's native window-flag changes.
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    StatusBar.setHidden(isVisible, 'none');
    return () => {
      if (isVisible) StatusBar.setHidden(false, 'none');
    };
  }, [isVisible]);

  // ── Loading overlay fade ───────────────────────────────────────────────────
  useEffect(() => {
    if (isSceneLoading) {
      setOverlayMounted(true);
      // Delay before appearing: if the scene is already in memory (Aşama 2),
      // sceneReady flips before the delay fires and users see no overlay at all.
      overlayOpacity.value = withDelay(
        OVERLAY_APPEAR_DELAY_MS,
        withTiming(1, { duration: OVERLAY_FADE_IN_MS }),
      );
    } else {
      overlayOpacity.value = withTiming(0, { duration: OVERLAY_FADE_OUT_MS }, finished => {
        if (finished) runOnJS(setOverlayMounted)(false);
      });
    }
  }, [isSceneLoading, overlayOpacity]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
  }));

  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  if (!nativeViewMounted) {
    return null;
  }

  return (
    <Animated.View
      style={[styles.container, containerAnimatedStyle]}
      pointerEvents={isVisible ? 'auto' : 'none'}
    >
      <UnityView
        ref={unityRef}
        style={styles.unity}
        onUnityMessage={handleUnityMessage}
      />
      {overlayMounted && (
        <Animated.View
          style={[styles.overlay, overlayAnimatedStyle]}
          pointerEvents="auto"
        >
          <ActivityIndicator size="large" color="#22d3ee" />
        </Animated.View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  unity: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default React.memo(UnityGameLayer);
