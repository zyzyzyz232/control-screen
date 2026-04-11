## ADDED Requirements

### Requirement: 中继连接失败或长时间未加入时的反馈

当部署启用中继且手机遥控页已携带有效 `room` 与 `token` 参数并尝试加入房间时，若 WebSocket 在收到服务端 `joined` 消息之前连接失败、异常关闭，或超过产品约定时间仍未完成加入，手机界面 MUST 呈现明确错误或可恢复提示（例如提示检查中继地址、防火墙与 `VITE_RELAY_WS` 是否使用电脑在局域网内的可达地址），**MUST NOT** 在无进一步说明的情况下仅长期显示「正在加入」类等待状态。

#### Scenario: 连接无法建立

- **WHEN** 手机浏览器因网络或配置原因无法与中继建立可用连接或连接在加入完成前断开
- **THEN** 用户 MUST 能看到错误或可操作的说明，而非无限等待同一加载文案。

## MODIFIED Requirements

（无）

## REMOVED Requirements

（无）
