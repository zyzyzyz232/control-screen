import { useEffect } from 'react'
import { isRelayConfigured } from '../relay/client'
import { useSessionStore } from '../store/sessionStore'

/**
 * 配置了中继时由服务端推进计时；否则本地计时（Web Locks 避免同浏览器多标签重复走表）。
 */
export function SessionTick() {
  useEffect(() => {
    if (isRelayConfigured()) return

    if (typeof navigator === 'undefined' || !navigator.locks) {
      const id = window.setInterval(() => {
        useSessionStore.getState().tick()
      }, 1000)
      return () => window.clearInterval(id)
    }

    let alive = true
    navigator.locks.request('training-session-tick', async () => {
      while (alive) {
        await new Promise((r) => setTimeout(r, 1000))
        useSessionStore.getState().tick()
      }
    })

    return () => {
      alive = false
    }
  }, [])

  return null
}
