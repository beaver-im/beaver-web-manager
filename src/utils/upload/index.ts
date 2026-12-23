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
import type { IUploadResult, IUploadStyle, UploadFileType } from "@/types/utils/upload"
import { lib, MD5 } from "crypto-js"
import { getUploadTokenApi, uploadFileApi } from "@/api/file"
import { getAudioInfo, getFileType, getImageAttribute, getVideoInfo } from "@/utils/tools"

const TOKEN_SKEW_MS = 60_000

let cachedToken = ""
let cachedExpireAt = 0
let inflight: Promise<string> | null = null

async function ensureUploadToken(): Promise<string> {
  const now = Date.now()
  if (cachedToken && now < cachedExpireAt - TOKEN_SKEW_MS) {
    return cachedToken
  }
  if (inflight) return inflight

  inflight = (async () => {
    const tokenResponse = await getUploadTokenApi()
    if (!tokenResponse || tokenResponse.code !== 0 || !tokenResponse.result?.uploadToken) {
      throw new Error(tokenResponse?.msg || "获取上传凭证失败")
    }
    const expiresIn = typeof tokenResponse.result.expiresIn === "number" && tokenResponse.result.expiresIn > 0
      ? tokenResponse.result.expiresIn
      : 600
    cachedToken = tokenResponse.result.uploadToken
    cachedExpireAt = Date.now() + expiresIn * 1000
    return cachedToken
  })()

  try {
    return await inflight
  } finally {
    inflight = null
  }
}

/** 按文件内容算 MD5：核心 SaveFile 以 md5 做幂等查重，同一文件不会重复落库 */
async function computeFileMd5(file: File): Promise<string> {
  const buffer = await file.arrayBuffer()
  return MD5(lib.WordArray.create(buffer)).toString()
}

async function getFileInfoAndStyle(file: File, type: UploadFileType): Promise<{
  fileInfo: IUploadFileInfo
  style: IUploadStyle
}> {
  switch (type) {
    case "image": {
      const imageInfo = await getImageAttribute(file)
      return {
        fileInfo: { type: "image", imageFile: imageInfo },
        style: imageInfo
      }
    }
    case "video": {
      const videoInfo = await getVideoInfo(file)
      return {
        fileInfo: { type: "video", videoFile: videoInfo },
        style: videoInfo
      }
    }
    case "audio": {
      const audioInfo = await getAudioInfo(file)
      return {
        fileInfo: { type: "audio", audioFile: audioInfo },
        style: audioInfo
      }
    }
    case "file":
    default:
      return {
        fileInfo: { type: "other" },
        style: {}
      }
  }
}

export async function uploadFile(file: File): Promise<IUploadResult> {
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("请选择有效的非空文件")
  }

  const detectedType = getFileType(file.type)
  const fileType: UploadFileType = detectedType === "other" ? "file" : detectedType
  const { fileInfo, style } = await getFileInfoAndStyle(file, fileType)
  const [uploadToken, md5] = await Promise.all([ensureUploadToken(), computeFileMd5(file)])
  const response = await uploadFileApi({ file, fileInfo }, uploadToken)

  if (!response || typeof response.code !== "number") {
    throw new Error("文件上传失败：服务端响应格式错误")
  }

  if (response.code !== 0) {
    const message = typeof response.msg === "string" && response.msg ? response.msg : "文件上传失败"
    throw new Error(message)
  }

  const result = response.result
  if (!result || typeof result.fileUrl !== "string" || !result.fileUrl) {
    throw new Error("文件上传失败：服务端未返回文件地址")
  }

  return {
    fileUrl: result.fileUrl,
    style,
    type: fileType,
    originalName: file.name,
    size: file.size,
    fileInfo,
    md5
  }
}
