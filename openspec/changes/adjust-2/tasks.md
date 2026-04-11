## 1. 根目录并发启动

- [x] 1.1 在仓库根新增 `package.json`，添加 `concurrently`（或设计文档确定的等价方案）为 `devDependencies`。
- [x] 1.2 添加根级脚本（例如 `dev`），使用 `concurrently` 并行执行 `server` 与 `web` 下已有的开发启动命令（工作目录与子包 `package.json` 中脚本名对齐）。
- [x] 1.3 本地验证：在仓库根执行安装与根级 `dev` 类命令，确认中继与前端均可访问。

## 2. 监听地址与开发体验

- [x] 2.1 确认 `web/vite.config.ts` 中 `server.host: true`（或等价），使前端开发服务器监听所有网络接口。
- [x] 2.2 确认 `server` 中继 `WebSocketServer` 绑定 `0.0.0.0`（或设计等价物），与局域网访问一致。
- [x] 2.3 在 `web` 中增加可选环境变量（如 `VITE_PUBLIC_ORIGIN`）及 `vite-env.d.ts` 类型声明；文档说明用途与示例。

## 3. 大屏遥控链接逻辑

- [x] 3.1 在 `DisplayPage`（或共享工具函数）中实现：当 `window.location.hostname` 为 `localhost` 或 `127.0.0.1` 且设置了 `VITE_PUBLIC_ORIGIN` 时，用手机遥控链接使用该 origin；否则使用 `window.location.origin`。
- [x] 3.2 本地验证：用 `localhost` 打开大屏并配置 `VITE_PUBLIC_ORIGIN` 为局域网 URL，复制链接后在同网段手机可打开；用局域网 IP 直接打开大屏时复制链接仍正确。

## 4. 文档与主规范 Purpose

- [x] 4.1 更新 `docs/部署与测试.md`：根级命令、并发启动、`VITE_PUBLIC_ORIGIN`、`VITE_RELAY_WS`（手机须用电脑局域网 IP 而非 localhost）、`HOST`/`PORT`、与分目录启动的对照。
- [x] 4.2 更新 `openspec/specs/remote-session/spec.md` 与 `openspec/specs/training-big-screen/spec.md` 的 **Purpose** 段落，替换 TBD 为与归档说明一致的简短描述。

## 5. 规范校验

- [x] 5.1 合并或校验前运行 `openspec validate adjust-2`。

## 6. 手机端中继连接错误提示

- [x] 6.1 在 `connectRelayMobile` / `RelayBridgeMobile` 路径上：若 WebSocket `error` 或 `close` 发生在收到 `joined` 之前，设置 `relayError`（或等价），使 `RemotePage` 展示错误文案而非长期「正在加入房间」。
- [x] 6.2 可选：加入超时（如 15–20s），超时仍未 `joined` 则设置同类提示，指向 `VITE_RELAY_WS` 与防火墙。
- [x] 6.3 在 `docs/部署与测试.md` troubleshooting 或环境变量小节加一句（若尚未覆盖）。
- [x] 6.4 合并前运行 `openspec validate adjust-2`；将 `openspec/specs/mobile-remote-ui/spec.md` 中的 **Purpose** 去 TBD（若仍为占位）并与本 delta 对齐。
