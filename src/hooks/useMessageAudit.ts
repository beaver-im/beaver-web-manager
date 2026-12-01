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
 * 消息审计共享逻辑。
 *
 * 消息检索页、会话审计页、用户 360 的聊天审计面板此前各写了一份
 * 消息类型映射、删除/恢复/清空会话/按类型删除的处置代码。这里统一
 * 封装成 hook：确认文案与 API 调用只保留一份，各页面只负责刷新自己的视图。
 *
 * 确认组件由独立的危险操作任务统一，此处仍使用 ElMessageBox.confirm，
 * 保持与改造前完全一致的交互行为。
 */
import { ElMessage, ElMessageBox } from "element-plus"
import {
  batchDeleteChatMessagesApi,
  batchRestoreChatMessagesApi,
  clearConversationApi,
  deleteChatMessageApi,
  deleteMessagesByTypeApi,
  restoreChatMessageApi
} from "@/api/chat"
import { MessageType } from "@/types/api/chat"

/** 消息类型映射：三处审计视图共用同一份字典 */
export const MSG_TYPE_MAP: Record<number, string> = {
  [MessageType.TEXT]: "文本",
  [MessageType.IMAGE]: "图片",
  [MessageType.VIDEO]: "视频",
  [MessageType.FILE]: "文件",
  [MessageType.VOICE]: "语音",
  [MessageType.VOICE_CALL]: "语音通话",
  [MessageType.VIDEO_CALL]: "视频通话",
  [MessageType.RECALL]: "撤回",
  [MessageType.REPLY]: "回复",
  [MessageType.QUOTE]: "引用"
}

/** 下拉框用的消息类型选项（由同一份映射派生，避免字面量散落） */
export const MSG_TYPE_OPTIONS = [
  { label: "文本", value: MessageType.TEXT },
  { label: "图片", value: MessageType.IMAGE },
  { label: "视频", value: MessageType.VIDEO },
  { label: "文件", value: MessageType.FILE },
  { label: "语音", value: MessageType.VOICE }
]

/** 取消息类型文案，未知类型回落到「类型N」 */
export function getMsgTypeLabel(type: number): string {
  return MSG_TYPE_MAP[type] || `类型${type}`
}

/** 详情里的 msgContent 可能是 JSON 字符串，格式化失败时原样返回 */
export function formatMessageJson(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2)
  } catch {
    return raw
  }
}

/** 统一的二次确认封装，返回 false 表示用户取消 */
export async function confirmAction(
  message: string,
  title: string,
  type: "warning" | "error" = "warning"
): Promise<boolean> {
  try {
    await ElMessageBox.confirm(message, title, { type })
    return true
  } catch {
    return false
  }
}

export interface IUseMessageAuditOptions {
  /** 任一处置成功后触发，供页面刷新列表 / 时间线 / 计数 */
  onChanged?: () => void | Promise<void>
  /** 覆盖确认弹窗标题，默认「合规处置」 */
  confirmTitle?: string
}

/**
 * 消息审计处置 hook。
 * 所有方法成功返回 true、取消或失败返回 false，方便调用方决定是否刷新。
 */
export function useMessageAudit(options: IUseMessageAuditOptions = {}) {
  const confirmTitle = options.confirmTitle || "合规处置"

  const notifyChanged = async (): Promise<void> => {
    if (options.onChanged) await options.onChanged()
  }

  /** 删除单条消息 */
  const deleteMessage = async (messageId: string): Promise<boolean> => {
    if (!(await confirmAction("确认删除该消息？", confirmTitle))) return false
    const res = await deleteChatMessageApi(messageId)
    if (res.code !== 0) {
      ElMessage.error(res.msg || "删除失败")
      return false
    }
    ElMessage.success("已删除")
    await notifyChanged()
    return true
  }

  /** 恢复单条消息 */
  const restoreMessage = async (messageId: string): Promise<boolean> => {
    const res = await restoreChatMessageApi({ messageId })
    if (res.code !== 0) {
      ElMessage.error(res.msg || "恢复失败")
      return false
    }
    ElMessage.success("已恢复")
    await notifyChanged()
    return true
  }

  /** 批量删除消息 */
  const batchDeleteMessages = async (ids: string[]): Promise<boolean> => {
    if (!ids.length) return false
    if (!(await confirmAction(`确认删除选中的 ${ids.length} 条消息？`, "批量删除"))) return false
    const res = await batchDeleteChatMessagesApi({ ids })
    if (res.code !== 0) {
      ElMessage.error(res.msg || "批量删除失败")
      return false
    }
    ElMessage.success("批量删除成功")
    await notifyChanged()
    return true
  }

  /** 批量恢复消息 */
  const batchRestoreMessages = async (ids: string[]): Promise<boolean> => {
    if (!ids.length) return false
    const res = await batchRestoreChatMessagesApi({ ids })
    if (res.code !== 0) {
      ElMessage.error(res.msg || "批量恢复失败")
      return false
    }
    ElMessage.success("批量恢复成功")
    await notifyChanged()
    return true
  }

  /** 清空会话（高危，error 类型确认） */
  const clearConversation = async (conversationId: string): Promise<boolean> => {
    if (!conversationId) return false
    if (!(await confirmAction("确认清空该会话全部消息？此操作不可撤销。", "高危操作", "error"))) return false
    const res = await clearConversationApi({ conversationId })
    if (res.code !== 0) {
      ElMessage.error(res.msg || "操作失败")
      return false
    }
    ElMessage.success("会话已清空")
    await notifyChanged()
    return true
  }

  /** 按消息类型批量删除 */
  const deleteMessagesByType = async (conversationId: string, msgType: number): Promise<boolean> => {
    if (!conversationId || !msgType) return false
    if (!(await confirmAction("确认按类型批量删除消息？", confirmTitle))) return false
    const res = await deleteMessagesByTypeApi({ conversationId, msgType })
    if (res.code !== 0) {
      ElMessage.error(res.msg || "操作失败")
      return false
    }
    ElMessage.success(`已删除 ${res.result?.deletedCount ?? 0} 条`)
    await notifyChanged()
    return true
  }

  return {
    MSG_TYPE_MAP,
    MSG_TYPE_OPTIONS,
    getMsgTypeLabel,
    formatMessageJson,
    confirmAction,
    deleteMessage,
    restoreMessage,
    batchDeleteMessages,
    batchRestoreMessages,
    clearConversation,
    deleteMessagesByType
  }
}
