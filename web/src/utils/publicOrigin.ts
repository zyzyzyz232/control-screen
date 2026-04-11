/**
 * Base URL for links that must be opened on other devices (e.g. phone remote).
 * When the teacher opens the display via localhost, `window.location.origin` is not
 * reachable from the LAN; set `VITE_PUBLIC_ORIGIN` to `http://<LAN-IP>:<port>`.
 */
export function getPublicOrigin(): string {
  if (typeof window === 'undefined') return ''
  const host = window.location.hostname
  const raw = import.meta.env.VITE_PUBLIC_ORIGIN?.trim()
  if (raw && (host === 'localhost' || host === '127.0.0.1')) {
    try {
      return new URL(raw).origin
    } catch {
      return window.location.origin
    }
  }
  return window.location.origin
}
