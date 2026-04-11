## Why

Adjust-1 已覆盖中继 `HOST`/`PORT` 等运维能力；开发侧仍需要仓库级**单一入口**与一致文档。教师常用 `http://localhost` 打开大屏时，复制出的「手机遥控」链接在局域网手机上不可用。实施中还发现：手机使用 **`VITE_RELAY_WS` 指向 `localhost`**（与电脑同源打包）时，WebSocket 实际连到手机本机，无法入中继，界面却可能**长时间仅显示「正在加入房间」**而无错误提示。本轮在**不改动 JSON 协议与房间模型**的前提下，已落实根级并发启动、全接口监听、`VITE_PUBLIC_ORIGIN` 与文档；本变更文档**同步包含**上述已交付项与**待办**：增强手机端中继连接失败/超时时的可观测性与文档交叉引用。

## What Changes

**已交付（与实现一致，保留为变更记录）**

- 仓库根 `package.json` + `concurrently` 并行启动中继与 Web 前端；Vite `host: true`、中继监听 `0.0.0.0`。
- 大屏复制遥控链接在 `localhost`/`127.0.0.1` 场景下支持 `VITE_PUBLIC_ORIGIN`；`docs/部署与测试.md` 与主规范 **Purpose** 已更新。

**待办（建议后续 `/opsx:apply` 同一 change 内完成）**

- 手机遥控页：在 WebSocket **未成功收到 `joined`** 即断开或出错时，**MUST** 展示可理解的错误提示（含检查 `VITE_RELAY_WS` 是否使用电脑局域网 IP、防火墙等），**MUST NOT** 仅无限显示「正在加入房间」而无反馈；可选超时后给出相同类别提示。
- 规范 delta：在 `mobile-remote-ui` 增加与中继连接反馈相关的可验证要求。

## Capabilities

### New Capabilities

- （无）不新增独立能力模块目录名。

### Modified Capabilities

- `remote-session`: 已有 delta（本地开发可发现、手机入会链接可达性）；**协议行为不变**。
- `training-big-screen`: 已有 delta（遥控链接展示与复制）；**不新增条文**（本轮扩展在 `mobile-remote-ui`）。
- `mobile-remote-ui`: **新增** delta——手机端中继连接失败或长时间未加入时的用户可见反馈。

## Impact

- 已交付：`package.json`、`docs/部署与测试.md`、`web` 与 `server` 配置、`DisplayPage`/`publicOrigin`、主规范 Purpose。
- 待办：`web/src/relay/client.ts`、`RelayBridge.tsx`、`RemotePage` 或 store 错误状态；可选 `docs` 一句；`openspec/specs/mobile-remote-ui/spec.md`（合并时由 delta 归档）。
