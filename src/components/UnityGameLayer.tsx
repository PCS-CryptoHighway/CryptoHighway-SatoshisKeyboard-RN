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

import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import UnityView, { UnityViewRef } from './UnityView';
import { useUnityStore } from '../store/unityStore';
import { useAppStore } from '../store/appStore';
import {
  registerUnityRef,
  unregisterUnityRef,
  dispatchUnityMessage,
} from '../services/unity/unityBridge';

const UnityGameLayer: React.FC = () => {
  const unityRef = useRef<UnityViewRef>(null);
  const activeScene = useUnityStore(s => s.activeScene);
  const splashFinished = useAppStore(s => s.splashFinished);

  // Once a Unity scene has been requested we mount the native view.
  // We never unmount it again to avoid SurfaceView destroy/recreate flicker.
  const [nativeViewMounted, setNativeViewMounted] = useState(false);

  useEffect(() => {
    if (activeScene && splashFinished && !nativeViewMounted) {
      setNativeViewMounted(true);
    }
  }, [activeScene, splashFinished, nativeViewMounted]);

  // Register the ref with the bridge singleton
  useEffect(() => {
    if (nativeViewMounted) {
      registerUnityRef(unityRef);
      return () => unregisterUnityRef();
    }
  }, [nativeViewMounted]);

  const isVisible = activeScene !== null;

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
        onUnityMessage={dispatchUnityMessage}
      />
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
});

export default React.memo(UnityGameLayer);
