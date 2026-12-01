/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-manager
 * https://github.com/beaver-im/beaver-web-manager
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * beaver-manager-header-v1
 */

import type {
  IDashboardOverview,
  IDashboardTrends,
  IGetDashboardInboxRes
} from "@/types/api/overview"
import config from "@/config/env"
import { ajax } from "@/utils/request"

export function getDashboardOverviewApi() {
  return ajax<IDashboardOverview>({
    method: "GET",
    url: `${config.baseAPI}/beaver-admin/api/backend/overview/v1/dashboard`
  })
}

export function getDashboardInboxApi(limit?: number) {
  return ajax<IGetDashboardInboxRes>({
    method: "GET",
    url: `${config.baseAPI}/beaver-admin/api/backend/overview/v1/inbox`,
    params: { limit }
  })
}

export function getDashboardTrendsApi(days?: number) {
  return ajax<IDashboardTrends>({
    method: "GET",
    url: `${config.baseAPI}/beaver-admin/api/backend/overview/v1/trends`,
    params: { days }
  })
}
