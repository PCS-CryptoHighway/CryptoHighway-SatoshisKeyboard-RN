// Peer dependency probe: the consumer's zustand must be the one that runs (one copy in the bundle).
import { createStore, type StoreApi } from 'zustand/vanilla'

export type SKDunya = 'markets' | 'terminal' | 'arcade' | 'forge' | 'signal'
export type SKKabuk = 'classic' | 'sk'

export interface ClockState {
  readonly offsetMs: number
  readonly dunya: SKDunya
  readonly kabuk: SKKabuk
  setOffset: (serverMs: number, localMs: number) => void
  go: (dunya: SKDunya) => void
}

export function createClockStore(kabuk: SKKabuk = 'classic'): StoreApi<ClockState> {
  return createStore<ClockState>()((set) => ({
    offsetMs: 0,
    dunya: 'markets',
    kabuk,
    setOffset: (serverMs, localMs) => set({ offsetMs: serverMs - localMs }),
    go: (dunya) => set({ dunya }),
  }))
}
