// src/services/unity/unityBridge.ts
//
// Singleton bridge between React Native and the native UnityPlayer.
// UnityGameLayer registers its ref here; game hooks call these functions.

import { NativeModules, Platform } from 'react-native';
import type { UnityViewRef } from '../../components/UnityView';

const { UnityModule } = NativeModules;

// ---------------------------------------------------------------------------
// Ref management
// ---------------------------------------------------------------------------

let viewRef: React.RefObject<UnityViewRef | null> | null = null;

export function registerUnityRef(ref: React.RefObject<UnityViewRef | null>) {
  viewRef = ref;
}

export function unregisterUnityRef() {
  viewRef = null;
}

// ---------------------------------------------------------------------------
// Commands → Unity
// ---------------------------------------------------------------------------

export function postMessage(
  gameObject: string,
  methodName: string,
  message: string,
) {
  viewRef?.current?.postMessage(gameObject, methodName, message);
}

export function pauseUnity() {
  viewRef?.current?.pause();
}

export function resumeUnity() {
  viewRef?.current?.resume();
}

/**
 * Pre-warm the UnityPlayer during splash so the first game open is instant.
 * Call once after splash finishes.
 */
export function preWarmUnity() {
  if (Platform.OS === 'android' && UnityModule?.preWarmUnity) {
    UnityModule.preWarmUnity();
  }
}

// ---------------------------------------------------------------------------
// Message routing (Unity → RN)
// ---------------------------------------------------------------------------

type MessageHandler = (message: string) => void;

let activeHandler: MessageHandler | null = null;

export function setMessageHandler(handler: MessageHandler | null) {
  activeHandler = handler;
}

/**
 * Called by UnityGameLayer when a message arrives from Unity.
 * Routes to the currently active handler (set by useUnityScene).
 */
export function dispatchUnityMessage(message: string) {
  activeHandler?.(message);
}
