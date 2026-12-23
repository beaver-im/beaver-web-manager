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
  <div class="safety-logs">
    <div class="safety-logs__header">
      <h2 class="safety-logs__title">操作审计</h2>
      <p class="safety-logs__hint">
        所有管控动作都会落一条审计。失败的动作同样记录，errorMessage 里是服务端返回的原因。
      </p>
    </div>

    <el-form :inline="true" class="safety-logs__form">
      <el-form-item label="操作人">
        <el-input v-model="searchForm.operatorId" placeholder="管理员ID" clearable style="width: 150px" />
      </el-form-item>
      <el-form-item label="动作">
        <el-input v-model="searchForm.action" placeholder="如 ban_user" clearable style="width: 160px" />
      </el-form-item>
      <el-form-item label="目标类型">
        <el-input v-model="searchForm.targetType" placeholder="如 control" clearable style="width: 130px" />
      </el-form-item>
      <el-form-item label="目标ID">
        <el-input v-model="searchForm.targetId" placeholder="目标ID" clearable style="width: 160px" />
      </el-form-item>
      <el-form-item label="工单ID">
        <el-input-number v-model="searchForm.caseId" :min="0" :controls="false" placeholder="关联工单" style="width: 130px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="loading" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="logList" border stripe>
      <el-table-column type="expand">
        <template #default="{ row }">
          <div class="safety-logs__detail">
            <pre>{{ prettyDetail(row.detail) }}</pre>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="operatorId" label="操作人" min-width="150" />
      <el-table-column prop="action" label="动作" width="150" />
      <el-table-column label="目标" min-width="200">
        <template #default="{ row }">
          <div class="safety-logs__cell">
            <span>{{ row.targetType || "—" }}</span>
            <span class="safety-logs__sub">{{ row.targetId || "—" }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="caseId" label="工单ID" width="100">
        <template #default="{ row }">{{ row.caseId || "—" }}</template>
      </el-table-column>
      <el-table-column label="结果" width="90">
        <template #default="{ row }">
          <el-tag :type="row.result === 'success' ? 'success' : 'danger'" size="small">
            {{ row.result === "success" ? "成功" : "失败" }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="时间" width="170" />
    </el-table>

    <el-pagination
      class="safety-logs__pagination"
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
import { ElMessage } from "element-plus"
import type { IOperationLogInfo } from "@/types/api/moderation"
import { getOperationLogListApi } from "@/api/moderation"

export default defineComponent({
  name: "SafetyOperationLogs",
  setup() {
    const loading = ref(false)
    const logList = ref<IOperationLogInfo[]>([])
    const searchForm = reactive({
      operatorId: "",
      action: "",
      targetType: "",
      targetId: "",
      caseId: undefined as number | undefined
    })
    const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

    /** detail 是后端序列化的动作 JSON，能解析就缩进，不能解析就原样显示 */
    const prettyDetail = (detail: string) => {
      if (!detail) return "—"
      try {
        return JSON.stringify(JSON.parse(detail), null, 2)
      } catch {
        return detail
      }
    }

    const fetchList = async () => {
      loading.value = true
      const res = await getOperationLogListApi({
        page: pagination.page,
        pageSize: pagination.pageSize,
        operatorId: searchForm.operatorId || undefined,
        action: searchForm.action || undefined,
        targetType: searchForm.targetType || undefined,
        targetId: searchForm.targetId || undefined,
        caseId: searchForm.caseId || undefined
      })
      loading.value = false
      if (res.code === 0) {
        logList.value = res.result.list || []
        pagination.total = res.result.total || 0
      } else {
        ElMessage.error(res.msg || "加载失败")
      }
    }

    const handleSearch = () => {
      pagination.page = 1
      fetchList()
    }

    const handleReset = () => {
      searchForm.operatorId = ""
      searchForm.action = ""
      searchForm.targetType = ""
      searchForm.targetId = ""
      searchForm.caseId = undefined
      handleSearch()
    }

    const onPageChange = (page: number) => {
      pagination.page = page
      fetchList()
    }

    onMounted(fetchList)

    return {
      loading,
      logList,
      searchForm,
      pagination,
      prettyDetail,
      handleSearch,
      handleReset,
      onPageChange
    }
  }
})
</script>

<style lang="less" scoped>
.safety-logs {
  padding: 20px;

  &__header { margin-bottom: 16px; }
  &__title { margin: 0 0 4px; }
  &__hint { margin: 0; color: #909399; font-size: 13px; }
  &__form { margin-bottom: 12px; }
  &__cell { display: flex; flex-direction: column; line-height: 1.5; }
  &__sub { color: #909399; font-size: 12px; }
  &__pagination { margin-top: 16px; justify-content: flex-end; }
  &__detail { padding: 8px 16px; }
  &__detail pre {
    margin: 0;
    font-size: 12px;
    color: #606266;
    white-space: pre-wrap;
    word-break: break-all;
  }
}
</style>
