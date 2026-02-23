// src/hooks/useUnityScene.ts
//
// Reusable hook that manages the full lifecycle of a Unity scene via SceneRouter.
//
// DUAL-MODE:
//   - Router mode (router object available):
//       LoadScene/UnloadScene/ReceiveToken through router object
//   - Legacy mode (router unavailable):
//       Direct postMessage to game object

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
const ROUTER_FALLBACK_DELAY_MS = 1200;
// Temporary compatibility:
// - Preferred contract: SceneRouter
// - Transitional aliases: SceneRoute, SCENE_ROUTER, GameObject
const ROUTER_GAME_OBJECTS = ['SceneRouter', 'SceneRoute', 'SCENE_ROUTER', 'GameObject'] as const;

export interface UnitySceneConfig {
  /** Unity scene name — must match the scene name in Unity Build Settings */
  sceneName: string;
  /** Legacy mode target game object (default: sceneName) */
  gameObject?: string;
  /** Legacy mode load-data method (default: `${sceneName}LoadData`) */
  loadDataMethod?: string;
  /** Legacy mode restart method */
  restartMethod?: string;
  /** Callback when Unity sends a message (optional, raw handler) */
  onMessage?: (message: string) => void;
  /** Called when Unity requests unload (GAME_UNLOAD) */
  onGameUnload?: () => void;
}

export function useUnityScene(config: UnitySceneConfig) {
  const {
    sceneName,
    gameObject = sceneName,
    loadDataMethod = `${sceneName}LoadData`,
    restartMethod = 'OnMessageFromReact',
    onMessage,
    onGameUnload,
  } = config;

  const user = useAuthStore(s => s.user);
  const queryClient = useQueryClient();
  const setActiveScene = useUnityStore(s => s.setActiveScene);
  const setSceneReady = useUnityStore(s => s.setSceneReady);
  const setRouterAvailable = useUnityStore(s => s.setRouterAvailable);
  const sceneReady = useUnityStore(s => s.sceneReady);
  const routerAvailable = useUnityStore(s => s.routerAvailable);

  // Keep latest values in refs to use inside stable callbacks
  const onMessageRef = useRef(onMessage);
  const onGameUnloadRef = useRef(onGameUnload);
  const sceneReadyRef = useRef(sceneReady);
  const routerAvailableRef = useRef(routerAvailable);
  const isFocusedRef = useRef(false);

  useEffect(() => { onMessageRef.current = onMessage; }, [onMessage]);
  useEffect(() => { onGameUnloadRef.current = onGameUnload; }, [onGameUnload]);
  useEffect(() => { sceneReadyRef.current = sceneReady; }, [sceneReady]);
  useEffect(() => { routerAvailableRef.current = routerAvailable; }, [routerAvailable]);

  // ── Token sending ─────────────────────────────────────────────

  const sendTokenToUnity = useCallback(async () => {
    if (!user) return;
    try {
      const idToken = await user.getIdToken();
      const payload = JSON.stringify({ idToken, userId: user.uid });
      if (routerAvailableRef.current) {
        console.log(`[UnityBridge:${sceneName}] send token via router`);
        ROUTER_GAME_OBJECTS.forEach(routerObject => {
          postMessage(routerObject, 'ReceiveToken', payload);
        });
      } else {
        // Router probe + legacy fallback for exports that switched to router flow
        // but forgot to send ROUTER_AVAILABLE.
        console.log(`[UnityBridge:${sceneName}] send token via probe (router+legacy)`);
        ROUTER_GAME_OBJECTS.forEach(routerObject => {
          postMessage(routerObject, 'ReceiveToken', payload);
        });
        postMessage(gameObject, loadDataMethod, payload);
      }
    } catch (e) {
      console.warn(`[UnityBridge:${sceneName}] token error`, e);
    }
  }, [user, sceneName, gameObject, loadDataMethod]);

  // ── Message handler ───────────────────────────────────────────

  const handleMessage = useCallback(
    (message: string) => {
      onMessageRef.current?.(message);

      if (message === 'GAME_UNLOAD') {
        pauseUnity();
        onGameUnloadRef.current?.();
      }

      if (message === `SCENE_READY:${sceneName}`) {
        // If SCENE_READY arrives we know the router path is alive.
        setRouterAvailable(true);
        setSceneReady(true);
        sendTokenToUnity();
      }
    },
    [sceneName, setRouterAvailable, setSceneReady, sendTokenToUnity],
  );

  // ── Send LoadScene when router becomes available ──────────────

  useEffect(() => {
    if (routerAvailable && isFocusedRef.current) {
      ROUTER_GAME_OBJECTS.forEach(routerObject => {
        postMessage(routerObject, 'LoadScene', sceneName);
      });
    }
  }, [routerAvailable, sceneName]);

  // ── Focus / Blur lifecycle ────────────────────────────────────

  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;
      setActiveScene(sceneName);
      resumeUnity();
      setMessageHandler(handleMessage);

      let bootstrapTimer: ReturnType<typeof setTimeout> | null = null;

      if (routerAvailableRef.current) {
        console.log(`[UnityBridge:${sceneName}] focus -> router LoadScene`);
        ROUTER_GAME_OBJECTS.forEach(routerObject => {
          postMessage(routerObject, 'LoadScene', sceneName);
        });
      } else {
        console.log(`[UnityBridge:${sceneName}] focus -> router probe + legacy fallback`);
        ROUTER_GAME_OBJECTS.forEach(routerObject => {
          postMessage(routerObject, 'LoadScene', sceneName);
        });
        bootstrapTimer = setTimeout(() => {
          if (sceneReadyRef.current) return;
          console.log(`[UnityBridge:${sceneName}] fallback -> legacy bootstrap`);
          postMessage(gameObject, restartMethod, 'RESTART_GAME');
          sendTokenToUnity();
        }, ROUTER_FALLBACK_DELAY_MS);
      }

      const tokenInterval = setInterval(sendTokenToUnity, TOKEN_REFRESH_INTERVAL);

      return () => {
        console.log(`[UnityBridge:${sceneName}] blur -> cleanup`);
        isFocusedRef.current = false;
        if (bootstrapTimer) clearTimeout(bootstrapTimer);
        clearInterval(tokenInterval);

        ROUTER_GAME_OBJECTS.forEach(routerObject => {
          postMessage(routerObject, 'UnloadScene', '');
        });

        pauseUnity();
        setActiveScene(null);
        setMessageHandler(null);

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
