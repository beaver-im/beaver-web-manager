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

import type { IUploadFileInfo } from "@/types/api/file"
import type { IUploadResult, IUploadStyle, UploadFileType } from "@/types/utils/upload"
import { getUploadTokenApi, uploadFileApi } from "@/api/file"
import { getAudioInfo, getFileType, getImageAttribute, getVideoInfo } from "@/utils/tools"

/**
 * @description: 根据文件类型获取上传元数据与样式信息
 */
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

/**
 * @description: 统一的文件上传方法
 * @param file 要上传的文件
 * @returns Promise<IUploadResult>
 */
export async function uploadFile(file: File): Promise<IUploadResult> {
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("请选择有效的非空文件")
  }

  const detectedType = getFileType(file.type)
  const fileType: UploadFileType = detectedType === "other" ? "file" : detectedType
  const { fileInfo, style } = await getFileInfoAndStyle(file, fileType)
  const tokenResponse = await getUploadTokenApi()
  if (!tokenResponse || tokenResponse.code !== 0 || !tokenResponse.result?.uploadToken) {
    const message = tokenResponse?.msg || "获取上传凭证失败"
    throw new Error(message)
  }
  const response = await uploadFileApi({ file, fileInfo }, tokenResponse.result.uploadToken)

  if (!response || typeof response.code !== "number") {
    throw new Error("文件上传失败：服务端响应格式错误")
  }

  if (response.code !== 0) {
    const message = typeof response.msg === "string" && response.msg ? response.msg : "文件上传失败"
    throw new Error(message)
  }

  const result = response.result
  if (
    !result
    || typeof result.fileKey !== "string"
    || !result.fileKey
    || typeof result.fileUrl !== "string"
    || !result.fileUrl
    || typeof result.originalName !== "string"
    || !result.originalName
  ) {
    throw new Error("文件上传失败：服务端返回的文件信息不完整")
  }

  return {
    fileKey: result.fileKey,
    fileUrl: result.fileUrl,
    style,
    type: fileType,
    originalName: result.originalName,
    size: file.size
  }
}
