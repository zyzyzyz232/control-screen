## ADDED Requirements

### Requirement: 教学场景视觉层级

大屏界面 MUST 使「当前计划项」与「主剩余倒计时」在视觉上相较于辅助说明文字具有更显著的层级；课次说明等次要文案 MUST 使用与背景对比足够的颜色，使教室典型观看距离下可辨。

#### Scenario: 主次信息可辨

- **WHEN** 教师与学生在教室中观看投影中的大屏界面
- **THEN** 主剩余倒计时与当前计划项标识 MUST 在字号或对比上优先于辅助说明类文案

### Requirement: 教学场景动效约束

大屏界面 MUST NOT 使用持续循环、强闪烁或大面积高饱和动画作为装饰；若存在状态切换过渡，单次过渡时长 MUST 保持在短时长范围内（由实现约定具体毫秒上限，且须在代码或文档中可查）。

#### Scenario: 无干扰动效

- **WHEN** 课堂进行中大屏界面展示计时与内容切换
- **THEN** 界面 MUST NOT 依赖抢眼循环动画传递核心教学信息

## MODIFIED Requirements

（无）

## REMOVED Requirements

（无）
