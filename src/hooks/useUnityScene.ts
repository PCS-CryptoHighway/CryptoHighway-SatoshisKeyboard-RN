// src/hooks/useUnityScene.ts
//
// Reusable hook that manages the full lifecycle of a Unity scene
// through the strict SceneRouter contract.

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
const LOAD_WATCHDOG_MS = 4500;
// Temporary diagnostic target:
// Some Unity logs show `ROUTER_AVAILABLE:SceneRouter ` (trailing space).
const ROUTER_GAME_OBJECT = 'SceneRouter';

export interface UnitySceneConfig {
  /** Unity scene name — must match the scene name in Unity Build Settings */
  sceneName: string;
  /** Callback when Unity sends a message (optional, raw handler) */
  onMessage?: (message: string) => void;
  /** Called when Unity requests unload (GAME_UNLOAD) */
  onGameUnload?: () => void;
}

export function useUnityScene(config: UnitySceneConfig) {
  const { sceneName, onMessage, onGameUnload } = config;

  const user = useAuthStore(s => s.user);
  const queryClient = useQueryClient();
  const setActiveScene = useUnityStore(s => s.setActiveScene);
  const setSceneReady = useUnityStore(s => s.setSceneReady);
  const setRouterAvailable = useUnityStore(s => s.setRouterAvailable);
  const setLoadedSceneName = useUnityStore(s => s.setLoadedSceneName);
  const sceneReady = useUnityStore(s => s.sceneReady);
  const routerAvailable = useUnityStore(s => s.routerAvailable);
  const loadedSceneName = useUnityStore(s => s.loadedSceneName);

  // Keep latest values in refs to use inside stable callbacks
  const onMessageRef = useRef(onMessage);
  const onGameUnloadRef = useRef(onGameUnload);
  const sceneReadyRef = useRef(sceneReady);
  const routerAvailableRef = useRef(routerAvailable);
  const loadedSceneNameRef = useRef(loadedSceneName);
  const isFocusedRef = useRef(false);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);
  useEffect(() => {
    onGameUnloadRef.current = onGameUnload;
  }, [onGameUnload]);
  useEffect(() => {
    sceneReadyRef.current = sceneReady;
  }, [sceneReady]);
  useEffect(() => {
    routerAvailableRef.current = routerAvailable;
  }, [routerAvailable]);
  useEffect(() => {
    loadedSceneNameRef.current = loadedSceneName;
  }, [loadedSceneName]);

  const postRouterCommand = useCallback(
    (methodName: string, message: string) => {
      postMessage(ROUTER_GAME_OBJECT, methodName, message);
    },
    [],
  );

  const requestLoadScene = useCallback(
    (reason: string) => {
      console.log(`[UnityBridge:${sceneName}] load request (${reason})`);
      postRouterCommand('LoadScene', sceneName);
    },
    [sceneName, postRouterCommand],
  );

  // ── Token sending ─────────────────────────────────────────────

  const sendTokenToUnity = useCallback(async () => {
    if (!user || !routerAvailableRef.current) return;
    try {
      const idToken = await user.getIdToken();
      const payload = JSON.stringify({ idToken, userId: user.uid });
      console.log(`[UnityBridge:${sceneName}] send token via router`);
      postRouterCommand('ReceiveToken', payload);
    } catch (e) {
      console.warn(`[UnityBridge:${sceneName}] token error`, e);
    }
  }, [user, sceneName, postRouterCommand]);

  // ── Message handler ───────────────────────────────────────────

  const handleMessage = useCallback(
    (message: string) => {
      onMessageRef.current?.(message);

      if (message === 'GAME_UNLOAD') {
        setLoadedSceneName(null);
        setActiveScene(null);
        setMessageHandler(null);
        pauseUnity();
        onGameUnloadRef.current?.();
      }

      if (message === 'SCENE_UNLOADED') {
        setLoadedSceneName(null);
        if (isFocusedRef.current) {
          // Unload can finish after quick tab back/forward. Re-request load.
          requestLoadScene('scene-unloaded-while-focused');
        }
      }

      if (message === `SCENE_READY:${sceneName}`) {
        setRouterAvailable(true);
        setSceneReady(true);
        setLoadedSceneName(sceneName);
        sendTokenToUnity();
      }
    },
    [
      sceneName,
      setActiveScene,
      setRouterAvailable,
      setSceneReady,
      setLoadedSceneName,
      sendTokenToUnity,
      requestLoadScene,
    ],
  );

  // ── Send LoadScene when router becomes available ──────────────

  useEffect(() => {
    if (routerAvailable && isFocusedRef.current) {
      requestLoadScene('router-available');
    }
  }, [routerAvailable, requestLoadScene]);

  // ── Focus / Blur lifecycle ────────────────────────────────────

  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;
      setActiveScene(sceneName);
      resumeUnity();
      setMessageHandler(handleMessage);

      const alreadyLoaded = loadedSceneNameRef.current === sceneName;
      if (alreadyLoaded) {
        // Scene is still in Unity memory from a previous visit — skip the
        // full LoadScene round-trip and mark ready immediately.
        // Do NOT call sendTokenToUnity() here: the token from the initial
        // load is still valid, and re-sending it triggers Unity's
        // initialization logic which would spawn objects on top of the
        // existing scene state. The tokenInterval handles periodic refresh.
        console.log(
          `[UnityBridge:${sceneName}] resume: scene already loaded, skipping LoadScene`,
        );
        setSceneReady(true);
      } else if (routerAvailableRef.current) {
        requestLoadScene('focus');
      }
      // If router is not yet available, the routerAvailable effect handles it.

      const loadWatchdogTimer = setTimeout(() => {
        if (!isFocusedRef.current || sceneReadyRef.current) return;
        console.warn(
          `[UnityBridge:${sceneName}] LoadScene timeout: no SCENE_READY/SCENE_LOAD_FAILED (target=${ROUTER_GAME_OBJECT})`,
        );
      }, LOAD_WATCHDOG_MS);

      const tokenInterval = setInterval(
        sendTokenToUnity,
        TOKEN_REFRESH_INTERVAL,
      );

      return () => {
        console.log(`[UnityBridge:${sceneName}] blur -> cleanup`);
        isFocusedRef.current = false;
        clearTimeout(loadWatchdogTimer);
        clearInterval(tokenInterval);

        // Do NOT send UnloadScene here — the scene stays in Unity memory so
        // quick tab switches resume instantly without a reload penalty.
        // Unity unloads itself on GAME_UNLOAD; we clear loadedSceneName then.

        pauseUnity();
        setActiveScene(null);
        setMessageHandler(null);

        if (user?.uid) {
          queryClient.invalidateQueries({ queryKey: ['wallet', user.uid] });
        }
      };
    }, [
      sceneName,
      sendTokenToUnity,
      handleMessage,
      requestLoadScene,
      setActiveScene,
      setSceneReady,
      queryClient,
      user?.uid,
    ]),
  );
}
