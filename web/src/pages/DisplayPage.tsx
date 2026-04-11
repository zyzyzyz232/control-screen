import { useEffect, useRef, useState } from 'react'
import { RelayBridgeDisplay } from '../components/RelayBridge'
import { isRelayConfigured } from '../relay/client'
import { useSessionStore, formatClock } from '../store/sessionStore'
import { INSTRUCTIONS } from '../types/session'
import { copyTextToClipboard } from '../utils/copyToClipboard'
import { getPublicOrigin } from '../utils/publicOrigin'
import './DisplayPage.css'

export function DisplayPage() {
  const plan = useSessionStore((s) => s.plan)
  const currentItemId = useSessionStore((s) => s.currentItemId)
  const sessionElapsedSec = useSessionStore((s) => s.sessionElapsedSec)
  const blockRemainingSec = useSessionStore((s) => s.blockRemainingSec)
  const paused = useSessionStore((s) => s.paused)
  const videoPlaying = useSessionStore((s) => s.videoPlaying)
  const overlaySkeleton = useSessionStore((s) => s.overlaySkeleton)
  const overlayError = useSessionStore((s) => s.overlayError)
  const networkOk = useSessionStore((s) => s.networkOk)
  const systemOk = useSessionStore((s) => s.systemOk)
  const toggleVideo = useSessionStore((s) => s.toggleVideo)
  const roomId = useSessionStore((s) => s.roomId)
  const token = useSessionStore((s) => s.token)
  const relayError = useSessionStore((s) => s.relayError)
  const relayConnected = useSessionStore((s) => s.relayConnected)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [copied, setCopied] = useState(false)

  const remoteUrl =
    typeof window !== 'undefined' && roomId && token
      ? `${getPublicOrigin()}/remote?room=${encodeURIComponent(roomId)}&token=${encodeURIComponent(token)}`
      : ''

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (videoPlaying) void v.play().catch(() => {})
    else v.pause()
  }, [videoPlaying])

  const current = plan.find((p) => p.id === currentItemId)
  const instruction = INSTRUCTIONS[currentItemId] ?? ''

  return (
    <>
      {isRelayConfigured() ? <RelayBridgeDisplay /> : null}
      <div className="display">
        {isRelayConfigured() && relayError ? (
          <div className="display__relay-error" role="alert">
            中继：{relayError}
          </div>
        ) : null}
        {isRelayConfigured() && !relayConnected && !relayError ? (
          <div className="display__relay-wait">正在连接中继…</div>
        ) : null}
        {isRelayConfigured() && relayConnected && remoteUrl ? (
          <div className="display__relay-banner">
            <span className="display__relay-hint">手机遥控请打开（须同网络可访问本机前端地址）：</span>
            <code className="display__relay-url">{remoteUrl}</code>
            <button
              type="button"
              className="display__relay-copy"
              onClick={() => {
                void copyTextToClipboard(remoteUrl).then((ok) => {
                  if (ok) {
                    setCopied(true)
                    window.setTimeout(() => setCopied(false), 2000)
                  } else {
                    window.prompt('无法自动复制，请手动全选并复制：', remoteUrl)
                  }
                })
              }}
            >
              {copied ? '已复制' : '复制链接'}
            </button>
          </div>
        ) : null}
      <header className="display__top">
        <div className="display__top-left">
          当前项目：<strong>{current?.title ?? '—'}</strong>
        </div>
        <div className="display__top-center">
          <span className="display__label">剩余时间</span>
          <span className="display__countdown">{formatClock(blockRemainingSec)}</span>
          {paused && <span className="display__paused">已暂停</span>}
        </div>
        <div className="display__top-right">
          <span className={networkOk ? 'display__ok' : 'display__bad'}>
            网络状态：{networkOk ? '正常' : '异常'}
          </span>
          <span className={systemOk ? 'display__ok' : 'display__bad'}>
            {systemOk ? '系统运行正常' : '系统异常'}
          </span>
        </div>
      </header>

      <div className="display__body">
        <aside className="display__sidebar">
          <div className="display__card">
            <h2 className="display__h2">当堂教学计划</h2>
            <ol className="display__plan">
              {plan.map((item) => (
                <li
                  key={item.id}
                  className={
                    item.id === currentItemId
                      ? 'display__plan-item display__plan-item--active'
                      : 'display__plan-item'
                  }
                >
                  <span className="display__plan-title">{item.title}</span>
                  <span className="display__plan-dur">{item.durationMin} 分钟</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="display__card display__card--timers">
            <div className="display__stat">
              <span className="display__stat-label">持续时间</span>
              <span className="display__stat-value">{formatClock(sessionElapsedSec)}</span>
            </div>
            <div className="display__stat">
              <span className="display__stat-label">剩余时间</span>
              <span className="display__stat-value">{formatClock(blockRemainingSec)}</span>
            </div>
          </div>
        </aside>

        <main className="display__main">
          <div className="display__instruction-row">
            <p className="display__instruction">{instruction}</p>
          </div>
          <div className="display__video-wrap">
            <div className="display__video">
              <video
                ref={videoRef}
                className="display__video-el"
                src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
                loop
                playsInline
                muted
              />
              <div className="display__video-overlays" aria-hidden>
                {overlaySkeleton && (
                  <div className="display__overlay display__overlay--skel">骨骼线占位</div>
                )}
                {overlayError && (
                  <div className="display__overlay display__overlay--err">错误高亮占位</div>
                )}
              </div>
            </div>
            <footer className="display__video-footer">
              <button
                type="button"
                className="display__local-badge"
                onClick={() => toggleVideo()}
              >
                本地视频 {videoPlaying ? '▶ 播放中' : '⏸ 已暂停'}
              </button>
            </footer>
          </div>
        </main>
      </div>
    </div>
    </>
  )
}
