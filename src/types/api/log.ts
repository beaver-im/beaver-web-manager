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
 *
 * 契约来源：beaver-server-backend/app/admin/admin_api/api/log.api
 * 数据源是 observability 仓的 beaver-logs 单索引：source=server 为服务端，
 * main/render/flutter 为各端客户端。只有检索，没有统计聚合。
 */

/** 已知来源；source 由上报方自报，服务端不枚举白名单，这里仅作筛选提示 */
export enum LogSource {
  SERVER = "server",
  MAIN = "main",
  RENDER = "render",
  FLUTTER = "flutter"
}

export interface IQueryLogsReq {
  /** 来源过滤（server/main/render/flutter…），空=全部 */
  source?: string
  level?: string
  /** 开始时间戳(毫秒) */
  startTime: number
  /** 结束时间戳(毫秒) */
  endTime: number
  keyword?: string
  page?: number
  pageSize?: number
}

export interface IQueryLogsItem {
  level: string
  message: string
  /** 上报方自报来源 */
  source: string
  /** 服务名（服务端）/ 业务模块（客户端） */
  module: string
  /** 服务端子模块 */
  scene: string
  /** 服务端打印位置（file:line） */
  caller: string
  traceId: string
  userId: string
  deviceId: string
  platform: string
  projectName: string
  version: string
  /** 时间戳(毫秒) */
  timestamp: number
  /** 采集时间(RFC3339) */
  createdAt: string
}

export interface IQueryLogsRes {
  total: number
  logs: IQueryLogsItem[]
}
