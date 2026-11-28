# 🦫 Beaver Manager - 海狸IM后台管理系统

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-3.0.4-blue.svg)](VERSION)
[![Vue](https://img.shields.io/badge/Vue-3.x-brightgreen.svg)](https://vuejs.org/)
[![Element Plus](https://img.shields.io/badge/Element%20Plus-2.x-blue.svg)](https://element-plus.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![QQ群](https://img.shields.io/badge/QQ群-1013328597%2B-blue.svg)](https://qm.qq.com/q/82rbf7QBzO)

> **海狸 IM 的后台管理 Web 端** - 基于 Vue 3 + Element Plus + TypeScript 开发，对接 `beaver-server-backend`（`backend_admin`）及核心服务，供运营与管理员进行用户管理、消息审计、版本发布与日志运维。
>
> **独立可选配套系统**：本系统搭配可选增值服务 [beaver-server-backend](https://github.com/beaver-im/beaver-server-backend) 使用；核心仓 [beaver-server](https://github.com/beaver-im/beaver-server) 与客户端自身即可形成完整 IM 闭环。

**当前版本：[3.0.4](VERSION)**（以仓库根目录 [`VERSION`](VERSION) 文件为准）

[English](README_EN.md) | [中文](README.md)

---

## ✨ 核心特性

- 📊 **运营工作台** - 数据概览、待办收件箱、近 7 日趋势与快捷入口
- 👥 **用户管理** - 用户检索与状态管理、用户 360 视图（资料 / 会话 / 群聊审计）
- 🔍 **消息审计** - 消息检索、会话审计，支持合规排查与消息处置
- 💬 **客服反馈** - 用户意见与问题受理
- 🧩 **产品与开放** - 开发者审核、开放应用、机器人 / Webhook 集成
- 🔄 **版本发布** - 应用管理、架构配置、安装包与发布策略
- 📋 **客户端日志** - 按 Logstore 查询客户端上报日志，支持时间范围与检索
- 📦 **资源管理** - 文件存储、表情包与表情素材
- ⚙️ **系统管理** - 角色权限、管理员、WebSocket 连接监控

## 🛠️ 技术栈

- **Vue 3** + **Vite** + **TypeScript** - 前端渲染与工程化
- **Element Plus** - UI 组件库
- **Pinia** + **Vue Router** - 状态管理与路由（Hash 模式）
- **Axios** - 对接 beaver-server 管理端 API

## 📱 功能展示

### 📊 运营工作台
<div align="center">
  <img src="./static/manager/工作台.png" width="720" alt="运营工作台"/>
</div>

### 👥 用户管理
<div align="center">
  <img src="./static/manager/用户管理-用户列表.png" width="360" alt="用户列表"/>
  <img src="./static/manager/用户管理-用户360.png" width="360" alt="用户360"/>
</div>

### 🔄 版本发布
<div align="center">
  <img src="./static/manager/版本发布-版本管理.png" width="360" alt="版本发布"/>
  <img src="./static/manager/版本管理.png" width="360" alt="版本管理"/>
</div>

### 📋 客户端日志
<div align="center">
  <img src="./static/manager/日志模块.png" width="720" alt="客户端日志"/>
</div>

### 📦 资源管理
<div align="center">
  <img src="./static/manager/文件存储-文件列表.png" width="360" alt="文件存储"/>
  <img src="./static/manager/表情包-表情包合理.png" width="360" alt="表情包合集"/>
</div>

### 🧩 产品与开放
<div align="center">
  <img src="./static/manager/产品与开放- 开发者.png" width="720" alt="开发者审核"/>
</div>

### ⚙️ 系统管理
<div align="center">
  <img src="./static/manager/连接监控.png" width="720" alt="连接监控"/>
</div>

## 🔗 相关项目

以下仓库均位于 GitHub `beaver-im` 组织。**核心客户端与核心后端自身即完整闭环**；`beaver-server-package/` 与 `beaver-desktop-package/` 均为**独立可选的增值服务/能力包**。

| 类别 | 项目 | 仓库地址 | 说明 |
|------|------|----------|------|
| **核心闭环** | beaver-server | [GitHub](https://github.com/beaver-im/beaver-server) | 后端微服务核心仓（自身即完整闭环） |
| | beaver-flutter | [GitHub](https://github.com/beaver-im/beaver-flutter) | 移动端（Flutter，推荐） |
| | beaver-desktop | [GitHub](https://github.com/beaver-im/beaver-desktop) | 桌面端核心（Electron） |
| **门户 / SDK / 文档** | beaver-web-manager | [GitHub](https://github.com/beaver-im/beaver-web-manager) | 后台管理系统（本仓库） |
| | beaver-web-open | [GitHub](https://github.com/beaver-im/beaver-web-open) | 开放平台门户 |
| | beaver-web-oauth | [GitHub](https://github.com/beaver-im/beaver-web-oauth) | OAuth 授权登录 |
| | beaver-sdk | [GitHub](https://github.com/beaver-im/beaver-sdk) | JS SDK & OpenClaw 插件 |
| | beaver-docs | [GitHub](https://github.com/beaver-im/beaver-docs) | 官方文档站点 |
| **配套后端增值** | beaver-server-backend | [GitHub](https://github.com/beaver-im/beaver-server-backend) | 后台管理接口 `backend_admin`（可选） |
| **其余服务端增值包** | beaver-server-package | [ai](https://github.com/beaver-im/beaver-server-ai) · [call](https://github.com/beaver-im/beaver-server-call) · [observability](https://github.com/beaver-im/beaver-server-observability) · [online](https://github.com/beaver-im/beaver-server-online) · [open](https://github.com/beaver-im/beaver-server-open) · [social](https://github.com/beaver-im/beaver-server-social) | 独立可选增值服务（不部署不影响核心 IM） |
## 📚 文档与帮助

- 📖 **详细文档**: [Beaver IM 文档](https://wsrh8888.github.io/beaver-docs/manager/)
- 🎥 **视频教程**: [B站教程](https://www.bilibili.com/video/BV1HrrKYeEB4/)
- 💬 **QQ群**:
  - [1013328597](https://qm.qq.com/q/82rbf7QBzO) - 群一
  - [1044762885](https://qm.qq.com/q/82rbf7QBzO) - 群二
  - [1003121259](https://qm.qq.com/q/82rbf7QBzO) - 群三

## ⭐ 支持项目

如果这个项目对你有帮助，请给我们一个 ⭐ Star！

## ☕ 请作者喝杯茶

如果这个项目对你有帮助，欢迎请作者喝杯茶 ☕

<div align="center">
  <img src="./static/sponsor/wechat.jpg" width="200" alt="微信赞助码"/>
  <img src="./static/sponsor/zhifubao.jpg" width="200" alt="支付宝赞助码"/>
</div>

## 📄 开源协议与免责声明

本项目基于 [MIT](LICENSE) 协议开源，详见 [LICENSE](LICENSE)。

**使用要点（摘要）：**

- 闭源自用商用、二次开源均可免费，但须保留根目录 `LICENSE`，上线前端须有「关于」署名（基于海狸 IM + 仓库地址）
- 闭源交付第三方、去掉署名、对外 SaaS 收费等，请采购商业授权（书面合同）
- 无论是否付费，**不得删除或篡改 `LICENSE`**

完整免责与署名要求：[LEGAL.md](LEGAL.md)  
商业授权产品线与报价：[版权与商业授权](https://wsrh8888.github.io/beaver-docs/community/license.html)  
联系：[751135385@qq.com](mailto:751135385@qq.com)

## ⭐ Star历史

[![Star History Chart](https://api.star-history.com/svg?repos=beaver-im/beaver-web-manager&type=Date)](https://star-history.com/#beaver-im/beaver-web-manager&Date)
