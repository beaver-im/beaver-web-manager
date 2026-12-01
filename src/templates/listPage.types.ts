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

/**
 * 通用列表页模板的 schema 类型。
 * 抽到独立文件是为了让业务页可以给 columns / searchFields 标注类型，
 * 而不是各自复制一份接口定义。
 */

export interface ISearchField {
  key: string
  label: string
  type?: "input" | "select"
  placeholder?: string
  width?: number
  options?: Array<{ label: string; value: string | number }>
}

export interface IListColumn {
  /** 字段名，同时是默认的单元格插槽名 */
  prop?: string
  /** 自定义单元格插槽名，不填则用 prop；操作列用它避开 prop 与字段名冲突 */
  slot?: string
  label?: string
  type?: "selection" | "default"
  width?: number | string
  minWidth?: number | string
  fixed?: "right"
  align?: "left" | "center" | "right"
  showOverflowTooltip?: boolean
}
