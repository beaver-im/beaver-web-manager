/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-manager
 * https://github.com/wsrh8888/beaver-manager
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://wsrh8888.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://wsrh8888.github.io/beaver-docs/community/license.html
 *
 * beaver-manager-header-v1
 */

import type {
  IBatchDeleteFileReq,
  IBatchDeleteFileRes,
  IDeleteFileRes,
  IGetFileDetailRes,
  IGetFileListReq,
  IGetFileListRes,
  IGetUploadTokenRes,
  IUploadFileReq,
  IUploadFileRes
} from "@/types/api/file"
import config from "@/config/env"
import { ajax } from "@/utils/request"

// 获取文件列表
export function getFileListApi(params: IGetFileListReq) {
  return ajax<IGetFileListRes>({
    method: "GET",
    url: `${config.baseAPI}/beaver-admin/api/backend/file/v1/list`,
    params
  })
}

// 获取文件详情
export function getFileDetailApi(id: number) {
  return ajax<IGetFileDetailRes>({
    method: "GET",
    url: `${config.baseAPI}/beaver-admin/api/backend/file/v1/detail`,
    params: { id }
  })
}

// 删除文件
export function deleteFileApi(id: number) {
  return ajax<IDeleteFileRes>({
    method: "POST",
    url: `${config.baseAPI}/beaver-admin/api/backend/file/v1/delete`,
    data: { id }
  })
}

// 批量删除文件
export function batchDeleteFileApi(data: IBatchDeleteFileReq) {
  return ajax<IBatchDeleteFileRes>({
    method: "POST",
    url: `${config.baseAPI}/beaver-admin/api/backend/file/v1/batch_delete`,
    data
  })
}

// 从 admin 获取 asset 文件上传 token
export function getUploadTokenApi() {
  return ajax<IGetUploadTokenRes>({
    method: "POST",
    url: `${config.baseAPI}/beaver-admin/api/backend/file/v1/upload_token`
  })
}

// 文件上传：携带 asset 上传 token 直连 asset_api
export function uploadFileApi(data: IUploadFileReq, uploadToken: string) {
  const formData = new FormData()
  formData.append("file", data.file)
  formData.append("fileInfo", JSON.stringify(data.fileInfo))

  return ajax<IUploadFileRes>({
    method: "POST",
    url: `${config.baseAPI}/beaver/api/asset/file/v1/upload`,
    data: formData,
    headers: {
      Authorization: `Bearer ${uploadToken}`
    }
  })
}
