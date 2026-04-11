## ADDED Requirements

### Requirement: 手机遥控链接展示与复制

当部署配置为启用中继会话且大屏端展示手机遥控相关提示时，大屏界面 MUST 展示可供手机打开的遥控 URL（含房间与令牌参数），并 MUST 提供一键复制该 URL 的能力；链接的可达性（例如在 localhost 访问下的局域网 base）遵循 `remote-session` 规范中的相关约定。

#### Scenario: 教师复制链接

- **WHEN** 大屏端处于中继会话模式且已生成入会链接
- **THEN** 教师 MUST 能够通过界面复制完整 URL，用于在其它设备上打开遥控页面。

## MODIFIED Requirements

（无）

## REMOVED Requirements

（无）
