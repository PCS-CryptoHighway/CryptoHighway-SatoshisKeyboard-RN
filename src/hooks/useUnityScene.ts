// src/hooks/useUnityScene.ts
//
// Reusable hook that manages the full lifecycle of a Unity scene:
//   - Activates/deactivates the scene via unityStore
//   - Resumes/pauses the Unity player on focus/blur
//   - Sends authentication token on focus + periodic refresh
//   - Routes Unity→RN messages to the provided handler
//   - Cleans up on blur/unmount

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
  /** GameObject that receives the load-data message */
  gameObject: string;
  /** Method name on the GameObject for receiving auth data */
  loadDataMethod: string;
  /** Method name on the GameObject for the restart command */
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

  // Keep latest callbacks in refs to avoid re-triggering useFocusEffect
  const onMessageRef = useRef(onMessage);
  const onGameUnloadRef = useRef(onGameUnload);
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);
  useEffect(() => {
    onGameUnloadRef.current = onGameUnload;
  }, [onGameUnload]);

  const sendTokenToUnity = useCallback(async () => {
    if (!user) return;
    try {
      const idToken = await user.getIdToken();
      postMessage(
        gameObject,
        loadDataMethod,
        JSON.stringify({ idToken, userId: user.uid }),
      );
    } catch (e) {
      console.warn(`[UnityBridge:${sceneName}] token/post error`, e);
    }
  }, [user, gameObject, loadDataMethod, sceneName]);

  // Register message handler for this scene
  const handleMessage = useCallback(
    (message: string) => {
      // Forward to custom handler first
      onMessageRef.current?.(message);

      // Handle well-known messages
      if (message === 'GAME_UNLOAD') {
        pauseUnity();
        onGameUnloadRef.current?.();
      }

      // Future: handle SCENE_READY:<sceneName> from SceneRouter
      if (message === `SCENE_READY:${sceneName}`) {
        setSceneReady(true);
      }
    },
    [sceneName, setSceneReady],
  );

  useFocusEffect(
    useCallback(() => {
      // ── FOCUS ──
      setActiveScene(sceneName);
      resumeUnity();
      setMessageHandler(handleMessage);

      // Send restart + token after a brief delay for Unity to stabilize.
      // TODO: Replace with SCENE_READY callback when Unity implements SceneRouter.
      const bootstrapTimer = setTimeout(() => {
        postMessage(gameObject, restartMethod, 'RESTART_GAME');
        sendTokenToUnity();
      }, 400);

      const tokenInterval = setInterval(sendTokenToUnity, TOKEN_REFRESH_INTERVAL);

      // ── BLUR / UNMOUNT ──
      return () => {
        clearTimeout(bootstrapTimer);
        clearInterval(tokenInterval);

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
