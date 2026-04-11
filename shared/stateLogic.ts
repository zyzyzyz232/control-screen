import type { SessionState } from './session'

const defaultPlan = (): SessionState['plan'] => [
  { id: '1', title: '热身', durationMin: 10 },
  { id: '2', title: '高远球练习', durationMin: 20 },
  { id: '3', title: '步法训练', durationMin: 15 },
]

export function createInitialState(): SessionState {
  return {
    plan: defaultPlan(),
    currentItemId: '2',
    sessionElapsedSec: 15 * 60 + 36,
    blockRemainingSec: 4 * 60 + 24,
    paused: false,
    videoPlaying: false,
    overlaySkeleton: true,
    overlayError: false,
    networkOk: true,
    systemOk: true,
  }
}

export function tickState(s: SessionState): SessionState {
  if (s.paused) return s
  return {
    ...s,
    sessionElapsedSec: s.sessionElapsedSec + 1,
    blockRemainingSec: Math.max(0, s.blockRemainingSec - 1),
  }
}

export type SessionCommand =
  | { kind: 'pause' }
  | { kind: 'resume' }
  | { kind: 'setCurrentItem'; id: string }
  | { kind: 'setItemDuration'; id: string; durationMin: number }
  | { kind: 'toggleVideo' }
  | { kind: 'setVideoPlaying'; playing: boolean }
  | { kind: 'toggleSkeleton' }
  | { kind: 'toggleErrorOverlay' }
  | { kind: 'resetBlockTimer' }

export function applyCommand(s: SessionState, cmd: SessionCommand): SessionState {
  switch (cmd.kind) {
    case 'pause':
      return { ...s, paused: true }
    case 'resume':
      return { ...s, paused: false }
    case 'setCurrentItem': {
      if (!s.plan.some((p) => p.id === cmd.id)) return s
      const item = s.plan.find((p) => p.id === cmd.id)!
      return {
        ...s,
        currentItemId: cmd.id,
        blockRemainingSec: item.durationMin * 60,
        videoPlaying: false,
      }
    }
    case 'setItemDuration': {
      const d = Math.max(1, Math.round(cmd.durationMin))
      const plan = s.plan.map((p) =>
        p.id === cmd.id ? { ...p, durationMin: d } : p,
      )
      const cap = d * 60
      const blockRemainingSec =
        cmd.id === s.currentItemId
          ? Math.min(s.blockRemainingSec, cap)
          : s.blockRemainingSec
      return { ...s, plan, blockRemainingSec }
    }
    case 'toggleVideo':
      return { ...s, videoPlaying: !s.videoPlaying }
    case 'setVideoPlaying':
      return { ...s, videoPlaying: cmd.playing }
    case 'toggleSkeleton':
      return { ...s, overlaySkeleton: !s.overlaySkeleton }
    case 'toggleErrorOverlay':
      return { ...s, overlayError: !s.overlayError }
    case 'resetBlockTimer': {
      const item = s.plan.find((p) => p.id === s.currentItemId)
      if (!item) return s
      return { ...s, blockRemainingSec: item.durationMin * 60 }
    }
    default:
      return s
  }
}

/** 线协议中的命令名 → 结构化命令 */
export function parseWireCommand(
  name: string,
  payload?: Record<string, unknown>,
): SessionCommand | null {
  switch (name) {
    case 'pause':
      return { kind: 'pause' }
    case 'resume':
      return { kind: 'resume' }
    case 'setCurrentItem':
      if (typeof payload?.id !== 'string') return null
      return { kind: 'setCurrentItem', id: payload.id }
    case 'setItemDuration':
      if (typeof payload?.id !== 'string' || typeof payload?.durationMin !== 'number')
        return null
      return {
        kind: 'setItemDuration',
        id: payload.id,
        durationMin: payload.durationMin,
      }
    case 'toggleVideo':
      return { kind: 'toggleVideo' }
    case 'setVideoPlaying':
      if (typeof payload?.playing !== 'boolean') return null
      return { kind: 'setVideoPlaying', playing: payload.playing }
    case 'toggleSkeleton':
      return { kind: 'toggleSkeleton' }
    case 'toggleErrorOverlay':
      return { kind: 'toggleErrorOverlay' }
    case 'resetBlockTimer':
      return { kind: 'resetBlockTimer' }
    default:
      return null
  }
}
