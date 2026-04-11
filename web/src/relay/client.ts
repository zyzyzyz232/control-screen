import type { SessionState } from '@shared/session'
import type { ServerToClient } from '@shared/protocol'

export type RelayHandlers = {
  onState: (state: SessionState) => void
  onJoined?: (info: { roomId: string; token: string; role: string }) => void
  onError?: (code: string, message: string) => void
  onConnectionChange?: (connected: boolean) => void
}

let socket: WebSocket | null = null

/** 用户主动 `disconnectRelay()` 时置位，避免 `onclose` 误报「无法连接」 */
let relaySilentClose = false

/** 每次 `disconnectRelay()` 递增，用于忽略已被替换的旧 WebSocket 的 `onclose`/`onerror` */
let relayEpoch = 0

export function isRelayConfigured(): boolean {
  return Boolean(import.meta.env.VITE_RELAY_WS)
}

export function getRelayUrl(): string | undefined {
  return import.meta.env.VITE_RELAY_WS
}

export function disconnectRelay(): void {
  relayEpoch++
  relaySilentClose = true
  socket?.close()
  socket = null
}

function parseMessage(raw: string): ServerToClient {
  return JSON.parse(raw) as ServerToClient
}

function handleMessage(raw: string, h: RelayHandlers) {
  const msg = parseMessage(raw)
  if (msg.type === 'joined') {
    h.onJoined?.({
      roomId: msg.roomId,
      token: msg.token,
      role: msg.role,
    })
    h.onState(msg.state)
    return
  }
  if (msg.type === 'state') {
    h.onState(msg.state)
    return
  }
  if (msg.type === 'error') {
    h.onError?.(msg.code, msg.message)
  }
}

export function connectRelayDisplay(h: RelayHandlers): void {
  const url = getRelayUrl()
  if (!url) return
  disconnectRelay()
  socket = new WebSocket(url)
  socket.onopen = () => {
    h.onConnectionChange?.(true)
    socket?.send(JSON.stringify({ type: 'join', role: 'display' }))
  }
  socket.onmessage = (ev) => handleMessage(String(ev.data), h)
  socket.onclose = () => h.onConnectionChange?.(false)
  socket.onerror = () => h.onConnectionChange?.(false)
}

const MOBILE_JOIN_MS = 20_000

const MSG_RELAY_UNREACHABLE =
  '无法连接中继：请将 VITE_RELAY_WS 设为电脑的局域网地址（手机访问时勿用 localhost），并确认中继已启动且防火墙放行端口。'

const MSG_RELAY_TIMEOUT =
  '长时间未加入房间：请确认中继已启动、大屏已在线，且 VITE_RELAY_WS 为电脑的局域网地址（勿用 localhost）、防火墙放行端口。'

export function connectRelayMobile(
  roomId: string,
  token: string,
  h: RelayHandlers,
): void {
  const url = getRelayUrl()
  if (!url) return
  disconnectRelay()
  relaySilentClose = false

  const myEpoch = relayEpoch

  let joined = false
  let reported = false
  let joinTimer: ReturnType<typeof setTimeout> | undefined

  const clearJoinTimer = () => {
    if (joinTimer !== undefined) {
      clearTimeout(joinTimer)
      joinTimer = undefined
    }
  }

  const failPreJoin = (code: string, message: string) => {
    if (joined || reported) return
    reported = true
    clearJoinTimer()
    h.onError?.(code, message)
  }

  const wrap: RelayHandlers = {
    onState: h.onState,
    onJoined: (info) => {
      joined = true
      clearJoinTimer()
      h.onJoined?.(info)
    },
    onError: (code, message) => {
      reported = true
      clearJoinTimer()
      h.onError?.(code, message)
    },
    onConnectionChange: h.onConnectionChange,
  }

  socket = new WebSocket(url)
  socket.onopen = () => {
    h.onConnectionChange?.(true)
    socket?.send(
      JSON.stringify({
        type: 'join',
        role: 'mobile',
        roomId,
        token,
      }),
    )
    joinTimer = setTimeout(() => {
      failPreJoin('join_timeout', MSG_RELAY_TIMEOUT)
      socket?.close()
    }, MOBILE_JOIN_MS)
  }
  socket.onmessage = (ev) => handleMessage(String(ev.data), wrap)
  socket.onclose = () => {
    if (myEpoch !== relayEpoch) return
    if (relaySilentClose) {
      relaySilentClose = false
      h.onConnectionChange?.(false)
      return
    }
    failPreJoin('ws_closed', MSG_RELAY_UNREACHABLE)
    h.onConnectionChange?.(false)
  }
  socket.onerror = () => {
    if (myEpoch !== relayEpoch) return
    failPreJoin('ws_error', MSG_RELAY_UNREACHABLE)
    h.onConnectionChange?.(false)
  }
}

export function relayDispatch(
  name: string,
  payload?: Record<string, unknown>,
): void {
  if (!socket || socket.readyState !== WebSocket.OPEN) return
  socket.send(JSON.stringify({ type: 'command', name, payload }))
}
