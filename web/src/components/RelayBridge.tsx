import { useEffect } from 'react'
import {
  connectRelayDisplay,
  connectRelayMobile,
  disconnectRelay,
  isRelayConfigured,
} from '../relay/client'
import { useSessionStore } from '../store/sessionStore'

/** 大屏：创建房间并接入中继 */
export function RelayBridgeDisplay() {
  const applyRemoteState = useSessionStore((s) => s.applyRemoteState)
  const setRelayMeta = useSessionStore((s) => s.setRelayMeta)

  useEffect(() => {
    if (!isRelayConfigured()) return
    connectRelayDisplay({
      onState: (state) => applyRemoteState(state),
      onJoined: ({ roomId, token }) => {
        setRelayMeta({
          roomId,
          token,
          relayConnected: true,
          relayError: null,
        })
      },
      onError: (_code, message) => {
        setRelayMeta({
          relayError: message,
          relayConnected: false,
        })
      },
      onConnectionChange: (connected) => {
        if (!connected) {
          setRelayMeta({ relayConnected: false })
        }
      },
    })
    return () => {
      disconnectRelay()
      setRelayMeta({
        relayConnected: false,
        roomId: null,
        token: null,
      })
    }
  }, [applyRemoteState, setRelayMeta])

  return null
}

type RelayBridgeMobileProps = {
  roomId: string | null
  token: string | null
}

/** 手机：凭房间号与令牌加入 */
export function RelayBridgeMobile({ roomId, token }: RelayBridgeMobileProps) {
  const applyRemoteState = useSessionStore((s) => s.applyRemoteState)
  const setRelayMeta = useSessionStore((s) => s.setRelayMeta)

  useEffect(() => {
    if (!isRelayConfigured() || !roomId || !token) return
    connectRelayMobile(roomId, token, {
      onState: (state) => applyRemoteState(state),
      onJoined: ({ roomId: rid, token: tok }) => {
        setRelayMeta({
          roomId: rid,
          token: tok,
          relayConnected: true,
          relayError: null,
        })
      },
      onError: (_code, message) => {
        setRelayMeta({
          relayError: message,
          relayConnected: false,
        })
      },
      onConnectionChange: (connected) => {
        if (!connected) {
          setRelayMeta({ relayConnected: false })
        }
      },
    })
    return () => {
      disconnectRelay()
      setRelayMeta({
        relayConnected: false,
        roomId: null,
        token: null,
      })
    }
  }, [applyRemoteState, setRelayMeta, roomId, token])

  return null
}
