// src/store/unityStore.ts
import { create } from 'zustand';
import { ModuleId } from './moduleStore';

/** Unity module IDs that require the Unity player */
export const UNITY_MODULES: ReadonlySet<ModuleId> = new Set([
  'MergeFall',
  'MineRift',
]);

export const isUnityModule = (moduleId: ModuleId): boolean =>
  UNITY_MODULES.has(moduleId);

interface UnityStoreState {
  /** Currently active Unity scene name (null = no scene active) */
  activeScene: string | null;
  /** Unity scene has confirmed it is ready to receive data */
  sceneReady: boolean;
  /** UnityPlayer native instance has been created at least once */
  playerInitialized: boolean;
  /**
   * SceneRouter is alive and ready to receive LoadScene commands.
   * Set to true when Unity sends 'ROUTER_AVAILABLE' on startup.
   * Stays true for the lifetime of the session (Unity doesn't restart).
   */
  routerAvailable: boolean;
  /**
   * The scene name that Unity currently has loaded in memory.
   * Persists across pause/resume cycles — only cleared when Unity
   * actually unloads (GAME_UNLOAD / SCENE_UNLOADED messages).
   * Used to skip LoadScene on quick tab switches.
   */
  loadedSceneName: string | null;

  setActiveScene: (scene: string | null) => void;
  setSceneReady: (ready: boolean) => void;
  setPlayerInitialized: (initialized: boolean) => void;
  setRouterAvailable: (available: boolean) => void;
  setLoadedSceneName: (name: string | null) => void;
}

export const useUnityStore = create<UnityStoreState>(set => ({
  activeScene: null,
  sceneReady: false,
  playerInitialized: false,
  routerAvailable: false,
  loadedSceneName: null,

  setActiveScene: scene => set({ activeScene: scene, sceneReady: false }),
  setSceneReady: ready => set({ sceneReady: ready }),
  setPlayerInitialized: initialized => set({ playerInitialized: initialized }),
  setRouterAvailable: available => set({ routerAvailable: available }),
  setLoadedSceneName: name => set({ loadedSceneName: name }),
}));
