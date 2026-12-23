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
  <list-page
    title="OAuth 应用"
    description="开发者接入的第三方应用，后台只做检索与启停；密钥、回调与授权范围由开发者在开放平台维护"
    :search-fields="searchFields"
    :search-model="searchForm"
    :columns="columns"
    :rows="list"
    :loading="loading"
    :error="errorText"
    :total="pagination.total"
    :page="pagination.page"
    :page-size="pagination.pageSize"
    :page-sizes="[10, 20, 50]"
    :selected-count="selectedIds.length"
    row-key="oauthId"
    @search="handleSearch"
    @reset="handleReset"
    @retry="fetchList"
    @selection-change="onSelectionChange"
    @update:page="onPageChange"
    @update:page-size="onSizeChange"
  >
    <template #toolbar="{ selectedCount }">
      <span class="oauth-page__selected">共 {{ pagination.total }} 个应用</span>
      <template v-if="selectedCount > 0">
        <el-button size="small" :disabled="!selectedCount" @click="askBatchStatus(1)">
          批量启用
        </el-button>
        <el-button size="small" type="danger" plain :disabled="!selectedCount" @click="askBatchStatus(0)">
          批量禁用
        </el-button>
      </template>
    </template>

    <template #cell-app="{ row }">
      <div class="oauth-page__app">
        <el-avatar :size="30" :src="row.icon || undefined">
          {{ (row.name || "?").slice(0, 1) }}
        </el-avatar>
        <div class="oauth-page__app-text">
          <div class="oauth-page__app-name">{{ row.name }}</div>
          <div class="oauth-page__app-desc">{{ row.description || "暂无描述" }}</div>
        </div>
      </div>
    </template>

    <template #cell-owner="{ row }">
      <el-link
        v-if="row.ownerUserId"
        type="primary"
        :underline="false"
        @click="goUser(row.ownerUserId)"
      >
        {{ row.ownerUserName || row.ownerUserId }}
      </el-link>
      <span v-else>-</span>
    </template>

    <template #cell-status="{ row }">
      <el-tag :type="(OPEN_ENABLE_STATUS[row.status]?.type as any) || 'info'" size="small">
        {{ OPEN_ENABLE_STATUS[row.status]?.text || row.status }}
      </el-tag>
    </template>

    <template #cell-createdAt="{ row }">{{ formatTime(row.createdAt) }}</template>

    <template #cell-actions="{ row }">
      <el-button v-if="row.status === 1" link type="danger" @click="askSetStatus(row, 0)">
        禁用
      </el-button>
      <el-button v-else link type="primary" @click="askSetStatus(row, 1)">启用</el-button>
    </template>

    <template #empty>
      <el-empty description="暂无 OAuth 应用" />
    </template>
  </list-page>

  <confirm-danger
    v-model:visible="confirmState.visible"
    :action="confirmState.action"
    :target="confirmState.target"
    :tip="confirmState.tip"
    :danger="confirmState.danger"
    :loading="confirmState.loading"
    @confirm="runConfirm"
  />
</template>

<script lang="ts">
import type { IOpenOAuthInfo } from "@/types/api/open"
import type { IListColumn, ISearchField } from "@/templates/listPage.types"
import { OPEN_ENABLE_STATUS } from "@/types/api/open"
import { getOpenOAuthListApi, updateOpenOAuthStatusApi } from "@/api/open"
import { ElMessage } from "element-plus"
import ListPage from "@/templates/listPage.vue"
import ConfirmDanger from "@/components/confirmDanger/index.vue"

export default defineComponent({
  name: "OpenOAuth",
  components: { ListPage, ConfirmDanger },
  setup() {
    const router = useRouter()
    const loading = ref(false)
    const errorText = ref("")
    const list = ref<IOpenOAuthInfo[]>([])
    const selectedIds = ref<string[]>([])

    const searchForm = reactive({
      keyword: "",
      oauthId: "",
      ownerUserId: "",
      status: undefined as number | undefined
    })

    const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

    const searchFields: ISearchField[] = [
      { key: "keyword", label: "关键词", placeholder: "应用名 / 描述", width: 190 },
      { key: "oauthId", label: "OAuthID", placeholder: "精确匹配", width: 190 },
      { key: "ownerUserId", label: "所有者", placeholder: "用户 ID", width: 170 },
      {
        key: "status",
        label: "状态",
        type: "select",
        width: 120,
        options: [
          { label: "启用", value: 1 },
          { label: "禁用", value: 0 }
        ]
      }
    ]

    const columns: IListColumn[] = [
      { type: "selection", width: 46 },
      { prop: "app", label: "应用", slot: "app", minWidth: 240 },
      { prop: "oauthId", label: "OAuthID", minWidth: 170, showOverflowTooltip: true },
      { prop: "owner", label: "所有者", slot: "owner", width: 150 },
      { prop: "status", label: "状态", slot: "status", width: 90 },
      { prop: "createdAt", label: "创建时间", slot: "createdAt", width: 170 },
      { prop: "actions", label: "操作", slot: "actions", width: 90, fixed: "right" }
    ]

    const formatTime = (ms: number) => (ms ? new Date(ms).toLocaleString() : "-")

    /* ---------------- 危险操作确认 ---------------- */
    const confirmState = reactive({
      visible: false,
      action: "",
      target: "",
      tip: "",
      danger: true,
      loading: false
    })
    let confirmTask: (() => Promise<void>) | null = null

    const askConfirm = (
      opts: { action: string; target: string; tip?: string; danger?: boolean },
      task: () => Promise<void>
    ) => {
      confirmState.action = opts.action
      confirmState.target = opts.target
      confirmState.tip = opts.tip || ""
      confirmState.danger = opts.danger ?? true
      confirmTask = task
      confirmState.visible = true
    }

    const runConfirm = async () => {
      if (!confirmTask) return
      confirmState.loading = true
      try {
        await confirmTask()
      } finally {
        confirmState.loading = false
        confirmState.visible = false
        confirmTask = null
      }
    }

    /* ---------------- 数据 ---------------- */
    const fetchList = async () => {
      loading.value = true
      errorText.value = ""
      try {
        const res = await getOpenOAuthListApi({
          page: pagination.page,
          pageSize: pagination.pageSize,
          keyword: searchForm.keyword.trim() || undefined,
          oauthId: searchForm.oauthId.trim() || undefined,
          ownerUserId: searchForm.ownerUserId.trim() || undefined,
          // 接口用 -1 表示「全部」，清空筛选时回落到 -1
          status: searchForm.status === undefined ? -1 : searchForm.status
        })
        if (res.code === 0 && res.result) {
          list.value = res.result.list || []
          pagination.total = res.result.total || 0
        } else {
          errorText.value = res.msg || "获取 OAuth 应用失败"
        }
      } catch (err) {
        errorText.value = err instanceof Error ? err.message : "网络异常，请稍后重试"
      } finally {
        loading.value = false
      }
    }

    const handleSearch = () => {
      pagination.page = 1
      fetchList()
    }

    const handleReset = () => {
      searchForm.keyword = ""
      searchForm.oauthId = ""
      searchForm.ownerUserId = ""
      searchForm.status = undefined
      handleSearch()
    }

    const onSizeChange = (size: number) => {
      pagination.pageSize = size
      pagination.page = 1
      fetchList()
    }

    const onPageChange = (page: number) => {
      pagination.page = page
      fetchList()
    }

    const onSelectionChange = (rows: IOpenOAuthInfo[]) => {
      selectedIds.value = rows.map(row => row.oauthId)
    }

    /* ---------------- 启停 ---------------- */
    const submitStatus = async (oauthIds: string[], status: number) => {
      const res = await updateOpenOAuthStatusApi({ oauthIds, status })
      if (res.code === 0) {
        ElMessage.success(status === 1 ? "已启用" : "已禁用")
        await fetchList()
      } else {
        ElMessage.error(res.msg || "操作失败")
      }
    }

    const askSetStatus = (row: IOpenOAuthInfo, status: number) => {
      const label = status === 1 ? "启用" : "禁用"
      askConfirm(
        {
          action: label,
          target: `应用「${row.name}」`,
          tip:
            status === 1
              ? "启用后该应用可以重新发起海狸账号授权。"
              : "禁用后该应用立即无法发起授权，已发放的 Token 失效。",
          danger: status !== 1
        },
        () => submitStatus([row.oauthId], status)
      )
    }

    const askBatchStatus = (status: number) => {
      if (!selectedIds.value.length) return
      const label = status === 1 ? "批量启用" : "批量禁用"
      askConfirm(
        {
          action: label,
          target: `选中的 ${selectedIds.value.length} 个应用`,
          tip: status === 1 ? "启用后这些应用可以重新发起授权。" : "禁用后这些应用立即无法发起授权。",
          danger: status !== 1
        },
        () => submitStatus(selectedIds.value, status)
      )
    }

    const goUser = (userId: string) => router.push(`/user/profile/${userId}`)

    onMounted(fetchList)

    return {
      loading,
      errorText,
      list,
      selectedIds,
      searchForm,
      searchFields,
      columns,
      pagination,
      OPEN_ENABLE_STATUS,
      confirmState,
      formatTime,
      fetchList,
      handleSearch,
      handleReset,
      onSizeChange,
      onPageChange,
      onSelectionChange,
      askSetStatus,
      askBatchStatus,
      goUser,
      runConfirm
    }
  }
})
</script>

<style lang="less" scoped>
.oauth-page__selected {
  font-size: 13px;
  color: var(--bm-text-2);
}

.oauth-page__app {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.oauth-page__app-text {
  min-width: 0;
}

.oauth-page__app-name {
  font-weight: 500;
  line-height: 1.4;
}

.oauth-page__app-desc {
  max-width: 260px;
  overflow: hidden;
  font-size: 12px;
  line-height: 1.4;
  color: var(--bm-text-3);
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
