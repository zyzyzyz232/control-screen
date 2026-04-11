## Context

当前仓库为 `server/`（Node + `ws` 中继）与 `web/`（Vite 前端）分目录管理。Adjust-2 第一轮已落实根级 `dev`、`VITE_PUBLIC_ORIGIN`、全接口监听与文档。剩余问题来自运行时行为：**`relayConnected` 仅在收到服务端 `joined` 后为 true**；若手机端 WebSocket 因错误地址（如 `ws://localhost:3456`）从未真正连上中继，`onError` 可能未触发，界面长期停在「正在加入房间」。

## Goals / Non-Goals

**Goals:**

- （已完成）根级 `npm run dev`、监听地址、复制链接 origin、`VITE_PUBLIC_*` 文档、`Purpose`。
- （待办）在 `join` 完成前若连接失败、异常关闭或超时，**向用户展示明确错误**（含配置与网络排查提示），并进入 `relayError` 或等价可见状态，避免无限 loading。

**Non-Goals:**

- 不引入 monorepo 工具链（Nx/Turborepo）或改动子包发布方式。
- 不修改 WebSocket JSON 消息格式、房间模型或鉴权语义。
- 不在浏览器内用 WebRTC 自动探测本机 IP。

## Decisions

| 决策 | 选择 | 理由 |
|------|------|------|
| 并发工具 | `concurrently` 根 `devDependencies` | 跨平台、日志前缀清晰 |
| 根脚本 | `npm run dev` 调 `server`/`web` 的 `npm run dev` | 复用子包 |
| 监听地址 | Vite `host: true`；中继 `host: '0.0.0.0'` | 局域网可达 |
| 遥控链接 origin | `VITE_PUBLIC_ORIGIN` 在 localhost 打开大屏时替换 origin | 已实施 |
| **连接失败 UX** | `onerror`/`onclose` 在尚未 `joined` 时 `setRelayMeta({ relayError: 中文短文案, relayConnected: false })`；可选 `setTimeout` 若 N 秒内未 `joined` 则提示 | 与现有 store 一致；不新增协议字段 |
| 错误文案要点 | 指向 `VITE_RELAY_WS` 须为**电脑局域网 IP**、防火墙放行端口 | 与常见问题一致 |

## Risks / Trade-offs

| 风险 | 缓解 |
|------|------|
| 误报正常慢网为重试 | 超时阈值可设 15–20s 或与服务器 join 超时对齐 |

## Migration Plan

- 待办合入后无需数据迁移；仅前端行为与文档。

## Open Questions

- 根级是否仅装 `concurrently`、子项目各自 `npm install`——维持现状即可。
