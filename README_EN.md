# 🦫 Beaver Manager - Beaver IM Admin System

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-3.0.4-blue.svg)](VERSION)
[![Vue](https://img.shields.io/badge/Vue-3.x-brightgreen.svg)](https://vuejs.org/)
[![Element Plus](https://img.shields.io/badge/Element%20Plus-2.x-blue.svg)](https://element-plus.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![QQ Groups](https://img.shields.io/badge/QQ_Groups-1013328597%2B-blue.svg)](https://qm.qq.com/q/82rbf7QBzO)

> **Admin web UI for Beaver IM** - Built with Vue 3 + Element Plus + TypeScript, connecting to `beaver-server-backend` (`backend_admin`) and core APIs for user management, message auditing, release publishing, and log queries.
>
> **Optional Add-On Console**: Works alongside the optional `beaver-server-backend` service; core [beaver-server](https://github.com/beaver-im/beaver-server) and clients operate as a self-contained IM closed loop without it.

**Current Version: [3.0.4](VERSION)** (see [`VERSION`](VERSION) at repository root)

[English](README_EN.md) | [中文](README.md)

---

## ✨ Core Features

- 📊 **Operations Dashboard** - Overview metrics, todo inbox, 7-day trends
- 👥 **User Management** - User search, status control, 360° user profile
- 🔍 **Message Audit** - Message search and session compliance review
- 🛡️ **Appeals** - User appeal review and handling
- 💬 **Customer Feedback** - User feedback intake
- 🧩 **Open Platform** - Developers, open apps, bot/Webhook integrations
- 🔄 **Release Management** - App management, architecture config, package publishing
- 📈 **Analytics** - Event statistics and raw log queries
- 📦 **Assets** - File storage, emoji packages and emoji assets
- ⚙️ **System Management** - Roles, admins, connection monitor

## 🛠️ Technology Stack

- **Vue 3** + **Vite** + **TypeScript** - Frontend rendering and tooling
- **Element Plus** - UI component library
- **Pinia** + **Vue Router** - State management and routing (Hash mode)
- **Axios** - Admin API client for beaver-server

## 📱 Feature Showcase

### 🔄 Release Management
<div align="center">
  <img src="./static/manager/app-management.png" width="300" alt="App Management"/>
  <img src="./static/manager/architecture-management.png" width="300" alt="Architecture Management"/>
  <img src="./static/manager/version-list.png" width="300" alt="Version List"/>
</div>

### 😀 Emoji Assets
<div align="center">
  <img src="./static/manager/emoji-collections.png" width="300" alt="Emoji Packages"/>
  <img src="./static/manager/emoji-management.png" width="300" alt="Emoji Management"/>
  <img src="./static/manager/emoji-list.png" width="300" alt="Emoji List"/>
</div>

## 🔗 Related Projects

All repositories live under the GitHub `beaver-im` organization. **Core clients and `beaver-server` form a complete IM closed loop**; `beaver-server-package/` and `beaver-desktop-package/` are **independent, optional value-added services / capability packs**.

| Group | Project | Repository | Description |
|-------|---------|------------|-------------|
| **Core Loop** | beaver-server | [GitHub](https://github.com/beaver-im/beaver-server) | Core backend microservices (self-contained closed loop) |
| | beaver-flutter | [GitHub](https://github.com/beaver-im/beaver-flutter) | Mobile (Flutter, recommended) |
| | beaver-desktop | [GitHub](https://github.com/beaver-im/beaver-desktop) | Desktop core (Electron) |
| **Portals / SDK / Docs** | beaver-web-manager | [GitHub](https://github.com/beaver-im/beaver-web-manager) | Admin management system (this repo) |
| | beaver-web-open | [GitHub](https://github.com/beaver-im/beaver-web-open) | Open platform web portal |
| | beaver-web-oauth | [GitHub](https://github.com/beaver-im/beaver-web-oauth) | OAuth authorization portal |
| | beaver-sdk | [GitHub](https://github.com/beaver-im/beaver-sdk) | JS SDK & OpenClaw adapter |
| | beaver-docs | [GitHub](https://github.com/beaver-im/beaver-docs) | Official documentation site |
| **Paired Server Add-on** | beaver-server-backend | [GitHub](https://github.com/beaver-im/beaver-server-backend) | Admin APIs (`backend_admin`, optional) |
| **Other Server Add-ons** | beaver-server-package | [ai](https://github.com/beaver-im/beaver-server-ai) · [call](https://github.com/beaver-im/beaver-server-call) · [observability](https://github.com/beaver-im/beaver-server-observability) · [online](https://github.com/beaver-im/beaver-server-online) · [open](https://github.com/beaver-im/beaver-server-open) · [social](https://github.com/beaver-im/beaver-server-social) | Optional standalone services (core IM works without them) |
## 📚 Documentation & Help

- 📖 **Detailed Documentation**: [Beaver IM Docs](https://wsrh8888.github.io/beaver-docs/manager/)
- 🎥 **Video Tutorial**: [Bilibili Tutorial](https://www.bilibili.com/video/BV1HrrKYeEB4/)
- 💬 **QQ Groups**:
  - [1013328597](https://qm.qq.com/q/82rbf7QBzO) - Group 1
  - [1044762885](https://qm.qq.com/q/82rbf7QBzO) - Group 2
  - [1003121259](https://qm.qq.com/q/82rbf7QBzO) - Group 3

## ⭐ Support Project

If this project helps you, please give us a ⭐ Star!

## ☕ Buy Me a Coffee

If this project helps you, welcome to buy me a coffee ☕

<div align="center">
  <img src="./static/sponsor/wechat.jpg" width="200" alt="WeChat Sponsor Code"/>
  <img src="./static/sponsor/zhifubao.jpg" width="200" alt="Alipay Sponsor Code"/>
</div>

## 📄 License & Legal Disclaimer

This project is licensed under the [MIT License](LICENSE) — see [LICENSE](LICENSE).

**Summary:**

- Closed-source self-use and re-open-sourcing derivatives are free if you keep the root `LICENSE` and show About attribution when deployed (Based on Beaver IM + repo link)
- Closed-source delivery to third parties, removing About, or running a paid IM SaaS requires a commercial license (written contract)
- **Do not delete or alter `LICENSE`**, whether paid or free

Full disclaimer & attribution: [LEGAL.md](LEGAL.md)  
Commercial product lines & pricing: [Copyright & Commercial Licensing](https://wsrh8888.github.io/beaver-docs/community/license.html)  
Contact: [751135385@qq.com](mailto:751135385@qq.com)

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=beaver-im/beaver-web-manager&type=Date)](https://star-history.com/#beaver-im/beaver-web-manager&Date)
