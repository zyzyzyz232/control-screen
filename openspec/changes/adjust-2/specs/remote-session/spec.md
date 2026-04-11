## ADDED Requirements

### Requirement: 本地开发启动方式可发现

仓库 MUST 在面向贡献者或部署人员的说明文档中，描述如何在开发环境中启动中继服务与 Web 前端；若仓库提供根级或统一的 npm 脚本用于同时启动二者，文档 MUST 列出该脚本的名称与推荐使用方式，且 MUST 与实际脚本行为一致。

#### Scenario: 按文档找到并发启动方式

- **WHEN** 开发者阅读仓库中关于本地开发或部署测试的说明
- **THEN** 其 MUST 能够识别用于同时运行中继与 Web 前端的推荐命令或步骤（在仓库提供该能力时），或 MUST 能够识别分目录分别启动的明确步骤。

### Requirement: 手机入会链接在 localhost 场景下局域网可达

当大屏端通过主机名为 `localhost` 或 `127.0.0.1` 的 HTTP 源访问且产品配置要求向教师提供可复制的手机入会链接时，系统 MUST 使该链接使用部署或文档中规定的、可达局域网设备的 base URL（例如通过环境变量 `VITE_PUBLIC_ORIGIN` 配置），而非仅依赖不可从其他设备解析的 `localhost` 主机名；当大屏端已通过局域网 IP 或可达主机名访问时，MAY 使用当前页面 origin 作为该链接的 base。

#### Scenario: 复制链接供手机打开

- **WHEN** 教师在大屏端使用「复制手机遥控链接」且当前页面 host 为 `localhost` 或 `127.0.0.1`，且已按文档配置可达 base
- **THEN** 复制出的 URL MUST 使用所配置的可达 base，使同局域网手机能够打开该前端路径并完成入会流程（在 relay 等依赖同样可达的前提下）。

## MODIFIED Requirements

（无）

## REMOVED Requirements

（无）
