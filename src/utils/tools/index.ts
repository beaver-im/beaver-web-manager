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

import type { ImageSize } from '@/types/utils/upload'

/**
 * @description: 获取图片的宽度和高度
 * @param {File} file
 * @return {Promise<ImageSize>}
 */
export const getImageAttribute = (file: File): Promise<ImageSize> => {
  return new Promise((resolve) => {
    let reader = new FileReader()
    reader.onload = function (e: ProgressEvent<FileReader>) {
      let result = e.target?.result
      let img: HTMLImageElement = document.createElement('img')
      img.src = result as string
      img.onload = function () {
        resolve({
          width: img.width,
          height: img.height
        })
      }
    }
    reader.onerror = function () {
      resolve({ width: 0, height: 0 })
    }
    reader.readAsDataURL(file)
  })
}

/**
 * @description: 获取音频文件的详细信息
 * @param {File} file
 * @return {Promise<{ duration: number }>}
 */
export const getAudioInfo = (file: File): Promise<{ duration: number }> => {
  return new Promise((resolve) => {
    const audio = new Audio()
    const url = URL.createObjectURL(file)

    audio.addEventListener('loadedmetadata', () => {
      resolve({
        duration: Math.round(audio.duration),
      })
      URL.revokeObjectURL(url)
    })

    audio.addEventListener('error', () => {
      resolve({ duration: 0 })
      URL.revokeObjectURL(url)
    })

    audio.src = url
  })
}

/**
 * @description: 获取视频文件的详细信息
 * @param {File} file
 * @return {Promise<{ width: number; height: number; duration: number }>}
 */
export const getVideoInfo = (file: File): Promise<{ width: number; height: number; duration: number }> => {
  return new Promise((resolve) => {
    const video = document.createElement('video')
    const url = URL.createObjectURL(file)

    video.addEventListener('loadedmetadata', () => {
      resolve({
        width: video.videoWidth,
        height: video.videoHeight,
        duration: Math.round(video.duration),
      })
      URL.revokeObjectURL(url)
    })

    video.addEventListener('error', () => {
      resolve({ width: 0, height: 0, duration: 0 })
      URL.revokeObjectURL(url)
    })

    video.src = url
  })
}

/**
 * @description: 获取文件类型（更详细的版本）
 * @param {string} mimeType
 * @return {'audio' | 'image' | 'video' | 'other'}
 */
export const getFileType = (mimeType: string): 'audio' | 'image' | 'video' | 'other' => {
  if (mimeType.includes('audio')) {
    return 'audio'
  } else if (mimeType.includes('image')) {
    return 'image'
  } else if (mimeType.includes('video')) {
    return 'video'
  } else {
    return 'other'
  }
}
