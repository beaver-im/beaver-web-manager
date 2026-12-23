<!--
  Copyright (c) 2024-2026 Beaver IM Team
  SPDX-License-Identifier: Apache-2.0
  Project: beaver-manager
  https://github.com/beaver-im/beaver-web-manager

  中文：
  本文件为海狸 IM（Beaver IM）开源项目源代码。
  版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
  禁止删除、篡改或替换本文件头部版权与许可声明。
  使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html

  English:
  This file is part of the Beaver IM open-source project.
  Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
  Do not remove, alter, or replace this copyright and license header.
  Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
-->

<template>
  <el-drawer
    :model-value="modelValue"
    title="消息详情"
    size="480px"
    append-to-body
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <el-descriptions v-if="message" :column="1" border size="small">
      <el-descriptions-item label="消息ID">{{ message.messageId }}</el-descriptions-item>
      <el-descriptions-item label="会话ID">{{ message.conversationId }}</el-descriptions-item>
      <el-descriptions-item label="发送者">
        <el-button link type="primary" @click="goUser(message.sendUserId)">
          {{ message.sendUserName || message.sendUserId }}
        </el-button>
      </el-descriptions-item>
      <el-descriptions-item label="类型">{{ getMsgTypeLabel(message.msgType) }}</el-descriptions-item>
      <el-descriptions-item label="内容">{{ message.msgContent || message.msgPreview || "-" }}</el-descriptions-item>
      <el-descriptions-item label="状态">
        <el-tag :type="message.isDeleted ? 'danger' : 'success'" size="small">
          {{ message.isDeleted ? "已删" : "正常" }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="时间">{{ message.createTime }}</el-descriptions-item>
    </el-descriptions>

    <pre v-if="message?.msgContent" class="message-detail-drawer__json">{{ formatMessageJson(message.msgContent) }}</pre>

    <div v-if="message" class="message-detail-drawer__actions">
      <el-button type="primary" @click="goSession(message)">会话审计</el-button>
      <el-button v-if="!message.isDeleted" type="danger" @click="$emit('delete', message)">删除消息</el-button>
      <el-button v-else type="success" @click="$emit('restore', message)">恢复消息</el-button>
    </div>
  </el-drawer>
</template>

<script lang="ts">
import type { IChatMessageInfo } from "@/types/api/chat"
import { formatMessageJson, getMsgTypeLabel } from "@/hooks/useMessageAudit"

/** 消息详情抽屉：消息检索页 / 会话审计页 / 用户 360 聊天面板共用同一形态 */
export default defineComponent({
  name: "MessageDetailDrawer",
  props: {
    modelValue: { type: Boolean, default: false },
    message: { type: Object as PropType<IChatMessageInfo | null>, default: null }
  },
  emits: ["update:modelValue", "delete", "restore"],
  setup(_props, { emit }) {
    const router = useRouter()

    const goUser = (userId: string) => router.push(`/user/profile/${userId}`)
    const goSession = (msg: IChatMessageInfo) => router.push({
      path: "/compliance/sessions",
      query: { userId: msg.sendUserId, conversationId: msg.conversationId }
    })
    const close = () => emit("update:modelValue", false)

    return { getMsgTypeLabel, formatMessageJson, goUser, goSession, close }
  }
})
</script>

<style lang="less" scoped>
.message-detail-drawer__json {
  margin-top: 16px;
  padding: 10px;
  background: var(--el-fill-color-dark);
  color: var(--el-text-color-primary);
  border-radius: 6px;
  font-size: 11px;
  max-height: 240px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
}

.message-detail-drawer__actions {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
