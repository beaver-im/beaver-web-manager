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
  <div class="workspace-search">
    <div class="workspace-search__header">
      <h2 class="workspace-search__title">运营检索</h2>
      <p class="workspace-search__hint">
        用户 / 群组 / 消息 / 会话一次检索。拿到 ID 后再进用户 360 或群组 360 看全貌。
      </p>
    </div>

    <div class="workspace-search__bar">
      <el-input
        v-model="keyword"
        placeholder="输入昵称 / 邮箱 / 群名 / 消息内容"
        clearable
        size="large"
        @keyup.enter="handleSearch"
      />
      <el-button type="primary" size="large" :loading="loading" @click="handleSearch">检索</el-button>
    </div>

    <el-tabs v-model="activeTab" class="workspace-search__tabs">
      <el-tab-pane :label="`用户 ${result.users.length}`" name="users">
        <el-table :data="result.users" border stripe>
          <el-table-column prop="userId" label="用户ID" min-width="150" />
          <el-table-column prop="nickName" label="昵称" min-width="140" />
          <el-table-column prop="email" label="邮箱" min-width="180" />
          <el-table-column label="状态" width="90">
            <template #default="{ row }">{{ row.status }}</template>
          </el-table-column>
          <el-table-column label="操作" width="110" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="goUser(row.userId)">用户 360</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane :label="`群组 ${result.groups.length}`" name="groups">
        <el-table :data="result.groups" border stripe>
          <el-table-column prop="groupId" label="群组ID" min-width="150" />
          <el-table-column prop="title" label="群名称" min-width="200" />
          <el-table-column label="状态" width="90">
            <template #default="{ row }">{{ row.status }}</template>
          </el-table-column>
          <el-table-column label="操作" width="110" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="goGroup(row.groupId)">群组 360</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane :label="`消息 ${result.messages.length}`" name="messages">
        <el-table :data="result.messages" border stripe>
          <el-table-column prop="messageId" label="消息ID" min-width="150" />
          <el-table-column prop="conversationId" label="会话ID" min-width="150" />
          <el-table-column prop="sendUserId" label="发送人" min-width="140" />
          <el-table-column prop="msgPreview" label="内容" min-width="240" show-overflow-tooltip />
          <el-table-column prop="createTime" label="时间" width="170" />
        </el-table>
      </el-tab-pane>

      <el-tab-pane :label="`会话 ${result.conversations.length}`" name="conversations">
        <el-table :data="result.conversations" border stripe>
          <el-table-column prop="conversationId" label="会话ID" min-width="180" />
          <el-table-column prop="title" label="标题" min-width="180" />
          <el-table-column prop="lastMessage" label="最后一条" min-width="260" show-overflow-tooltip />
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script lang="ts">
import { ElMessage } from "element-plus"
import type { IAdminUnifiedSearchRes } from "@/types/api/operations"
import { adminUnifiedSearchApi } from "@/api/operations"

const emptyResult = (): IAdminUnifiedSearchRes => ({
  users: [],
  groups: [],
  messages: [],
  conversations: []
})

export default defineComponent({
  name: "WorkspaceSearch",
  setup() {
    const router = useRouter()
    const loading = ref(false)
    const keyword = ref("")
    const activeTab = ref("users")
    const result = ref<IAdminUnifiedSearchRes>(emptyResult())

    const handleSearch = async () => {
      if (!keyword.value.trim()) {
        ElMessage.warning("请输入检索关键词")
        return
      }
      loading.value = true
      const res = await adminUnifiedSearchApi({ keyword: keyword.value.trim(), limit: 20 })
      loading.value = false
      if (res.code === 0) {
        result.value = { ...emptyResult(), ...(res.result || emptyResult()) }
      } else {
        ElMessage.error(res.msg || "检索失败")
      }
    }

    const goUser = (userId: string) => {
      if (userId) router.push(`/user/profile/${userId}`)
    }

    const goGroup = (groupId: string) => {
      if (groupId) router.push({ path: "/workspace/operations", query: { groupId } })
    }

    return {
      loading,
      keyword,
      activeTab,
      result,
      handleSearch,
      goUser,
      goGroup
    }
  }
})
</script>

<style lang="less" scoped>
.workspace-search {
  padding: 20px;

  &__header { margin-bottom: 16px; }
  &__title { margin: 0 0 4px; }
  &__hint { margin: 0; color: #909399; font-size: 13px; }
  &__bar { display: flex; gap: 12px; margin-bottom: 16px; }
  &__tabs { margin-top: 8px; }
}
</style>
