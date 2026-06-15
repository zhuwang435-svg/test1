# 肥料实验室机器人自动化调度系统

这是基于产品方案图实现的第一版可运行软件原型，覆盖自动化调度、设备物联、生产排程、流程引擎、异常预警、全息追踪和生产监控中心。

## 运行

```bash
/Users/zhu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node server.mjs
```

打开：

```text
http://localhost:4173
```

## 测试

```bash
/Users/zhu/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node tests/static.test.mjs
```

## 当前版本能力

- 总览：今日样品、自动化率、设备稼动、异常数量。
- 工站拓扑：使用产品图展示实验室机器人硬件模块。
- 流程引擎：进样识别、称量定容、消解预拌、自动过滤、质检归档。
- 高级排程：任务在排队、运行中、质检、已完成之间自动推进。
- 设备物联：机械臂、天平、过滤模块、消解模块、进样模块、检测仪器实时状态。
- 异常预警：支持单条确认和一键确认。
- 全息追踪：每个批次可追踪当前节点和状态。
