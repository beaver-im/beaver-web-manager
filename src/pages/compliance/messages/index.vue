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
  <div class="compliance-messages">
    <div class="page-header">
      <h2>消息检索</h2>
      <p class="hint">按消息ID、会话ID、发送者检索，用于合规审计</p>
    </div>

    <el-form :inline="true" class="search-form">
      <el-form-item label="消息ID">
        <el-input v-model="form.messageId" placeholder="精确匹配" clearable />
      </el-form-item>
      <el-form-item label="会话ID">
        <el-input v-model="form.conversationId" placeholder="精确匹配" clearable />
      </el-form-item>
      <el-form-item label="发送者">
        <el-input v-model="form.sendUserId" placeholder="用户ID" clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="loading" @click="handleSearch">检索</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <div class="toolbar">
      <el-button type="danger" :disabled="!selectedIds.length" @click="handleBatchDelete">批量删除</el-button>
      <el-button type="success" :disabled="!selectedIds.length" @click="handleBatchRestore">批量恢复</el-button>
    </div>

    <el-table v-loading="loading" :data="messageList" border stripe @selection-change="onSelectionChange">
      <el-table-column type="selection" width="45" />
      <el-table-column prop="messageId" label="消息ID" min-width="160" show-overflow-tooltip />
      <el-table-column prop="conversationId" label="会话ID" min-width="160" show-overflow-tooltip />
      <el-table-column prop="sendUserName" label="发送者" width="120">
        <template #default="{ row }">
          <el-link type="primary" @click="goUser(row.sendUserId)">{{ row.sendUserName || row.sendUserId }}</el-link>
        </template>
      </el-table-column>
      <el-table-column prop="msgPreview" label="内容预览" min-width="200" show-overflow-tooltip />
      <el-table-column label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.isDeleted ? 'danger' : 'success'" size="small">
            {{ row.isDeleted ? "已删" : "正常" }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="时间" width="170" />
      <el-table-column label="操作" width="240" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="openDetail(row)">详情</el-button>
          <el-button type="primary" link @click="goSession(row)">看会话</el-button>
          <el-button v-if="!row.isDeleted" link type="danger" @click="handleDelete(row)">删除</el-button>
          <el-button v-else link type="success" @click="handleRestore(row)">恢复</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 三处审计视图共用的详情抽屉 -->
    <message-detail-drawer
      v-model="detailDrawerVisible"
      :message="detailMsg"
      @delete="handleDetailDelete"
      @restore="handleDetailRestore"
    />

    <el-pagination
      class="pagination"
      background
      layout="total, prev, pager, next"
      :total="pagination.total"
      :page-size="pagination.pageSize"
      :current-page="pagination.page"
      @current-change="onPageChange"
    />
  </div>
</template>

<script lang="ts">
import type { IChatMessageInfo } from "@/types/api/chat"
import { ElMessage } from "element-plus"
import { getChatMessageDetailApi, getChatMessageListApi } from "@/api/chat"
import MessageDetailDrawer from "@/components/messageDetailDrawer/index.vue"
import { useMessageAudit } from "@/hooks/useMessageAudit"

export default defineComponent({
  name: "ComplianceMessages",
  components: { MessageDetailDrawer },
  setup() {
    const router = useRouter()
    const route = useRoute()
    const loading = ref(false)
    const detailDrawerVisible = ref(false)
    const detailMsg = ref<IChatMessageInfo | null>(null)
    const messageList = ref<IChatMessageInfo[]>([])
    const selectedIds = ref<string[]>([])
    const form = reactive({ messageId: "", conversationId: "", sendUserId: "" })
    const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

    // 删除/恢复/批量处置统一交给 hook，onChanged 只负责刷新本页列表
    const audit = useMessageAudit({ onChanged: () => fetchList() })

    const fetchList = async () => {
      loading.value = true
      if (form.messageId) {
        const res = await getChatMessageDetailApi(form.messageId)
        loading.value = false
        if (res.code === 0 && res.result) {
          messageList.value = [{
            messageId: res.result.messageId,
            conversationId: res.result.conversationId,
            sendUserId: res.result.sendUserId,
            sendUserName: res.result.sendUserName,
            msgPreview: res.result.msgPreview,
            isDeleted: res.result.isDeleted,
            createTime: res.result.createTime
          } as IChatMessageInfo]
          pagination.total = 1
        } else {
          messageList.value = []
          pagination.total = 0
          ElMessage.error(res.msg || "消息不存在")
        }
        return
      }
      const res = await getChatMessageListApi({
        page: pagination.page,
        pageSize: pagination.pageSize,
        conversationId: form.conversationId || undefined,
        sendUserId: form.sendUserId || undefined,
        withContent: false,
        order: 2
      })
      loading.value = false
      if (res.code === 0) {
        messageList.value = res.result.list || []
        pagination.total = res.result.total || 0
      } else {
        ElMessage.error(res.msg || "检索失败")
      }
    }

    const handleSearch = () => {
      pagination.page = 1
      fetchList()
    }

    const handleReset = () => {
      form.messageId = ""
      form.conversationId = ""
      form.sendUserId = ""
      handleSearch()
    }

    const onPageChange = (p: number) => {
      pagination.page = p
      fetchList()
    }

    const openDetail = async (row: IChatMessageInfo) => {
      const res = await getChatMessageDetailApi(row.messageId)
      if (res.code === 0 && res.result) {
        detailMsg.value = {
          messageId: res.result.messageId,
          conversationId: res.result.conversationId,
          sendUserId: res.result.sendUserId,
          sendUserName: res.result.sendUserName,
          msgPreview: res.result.msgPreview,
          msgContent: res.result.msgContent,
          isDeleted: res.result.isDeleted,
          createTime: res.result.createTime
        } as IChatMessageInfo
        detailDrawerVisible.value = true
      } else {
        ElMessage.error(res.msg || "加载详情失败")
      }
    }

    const goSession = (row: IChatMessageInfo) => {
      router.push({
        path: "/compliance/sessions",
        query: { userId: row.sendUserId, conversationId: row.conversationId }
      })
    }

    const goUser = (userId: string) => router.push(`/user/profile/${userId}`)

    const handleDelete = (row: IChatMessageInfo) => audit.deleteMessage(row.messageId)
    const handleRestore = (row: IChatMessageInfo) => audit.restoreMessage(row.messageId)

    const handleDetailDelete = async (row: IChatMessageInfo) => {
      if (await handleDelete(row)) detailDrawerVisible.value = false
    }
    const handleDetailRestore = async (row: IChatMessageInfo) => {
      if (await handleRestore(row)) detailDrawerVisible.value = false
    }

    const onSelectionChange = (rows: IChatMessageInfo[]) => {
      selectedIds.value = rows.map(r => r.messageId)
    }

    const handleBatchDelete = async () => {
      if (await audit.batchDeleteMessages([...selectedIds.value])) selectedIds.value = []
    }

    const handleBatchRestore = async () => {
      if (await audit.batchRestoreMessages([...selectedIds.value])) selectedIds.value = []
    }

    onMounted(() => {
      const qMessageId = route.query.messageId as string
      const qConversationId = route.query.conversationId as string
      const qSendUserId = route.query.sendUserId as string
      const qGroupId = route.query.groupId as string
      if (qGroupId) {
        form.conversationId = `group_${qGroupId}`
        fetchList()
        return
      }
      if (qMessageId) {
        form.messageId = qMessageId
        fetchList()
        return
      }
      if (qConversationId) {
        form.conversationId = qConversationId
      }
      if (qSendUserId) {
        form.sendUserId = qSendUserId
      }
      if (qConversationId || qSendUserId) {
        fetchList()
      }
    })

    return {
      loading, detailDrawerVisible, detailMsg, messageList, selectedIds, form, pagination,
      handleSearch, handleReset, onPageChange, openDetail, goSession, goUser,
      handleDelete, handleRestore, handleDetailDelete, handleDetailRestore,
      onSelectionChange, handleBatchDelete, handleBatchRestore
    }
  }
})
</script>

<style lang="less" scoped>
.compliance-messages {
  padding: 20px;

  .page-header {
    margin-bottom: 16px;
    h2 { margin: 0 0 4px; }
    .hint { color: #909399; font-size: 13px; margin: 0; }
  }

  .search-form { margin-bottom: 12px; }
  .toolbar { margin-bottom: 12px; display: flex; gap: 8px; }
  .pagination { margin-top: 16px; justify-content: flex-end; }
}
</style>
