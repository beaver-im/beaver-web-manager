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

import type {
  IBatchDeleteFileReq,
  IBatchDeleteFileRes,
  IDeleteFileRes,
  IGetFileDetailRes,
  IGetFileListReq,
  IGetFileListRes,
  IGetUploadTokenRes,
  ISaveFileReq,
  ISaveFileRes,
  IUploadFileReq,
  IUploadFileRes
} from "@/types/api/file"
import config from "@/config/env"
import { ajax } from "@/utils/request"

// 获取文件列表
export function getFileListApi(params: IGetFileListReq) {
  return ajax<IGetFileListRes>({
    method: "GET",
    url: `${config.baseAPI}/beaver-backend/api/admin/file/v1/list`,
    params
  })
}

// 获取文件详情
export function getFileDetailApi(id: number) {
  return ajax<IGetFileDetailRes>({
    method: "GET",
    url: `${config.baseAPI}/beaver-backend/api/admin/file/v1/detail`,
    params: { id }
  })
}

// 删除文件
export function deleteFileApi(id: number) {
  return ajax<IDeleteFileRes>({
    method: "POST",
    url: `${config.baseAPI}/beaver-backend/api/admin/file/v1/delete`,
    data: { id }
  })
}

// 批量删除文件
export function batchDeleteFileApi(data: IBatchDeleteFileReq) {
  return ajax<IBatchDeleteFileRes>({
    method: "POST",
    url: `${config.baseAPI}/beaver-backend/api/admin/file/v1/batch_delete`,
    data
  })
}

/** 经 admin BFF 代领 asset 短时上传能力票 */
export function getUploadTokenApi() {
  return ajax<IGetUploadTokenRes>({
    method: "POST",
    url: `${config.baseAPI}/beaver-backend/api/admin/file/v1/upload_token`
  })
}

/** 经网关直传 asset file_public（Bearer = uploadToken） */
export function uploadFileApi(data: IUploadFileReq, uploadToken: string) {
  const formData = new FormData()
  formData.append("file", data.file)
  formData.append("fileInfo", JSON.stringify(data.fileInfo))

  return ajax<IUploadFileRes>({
    method: "POST",
    url: `${config.baseAPI}/beaver/api/asset/file_public/v1/upload`,
    data: formData,
    headers: {
      Authorization: `Bearer ${uploadToken}`
    }
  })
}

/** 上传完成后落库，否则文件库列表看不到这条文件 */
export function saveFileApi(data: ISaveFileReq) {
  return ajax<ISaveFileRes>({
    method: "POST",
    url: `${config.baseAPI}/beaver-backend/api/admin/file/v1/save`,
    data
  })
}
