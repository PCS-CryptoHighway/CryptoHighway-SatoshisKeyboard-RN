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

  setActiveScene: (scene: string | null) => void;
  setSceneReady: (ready: boolean) => void;
  setPlayerInitialized: (initialized: boolean) => void;
  setRouterAvailable: (available: boolean) => void;
}

export const useUnityStore = create<UnityStoreState>(set => ({
  activeScene: null,
  sceneReady: false,
  playerInitialized: false,
  routerAvailable: false,

  setActiveScene: scene => set({ activeScene: scene, sceneReady: false }),
  setSceneReady: ready => set({ sceneReady: ready }),
  setPlayerInitialized: initialized => set({ playerInitialized: initialized }),
  setRouterAvailable: available => set({ routerAvailable: available }),
}));
