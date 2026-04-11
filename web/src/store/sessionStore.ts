import { create } from 'zustand'
import { createInitialState, applyCommand, type SessionCommand } from '@shared/stateLogic'
import type { SessionState } from '@shared/session'
import { relayDispatch } from '../relay/client'

type RelaySlice = {
  relayConnected: boolean
  roomId: string | null
  token: string | null
  relayError: string | null
}

type SessionStore = SessionState &
  RelaySlice & {
    applyRemoteState: (state: SessionState) => void
    setRelayMeta: (info: Partial<RelaySlice>) => void
    pause: () => void
    resume: () => void
    tick: () => void
    setCurrentItem: (id: string) => void
    setItemDuration: (id: string, durationMin: number) => void
    toggleVideo: () => void
    setVideoPlaying: (playing: boolean) => void
    toggleSkeleton: () => void
    toggleErrorOverlay: () => void
    resetBlockTimerFromPlan: () => void
  }

const bc =
  typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel('training-session-v1')
    : null

let applyingRemote = false

function broadcastLocal(state: SessionState) {
  if (!bc || applyingRemote) return
  bc.postMessage({ type: 'sync', state })
}

if (bc) {
  bc.onmessage = (ev: MessageEvent<{ type?: string; state?: SessionState }>) => {
    if (ev.data?.type !== 'sync' || !ev.data.state) return
    applyingRemote = true
    useSessionStore.setState((p) => ({ ...p, ...ev.data.state }))
    applyingRemote = false
  }
}

function dispatch(
  get: () => SessionStore,
  cmd: SessionCommand,
  wire: { name: string; payload?: Record<string, unknown> },
) {
  if (get().relayConnected) {
    relayDispatch(wire.name, wire.payload)
    return
  }
  useSessionStore.setState((prev) => {
    const nextSession = applyCommand(sliceSession(prev), cmd)
    broadcastLocal(nextSession)
    return { ...prev, ...nextSession }
  })
}

function sliceSession(s: SessionStore): SessionState {
  return {
    plan: s.plan,
    currentItemId: s.currentItemId,
    sessionElapsedSec: s.sessionElapsedSec,
    blockRemainingSec: s.blockRemainingSec,
    paused: s.paused,
    videoPlaying: s.videoPlaying,
    overlaySkeleton: s.overlaySkeleton,
    overlayError: s.overlayError,
    networkOk: s.networkOk,
    systemOk: s.systemOk,
  }
}

export const useSessionStore = create<SessionStore>((set, get) => ({
  ...createInitialState(),
  relayConnected: false,
  roomId: null,
  token: null,
  relayError: null,

  applyRemoteState: (state: SessionState) => {
    applyingRemote = true
    set((prev) => ({ ...prev, ...state }))
    applyingRemote = false
  },

  setRelayMeta: (info) => set(info),

  pause: () => dispatch(get, { kind: 'pause' }, { name: 'pause' }),

  resume: () => dispatch(get, { kind: 'resume' }, { name: 'resume' }),

  tick: () => {
    if (get().relayConnected) return
    useSessionStore.setState((prev) => {
      if (prev.paused) return prev
      const nextSession: SessionState = {
        ...sliceSession(prev),
        sessionElapsedSec: prev.sessionElapsedSec + 1,
        blockRemainingSec: Math.max(0, prev.blockRemainingSec - 1),
      }
      broadcastLocal(nextSession)
      return { ...prev, ...nextSession }
    })
  },

  setCurrentItem: (id: string) =>
    dispatch(get, { kind: 'setCurrentItem', id }, { name: 'setCurrentItem', payload: { id } }),

  setItemDuration: (id: string, durationMin: number) =>
    dispatch(
      get,
      { kind: 'setItemDuration', id, durationMin },
      { name: 'setItemDuration', payload: { id, durationMin } },
    ),

  toggleVideo: () => dispatch(get, { kind: 'toggleVideo' }, { name: 'toggleVideo' }),

  setVideoPlaying: (playing: boolean) =>
    dispatch(
      get,
      { kind: 'setVideoPlaying', playing },
      { name: 'setVideoPlaying', payload: { playing } },
    ),

  toggleSkeleton: () =>
    dispatch(get, { kind: 'toggleSkeleton' }, { name: 'toggleSkeleton' }),

  toggleErrorOverlay: () =>
    dispatch(get, { kind: 'toggleErrorOverlay' }, { name: 'toggleErrorOverlay' }),

  resetBlockTimerFromPlan: () =>
    dispatch(get, { kind: 'resetBlockTimer' }, { name: 'resetBlockTimer' }),
}))

export function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}
