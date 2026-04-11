/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RELAY_WS?: string
  /** 用 localhost 打开大屏时，复制遥控链接使用的可达 origin，如 http://192.168.1.5:5173 */
  readonly VITE_PUBLIC_ORIGIN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
