import { useSearchParams } from 'react-router-dom'
import { RelayBridgeMobile } from '../components/RelayBridge'
import { isRelayConfigured } from '../relay/client'
import { useSessionStore, formatClock } from '../store/sessionStore'
import { INSTRUCTIONS } from '../types/session'
import './RemotePage.css'

export function RemotePage() {
  const [params] = useSearchParams()
  const roomId = params.get('room')
  const token = params.get('token')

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
  const relayConnected = useSessionStore((s) => s.relayConnected)
  const relayError = useSessionStore((s) => s.relayError)

  const pause = useSessionStore((s) => s.pause)
  const resume = useSessionStore((s) => s.resume)
  const setCurrentItem = useSessionStore((s) => s.setCurrentItem)
  const setItemDuration = useSessionStore((s) => s.setItemDuration)
  const toggleVideo = useSessionStore((s) => s.toggleVideo)
  const toggleSkeleton = useSessionStore((s) => s.toggleSkeleton)
  const toggleErrorOverlay = useSessionStore((s) => s.toggleErrorOverlay)
  const resetBlockTimerFromPlan = useSessionStore((s) => s.resetBlockTimerFromPlan)

  const current = plan.find((p) => p.id === currentItemId)
  const hint = INSTRUCTIONS[currentItemId] ?? ''

  const relay = isRelayConfigured()
  const needJoin = relay && (!roomId || !token)
  const controlsDisabled = relay && !relayConnected

  return (
    <div className="remote">
      {relay && roomId && token ? (
        <RelayBridgeMobile roomId={roomId} token={token} />
      ) : null}

      <header className="remote__header">
        <h1 className="remote__title">课堂遥控</h1>
        <p className="remote__subtitle">
          {relay
            ? '使用大屏页「复制链接」在本机或其它设备打开；需先启动中继并保证能访问前端与中继地址。'
            : '未配置中继时为单机演示；同浏览器多标签可通过通道同步。'}
        </p>
      </header>

      {relay && needJoin ? (
        <div className="remote__alert" role="status">
          请在大屏端复制「手机遥控」链接后再打开本页，或手动在地址后加上参数：
          <code className="remote__code">
            ?room=房间号&amp;token=令牌
          </code>
        </div>
      ) : null}

      {relay && relayError ? (
        <div className="remote__alert remote__alert--error" role="alert">
          {relayError}
        </div>
      ) : null}

      {relay && !needJoin && !relayError && !relayConnected ? (
        <div className="remote__alert remote__alert--wait">正在加入房间…</div>
      ) : null}

      <fieldset className="remote__fieldset" disabled={controlsDisabled}>
        <section className="remote__hero card">
          <p className="remote__current-label">当前项目</p>
          <p className="remote__current-title">{current?.title ?? '—'}</p>
          <div className="remote__countdown-block">
            <span className="remote__countdown-label">剩余时间</span>
            <span className="remote__countdown">{formatClock(blockRemainingSec)}</span>
          </div>
          <div className="remote__primary-actions">
            {paused ? (
              <button type="button" className="remote__btn remote__btn--primary" onClick={resume}>
                继续
              </button>
            ) : (
              <button type="button" className="remote__btn remote__btn--warn" onClick={pause}>
                暂停
              </button>
            )}
          </div>
          <p className="remote__hint">{hint}</p>
        </section>

        <section className="card">
          <h2 className="remote__h2">当堂教学计划</h2>
          <ul className="remote__plan">
            {plan.map((item) => (
              <li key={item.id} className="remote__plan-row">
                <button
                  type="button"
                  className={
                    item.id === currentItemId
                      ? 'remote__plan-name remote__plan-name--on'
                      : 'remote__plan-name'
                  }
                  onClick={() => setCurrentItem(item.id)}
                >
                  {item.title}
                </button>
                <label className="remote__dur">
                  <span className="remote__dur-label">时长</span>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={item.durationMin}
                    onChange={(e) =>
                      setItemDuration(item.id, Number(e.target.value) || 1)
                    }
                  />
                  <span>分</span>
                </label>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="remote__btn remote__btn--ghost"
            onClick={resetBlockTimerFromPlan}
          >
            按当前项时长重置本段剩余
          </button>
        </section>

        <section className="card">
          <h2 className="remote__h2">本堂计时</h2>
          <div className="remote__row">
            <span>已进行</span>
            <strong>{formatClock(sessionElapsedSec)}</strong>
          </div>
          <div className="remote__row">
            <span>本段剩余</span>
            <strong>{formatClock(blockRemainingSec)}</strong>
          </div>
        </section>

        <section className="card">
          <h2 className="remote__h2">视频与叠加层</h2>
          <div className="remote__row-actions">
            <button type="button" className="remote__btn" onClick={toggleVideo}>
              视频 {videoPlaying ? '暂停' : '播放'}
            </button>
            <button type="button" className="remote__btn" onClick={toggleSkeleton}>
              骨骼线 {overlaySkeleton ? '开' : '关'}
            </button>
            <button type="button" className="remote__btn" onClick={toggleErrorOverlay}>
              错误高亮 {overlayError ? '开' : '关'}
            </button>
          </div>
        </section>

        <footer className="remote__footer card">
          <span className={networkOk ? 'remote__ok' : 'remote__bad'}>
            网络 {networkOk ? '正常' : '异常'}
          </span>
          <span className={systemOk ? 'remote__ok' : 'remote__bad'}>
            系统 {systemOk ? '正常' : '异常'}
          </span>
        </footer>
      </fieldset>
    </div>
  )
}
