// src/components/UnityGameLayer.tsx
//
// Persistent Unity rendering layer.
// Mounts the native UnityView ONCE and never unmounts it.
// Visibility is controlled by the unityStore's activeScene:
//   - activeScene !== null  → visible, receives touch, Unity resumed
//   - activeScene === null  → hidden (opacity 0, no touch), Unity paused
//
// Rendered as an absolute overlay inside the tab content area so the
// bottom tab bar remains visible and interactive.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StatusBar, StyleSheet, Text, View } from 'react-native';
import UnityView, { UnityViewRef } from './UnityView';
import { useUnityStore } from '../store/unityStore';
import { useModuleStore } from '../store/moduleStore';
import { useAppStore } from '../store/appStore';
import {
  registerUnityRef,
  unregisterUnityRef,
  dispatchUnityMessage,
} from '../services/unity/unityBridge';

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

  useEffect(() => {
    // Mount the native Unity view as soon as:
    // 1) splash is finished AND
    // 2) either a Unity scene is active OR selected module is a Unity module.
    // This avoids race conditions where activeScene flips before mount.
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

  // On Android, Unity takes over the full screen (hiding the status bar).
  // We drive that transition explicitly from JS so it happens in a single
  // clean step rather than fighting Unity's internal flag changes.
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    StatusBar.setHidden(isVisible, 'none');
    return () => {
      if (isVisible) StatusBar.setHidden(false, 'none');
    };
  }, [isVisible]);

  if (!nativeViewMounted) {
    return null;
  }

  return (
    <View
      style={[styles.container, !isVisible && styles.hidden]}
      pointerEvents={isVisible ? 'auto' : 'none'}
    >
      <UnityView
        ref={unityRef}
        style={styles.unity}
        onUnityMessage={handleUnityMessage}
      />
      {isSceneLoading && (
        <View style={styles.loadingOverlay} pointerEvents="auto">
          <ActivityIndicator size="large" color="#22d3ee" />
          <Text style={styles.loadingText}>Loading {activeScene}...</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  hidden: {
    opacity: 0,
  },
  unity: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.88)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 14,
    fontFamily: 'DMSans-SemiBold',
    marginTop: 12,
  },
});

export default React.memo(UnityGameLayer);
