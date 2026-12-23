/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-manager
 * https://github.com/beaver-im/beaver-web-manager
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

/**
 * 导航中枢唯一配置：领域、路由、菜单、面包屑与命令面板索引均由此派生。
 */

export type AppDomainId =
  | "workspace"
  | "userOrg"
  | "contentCompliance"
  | "safety"
  | "ai"
  | "open"
  | "platformOps"
  | "system"

export interface AppDomain {
  id: AppDomainId
  title: string
  icon: string
}

export interface AppRoute {
  /** 稳定英文 name；用于 vue-router 的 name 与配置间引用 */
  id: string
  /** 保持既有 URL，不改动业务链接 */
  path: string
  component: () => Promise<unknown>
  title: string
  domain: AppDomainId
  icon?: string
  /** 命令面板搜索词：中文同义词 + 英文 + 拼音首字母 */
  keywords?: string[]
  /** 详情页不进菜单 */
  hidden?: boolean
  /** 详情页高亮指向的菜单项 path */
  activeMenu?: string
  /** 预留权限位，空表示登录可见 */
  permissions?: string[]
  /** 覆盖默认面包屑 */
  breadcrumb?: string[]
}

/** 最近访问记录在 localStorage 中的键名，布局与命令面板共用。 */
export const recentVisitsKey = "beaver-manager-recent"

/** 8 个业务域，数组顺序即菜单顺序。 */
export const appDomains: AppDomain[] = [
  { id: "workspace", title: "工作台", icon: "House" },
  { id: "userOrg", title: "用户与组织", icon: "User" },
  { id: "contentCompliance", title: "内容与合规", icon: "ChatLineRound" },
  { id: "safety", title: "安全风控", icon: "Lock" },
  { id: "ai", title: "AI 能力", icon: "Cpu" },
  { id: "open", title: "开放平台", icon: "Platform" },
  { id: "platformOps", title: "平台运维", icon: "Setting" },
  { id: "system", title: "系统设置", icon: "Grid" }
]

/** 全部业务页面，扁平数组；顺序同时决定命令面板结果顺序。 */
export const appRoutes: AppRoute[] = [
  {
    id: "workspace.overview",
    path: "/workspace/operations",
    component: () => import("@/pages/workspace/operations/index.vue"),
    title: "运营概览",
    domain: "workspace",
    keywords: ["工作台", "运营", "overview", "gz"]
  },
  {
    id: "workspace.search",
    path: "/workspace/search",
    component: () => import("@/pages/workspace/search/index.vue"),
    title: "运营检索",
    domain: "workspace",
    keywords: ["检索", "搜索", "用户", "群组", "消息", "jiansuo", "search"]
  },

  {
    id: "user.list",
    path: "/user/list",
    component: () => import("@/pages/user/list/index.vue"),
    title: "用户管理",
    domain: "userOrg",
    keywords: ["用户", "yonghu", "user", "封禁"]
  },
  {
    id: "user.detail",
    path: "/user/profile/:userId",
    component: () => import("@/pages/user/profile/index.vue"),
    title: "用户详情",
    domain: "userOrg",
    keywords: ["用户详情", "yhxq", "profile"],
    hidden: true,
    activeMenu: "/user/list"
  },

  {
    id: "message.messages",
    path: "/compliance/messages",
    component: () => import("@/pages/compliance/messages/index.vue"),
    title: "消息审计",
    domain: "contentCompliance",
    keywords: ["消息", "审计", "xiaoxi", "message"]
  },
  {
    id: "message.sessions",
    path: "/compliance/sessions",
    component: () => import("@/pages/compliance/sessions/index.vue"),
    title: "会话审计",
    domain: "contentCompliance",
    keywords: ["会话", "审计", "huihua", "session"]
  },
  {
    id: "feedback.list",
    path: "/service/feedback",
    component: () => import("@/pages/service/feedback/index.vue"),
    title: "反馈受理",
    domain: "contentCompliance",
    keywords: ["反馈", "客服", "fankui", "feedback"]
  },

  {
    id: "safety.appeals",
    path: "/safety/appeals",
    component: () => import("@/pages/safety/appeals/index.vue"),
    title: "申诉处置",
    domain: "safety",
    keywords: ["申诉", "风控", "shensu", "appeal"]
  },
  {
    id: "safety.reports",
    path: "/safety/reports",
    component: () => import("@/pages/safety/reports/index.vue"),
    title: "内容举报",
    domain: "safety",
    keywords: ["举报", "内容", "jubao", "report"]
  },
  {
    id: "safety.cases",
    path: "/safety/cases",
    component: () => import("@/pages/safety/cases/index.vue"),
    title: "处置工单",
    domain: "safety",
    keywords: ["工单", "处置", "封禁", "gongdan", "case"]
  },
  {
    id: "safety.sensitiveWords",
    path: "/safety/sensitive-words",
    component: () => import("@/pages/safety/sensitiveWords/index.vue"),
    title: "敏感词库",
    domain: "safety",
    keywords: ["敏感词", "词库", "minganci", "sensitive"]
  },
  {
    id: "safety.operationLogs",
    path: "/safety/operation-logs",
    component: () => import("@/pages/safety/operationLogs/index.vue"),
    title: "操作审计",
    domain: "safety",
    keywords: ["审计", "操作日志", "shenji", "audit", "log"]
  },

  {
    id: "agent.apps",
    path: "/agent/apps",
    component: () => import("@/pages/agent/apps/index.vue"),
    title: "智能体应用",
    domain: "ai",
    icon: "Cpu",
    keywords: ["智能体", "应用", "agent", "zn"]
  },
  {
    id: "agent.apps.detail",
    path: "/agent/apps/detail",
    component: () => import("@/pages/agent/apps/detail/index.vue"),
    title: "智能体详情",
    domain: "ai",
    keywords: ["智能体详情", "detail", "znt"],
    hidden: true,
    activeMenu: "/agent/apps"
  },
  // 保留业务代码中 router.push({ name }) 使用的原始 name，避免改动页面内部。
  {
    id: "AgentKnowledgeSourceCreate",
    path: "/agent/apps/:scene/knowledge/create",
    component: () => import("@/pages/agent/apps/knowledgeSource/create.vue"),
    title: "新建知识源",
    domain: "ai",
    keywords: ["知识源", "创建", "zhishiyuan", "create"],
    hidden: true,
    activeMenu: "/agent/apps"
  },
  {
    id: "AgentKnowledgeSourceDetail",
    path: "/agent/apps/:scene/knowledge/:knowledgeSourceId",
    component: () => import("@/pages/agent/apps/knowledgeSource/index.vue"),
    title: "知识源详情",
    domain: "ai",
    keywords: ["知识源", "详情", "zhishiyuan", "detail"],
    hidden: true,
    activeMenu: "/agent/apps"
  },
  {
    id: "agent.models",
    path: "/agent/models",
    component: () => import("@/pages/agent/models/index.vue"),
    title: "模型",
    domain: "ai",
    keywords: ["模型", "model", "mx", "llm"]
  },
  {
    id: "agent.tools",
    path: "/agent/tools",
    component: () => import("@/pages/agent/tools/index.vue"),
    title: "技能",
    domain: "ai",
    keywords: ["技能", "工具", "skill", "jn"]
  },
  {
    id: "agent.mcp",
    path: "/agent/mcp",
    component: () => import("@/pages/agent/mcp/index.vue"),
    title: "MCP 服务",
    domain: "ai",
    keywords: ["mcp", "服务", "fuwu", "工具"]
  },
  {
    id: "agent.digitals",
    path: "/agent/digitals",
    component: () => import("@/pages/agent/digitals/index.vue"),
    title: "官方数字伙伴",
    domain: "ai",
    keywords: ["数字伙伴", "官方", "shuzi", "digital"]
  },
  {
    id: "agent.experts",
    path: "/agent/experts",
    component: () => import("@/pages/agent/experts/index.vue"),
    title: "专家中心",
    domain: "ai",
    keywords: ["专家", "zhuanjia", "expert", "zj"]
  },
  {
    id: "agent.knowledge",
    path: "/agent/knowledge",
    component: () => import("@/pages/agent/knowledge/index.vue"),
    title: "知识库",
    domain: "ai",
    keywords: ["知识库", "集合", "文档", "zhishiku", "knowledge"]
  },

  {
    id: "open.oauth",
    path: "/open/oauth",
    component: () => import("@/pages/open/oauth/index.vue"),
    title: "OAuth 应用",
    domain: "open",
    keywords: ["oauth", "应用", "授权", "open"]
  },
  {
    id: "open.bots",
    path: "/open/bots",
    component: () => import("@/pages/open/bots/index.vue"),
    title: "推送机器人",
    domain: "open",
    keywords: ["机器人", "推送", "bot", "jqrr"]
  },
  {
    id: "open.workbench",
    path: "/open/workbench",
    component: () => import("@/pages/open/workbench/index.vue"),
    title: "工作台应用",
    domain: "open",
    keywords: ["工作台", "应用", "workbench", "gz"]
  },
  {
    id: "open.digitals",
    path: "/open/digitals",
    component: () => import("@/pages/open/digitals/index.vue"),
    title: "用户数字伙伴",
    domain: "open",
    keywords: ["数字伙伴", "用户", "digital", "shuzi"]
  },

  {
    id: "release.apps",
    path: "/release/apps",
    component: () => import("@/pages/release/apps/index.vue"),
    title: "版本发布",
    domain: "platformOps",
    keywords: ["版本", "发布", "banben", "release"]
  },
  {
    id: "release.versions",
    path: "/release/versions",
    component: () => import("@/pages/release/versions/index.vue"),
    title: "版本列表",
    domain: "platformOps",
    keywords: ["版本", "列表", "versions", "bb"]
  },
  {
    id: "assets.files",
    path: "/assets/files",
    component: () => import("@/pages/assets/files/index.vue"),
    title: "文件存储",
    domain: "platformOps",
    keywords: ["文件", "存储", "file", "wenjian"]
  },
  {
    id: "assets.emoji",
    path: "/assets/emoji/list",
    component: () => import("@/pages/assets/emojis/index.vue"),
    title: "表情",
    domain: "platformOps",
    keywords: ["表情", "emoji", "biaoqing", "列表"]
  },
  {
    id: "assets.emojiPackages",
    path: "/assets/emoji/packages",
    component: () => import("@/pages/assets/emojiPackages/index.vue"),
    title: "表情包",
    domain: "platformOps",
    keywords: ["表情包", "合集", "emoji", "bqb"]
  },
  {
    id: "system.online",
    path: "/system/online",
    component: () => import("@/pages/system/online/index.vue"),
    title: "连接监控",
    domain: "platformOps",
    keywords: ["连接", "监控", "online", "lianjie"]
  },
  {
    id: "system.logs",
    path: "/system/logs",
    component: () => import("@/pages/system/logs/index.vue"),
    title: "日志检索",
    domain: "platformOps",
    keywords: ["日志", "检索", "traceId", "rizhi", "log"]
  },

  {
    id: "system.roles",
    path: "/system/roles",
    component: () => import("@/pages/system/roles/index.vue"),
    title: "角色权限",
    domain: "system",
    keywords: ["角色", "权限", "role", "juese"]
  },
  {
    id: "system.admins",
    path: "/system/admins",
    component: () => import("@/pages/system/admins/index.vue"),
    title: "管理员",
    domain: "system",
    keywords: ["管理员", "admin", "guanliyuan", "账号"]
  }
]

/** 取域标题，供面包屑、菜单分组和搜索索引复用。 */
export function getDomainTitle(domain: AppDomainId): string {
  return appDomains.find((item) => item.id === domain)?.title ?? ""
}
