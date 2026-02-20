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
const pendingCommands: Array<{
  gameObject: string;
  methodName: string;
  message: string;
}> = [];
let pendingLifecycle: 'pause' | 'resume' | null = null;
const MAX_PENDING_COMMANDS = 64;

export function registerUnityRef(ref: React.RefObject<UnityViewRef | null>) {
  viewRef = ref;
  flushPending();
  setTimeout(flushPending, 0);
  setTimeout(flushPending, 300);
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
  const unity = viewRef?.current;
  if (unity) {
    unity.postMessage(gameObject, methodName, message);
    return;
  }

  if (pendingCommands.length >= MAX_PENDING_COMMANDS) {
    pendingCommands.shift();
  }
  pendingCommands.push({ gameObject, methodName, message });
}

export function pauseUnity() {
  const unity = viewRef?.current;
  if (unity) {
    unity.pause();
    pendingLifecycle = null;
    return;
  }
  pendingLifecycle = 'pause';
}

export function resumeUnity() {
  const unity = viewRef?.current;
  if (unity) {
    unity.resume();
    pendingLifecycle = null;
    return;
  }
  pendingLifecycle = 'resume';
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

function flushPending() {
  const unity = viewRef?.current;
  if (!unity) return;

  if (pendingLifecycle) {
    if (pendingLifecycle === 'resume') {
      unity.resume();
    } else {
      unity.pause();
    }
    pendingLifecycle = null;
  }

  while (pendingCommands.length > 0) {
    const command = pendingCommands.shift();
    if (!command) continue;
    unity.postMessage(command.gameObject, command.methodName, command.message);
  }
}
