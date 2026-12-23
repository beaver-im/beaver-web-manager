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

import type { IUploadFileInfo } from "@/types/api/file"

export interface ImageSize {
  height: number // 高度
  width: number // 宽度
}

export type UploadFileType = "image" | "video" | "audio" | "file"

export interface IUploadStyle {
  width?: number
  height?: number
  duration?: number
}

export interface IUploadResult {
  fileUrl: string
  style: IUploadStyle
  type: UploadFileType
  originalName: string
  size: number
  /** 上传时一并提交给 asset 的元数据，落库时原样回传 */
  fileInfo: IUploadFileInfo
  /** 文件内容 MD5，核心 SaveFile 用它做幂等查重 */
  md5: string
}
