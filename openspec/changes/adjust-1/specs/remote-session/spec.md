## ADDED Requirements

### Requirement: 中继监听地址可配置

部署中继服务时，系统 MUST 支持通过环境变量配置 WebSocket 服务绑定的**监听主机或地址**（例如绑定到所有接口以便局域网内设备访问）；未配置时 MUST 具有文档说明的默认行为。

#### Scenario: 配置为接受局域网连接

- **WHEN** 运维将监听地址配置为可接受来自局域网网卡上的连接（例如绑定到所有接口的常规做法）
- **THEN** 同一局域网内的客户端 MUST 能够通过该主机在局域网中的 IP 与端口建立 WebSocket 连接（在无额外防火墙阻拦的前提下）。

## MODIFIED Requirements

（无）

## REMOVED Requirements

（无）
