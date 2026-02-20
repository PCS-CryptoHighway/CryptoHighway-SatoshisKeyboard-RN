// src/hooks/useUnityScene.ts
//
// Reusable hook that manages the full lifecycle of a Unity scene.
//
// DUAL-MODE: Automatically detects whether Unity's SceneRouter is available.
//   - SceneRouter available (routerAvailable=true):
//       Uses SceneRouter protocol — LoadScene/UnloadScene/ReceiveToken
//   - SceneRouter NOT available (routerAvailable=false):
//       Uses legacy protocol — direct postMessage to the game's GameObject
//
// This allows shipping with or without SceneRouter. When the Unity team
// deploys the SceneRouter update, the app switches automatically — no
// RN code changes or config toggles needed.

import { useCallback, useEffect, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import { useUnityStore } from '../store/unityStore';
import {
  postMessage,
  pauseUnity,
  resumeUnity,
  setMessageHandler,
} from '../services/unity/unityBridge';

const TOKEN_REFRESH_INTERVAL = 15 * 60 * 1000; // 15 min

export interface UnitySceneConfig {
  /** Unity scene / module identifier (e.g. 'MergeFall') */
  sceneName: string;
  /** GameObject that receives the load-data message (legacy mode) */
  gameObject: string;
  /** Method name on the GameObject for receiving auth data (legacy mode) */
  loadDataMethod: string;
  /** Method name on the GameObject for the restart command (legacy mode) */
  restartMethod?: string;
  /** Callback when Unity sends a message (optional, raw handler) */
  onMessage?: (message: string) => void;
  /** Called when Unity requests unload (GAME_UNLOAD) */
  onGameUnload?: () => void;
}

export function useUnityScene(config: UnitySceneConfig) {
  const {
    sceneName,
    gameObject,
    loadDataMethod,
    restartMethod = 'OnMessageFromReact',
    onMessage,
    onGameUnload,
  } = config;

  const user = useAuthStore(s => s.user);
  const queryClient = useQueryClient();
  const setActiveScene = useUnityStore(s => s.setActiveScene);
  const setSceneReady = useUnityStore(s => s.setSceneReady);
  const routerAvailable = useUnityStore(s => s.routerAvailable);

  // Keep latest callbacks in refs to avoid re-triggering useFocusEffect
  const onMessageRef = useRef(onMessage);
  const onGameUnloadRef = useRef(onGameUnload);
  const routerAvailableRef = useRef(routerAvailable);
  useEffect(() => { onMessageRef.current = onMessage; }, [onMessage]);
  useEffect(() => { onGameUnloadRef.current = onGameUnload; }, [onGameUnload]);
  useEffect(() => { routerAvailableRef.current = routerAvailable; }, [routerAvailable]);

  // ── Token sending (works in both modes) ──────────────────────

  const sendTokenToUnity = useCallback(async () => {
    if (!user) return;
    try {
      const idToken = await user.getIdToken();
      const payload = JSON.stringify({ idToken, userId: user.uid });

      if (routerAvailableRef.current) {
        // SceneRouter mode: token goes through the router
        postMessage('SceneRouter', 'ReceiveToken', payload);
      } else {
        // Legacy mode: token goes directly to the game object
        postMessage(gameObject, loadDataMethod, payload);
      }
    } catch (e) {
      console.warn(`[UnityBridge:${sceneName}] token/post error`, e);
    }
  }, [user, gameObject, loadDataMethod, sceneName]);

  // ── Message handler ──────────────────────────────────────────

  const handleMessage = useCallback(
    (message: string) => {
      // Forward to custom handler first
      onMessageRef.current?.(message);

      // Handle well-known messages
      if (message === 'GAME_UNLOAD') {
        pauseUnity();
        onGameUnloadRef.current?.();
      }

      // SceneRouter mode: scene is loaded and ready
      if (message === `SCENE_READY:${sceneName}`) {
        setSceneReady(true);
        sendTokenToUnity();
      }
    },
    [sceneName, setSceneReady, sendTokenToUnity],
  );

  // ── Focus / Blur lifecycle ───────────────────────────────────

  useFocusEffect(
    useCallback(() => {
      // ── FOCUS ──
      setActiveScene(sceneName);
      resumeUnity();
      setMessageHandler(handleMessage);

      let bootstrapTimer: ReturnType<typeof setTimeout> | null = null;

      if (routerAvailableRef.current) {
        // SceneRouter mode: request scene load, wait for SCENE_READY
        postMessage('SceneRouter', 'LoadScene', sceneName);
        // Token will be sent when SCENE_READY is received (in handleMessage)
      } else {
        // Legacy mode: send restart + token after a brief delay
        bootstrapTimer = setTimeout(() => {
          postMessage(gameObject, restartMethod, 'RESTART_GAME');
          sendTokenToUnity();
        }, 400);
      }

      const tokenInterval = setInterval(sendTokenToUnity, TOKEN_REFRESH_INTERVAL);

      // ── BLUR / UNMOUNT ──
      return () => {
        if (bootstrapTimer) clearTimeout(bootstrapTimer);
        clearInterval(tokenInterval);

        if (routerAvailableRef.current) {
          // SceneRouter mode: tell Unity to unload the scene
          postMessage('SceneRouter', 'UnloadScene', '');
        }

        pauseUnity();
        setActiveScene(null);
        setMessageHandler(null);

        // Refresh wallet data when leaving a game
        if (user?.uid) {
          queryClient.invalidateQueries({ queryKey: ['wallet', user.uid] });
        }
      };
    }, [
      sceneName,
      gameObject,
      restartMethod,
      sendTokenToUnity,
      handleMessage,
      setActiveScene,
      queryClient,
      user?.uid,
    ]),
  );
}
