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
  <div class="safety-reports">
    <div class="safety-reports__header">
      <h2 class="safety-reports__title">内容举报</h2>
      <p class="safety-reports__hint">
        C 端提交的举报。立案会建工单并联动处置；驳回只改举报状态，不动被举报内容。
      </p>
    </div>

    <el-form :inline="true" class="safety-reports__form">
      <el-form-item label="状态">
        <el-select v-model="searchForm.status" clearable placeholder="全部" style="width: 140px">
          <el-option label="待处理" :value="ReportStatus.PENDING" />
          <el-option label="已立案" :value="ReportStatus.ACCEPTED" />
          <el-option label="已驳回" :value="ReportStatus.REJECTED" />
          <el-option label="已处理完成" :value="ReportStatus.RESOLVED" />
        </el-select>
      </el-form-item>
      <el-form-item label="对象类型">
        <el-select v-model="searchForm.targetType" clearable placeholder="全部" style="width: 120px">
          <el-option label="用户" :value="ReportTargetType.USER" />
          <el-option label="消息" :value="ReportTargetType.MESSAGE" />
          <el-option label="动态" :value="ReportTargetType.MOMENT" />
          <el-option label="群组" :value="ReportTargetType.GROUP" />
        </el-select>
      </el-form-item>
      <el-form-item label="对象ID">
        <el-input v-model="searchForm.targetId" placeholder="被举报对象ID" clearable style="width: 200px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="loading" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="reportList" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column label="举报人" min-width="150">
        <template #default="{ row }">
          <div class="safety-reports__cell">
            <el-link type="primary" @click="goUser(row.reporterUserId)">
              {{ row.reporterName || row.reporterUserId }}
            </el-link>
            <span class="safety-reports__sub">{{ row.reporterUserId }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="对象" min-width="200">
        <template #default="{ row }">
          <div class="safety-reports__cell">
            <el-tag size="small" type="info">{{ targetTypeLabel(row.targetType) }}</el-tag>
            <span class="safety-reports__sub">{{ row.targetId }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="原因" width="100">
        <template #default="{ row }">{{ reasonTypeLabel(row.reasonType) }}</template>
      </el-table-column>
      <el-table-column prop="content" label="补充说明" min-width="220" show-overflow-tooltip />
      <el-table-column label="状态" width="110">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="提交时间" width="170" />
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button link @click="openDetail(row)">详情</el-button>
          <el-button
            link
            type="primary"
            :disabled="row.status !== ReportStatus.PENDING"
            @click="openEscalate(row)"
          >
            立案
          </el-button>
          <el-button
            link
            type="danger"
            :disabled="row.status !== ReportStatus.PENDING"
            @click="openReject(row)"
          >
            驳回
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      class="safety-reports__pagination"
      background
      layout="total, prev, pager, next"
      :total="pagination.total"
      :page-size="pagination.pageSize"
      :current-page="pagination.page"
      @current-change="onPageChange"
    />

    <el-dialog v-model="detailVisible" title="举报详情" width="560px">
      <el-descriptions v-if="currentReport" :column="2" border>
        <el-descriptions-item label="举报ID">{{ currentReport.id }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          {{ statusLabel(currentReport.status) }}
        </el-descriptions-item>
        <el-descriptions-item label="举报人">{{ currentReport.reporterUserId }}</el-descriptions-item>
        <el-descriptions-item label="对象类型">
          {{ targetTypeLabel(currentReport.targetType) }}
        </el-descriptions-item>
        <el-descriptions-item label="对象ID" :span="2">{{ currentReport.targetId }}</el-descriptions-item>
        <el-descriptions-item label="举报原因">
          {{ reasonTypeLabel(currentReport.reasonType) }}
        </el-descriptions-item>
        <el-descriptions-item label="关联工单">
          {{ currentReport.caseId || "无" }}
        </el-descriptions-item>
        <el-descriptions-item label="补充说明" :span="2">
          {{ currentReport.content || "—" }}
        </el-descriptions-item>
        <el-descriptions-item label="提交时间" :span="2">{{ currentReport.createdAt }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="escalateVisible" title="举报立案" width="480px">
      <el-form label-width="90px">
        <el-form-item label="举报ID">{{ currentReport?.id }}</el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="escalateForm.priority" style="width: 160px">
            <el-option label="低" :value="1" />
            <el-option label="中" :value="2" />
            <el-option label="高" :value="3" />
          </el-select>
        </el-form-item>
      </el-form>
      <p class="safety-reports__tip">
        立案后生成处置工单，工单里可继续下发封禁、删消息、解散群等联动动作。
      </p>
      <template #footer>
        <el-button @click="escalateVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitEscalate">确认立案</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="rejectVisible" title="驳回举报" width="480px">
      <el-form label-width="90px">
        <el-form-item label="举报ID">{{ currentReport?.id }}</el-form-item>
        <el-form-item label="驳回理由">
          <el-input
            v-model="rejectForm.handleRemark"
            type="textarea"
            :rows="3"
            placeholder="填写驳回理由，会写入操作审计"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectVisible = false">取消</el-button>
        <el-button type="danger" :loading="submitting" @click="submitReject">确认驳回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { ElMessage, ElMessageBox } from "element-plus"
import type { IContentReportInfo } from "@/types/api/moderation"
import {
  escalateContentReportApi,
  getContentReportListApi,
  rejectContentReportApi
} from "@/api/moderation"
import { ReportReasonType, ReportStatus, ReportTargetType } from "@/types/api/moderation"

/** el-tag 的 type 只接受这五个字面量 */
type TagType = "success" | "primary" | "warning" | "info" | "danger"

export default defineComponent({
  name: "SafetyReports",
  setup() {
    const router = useRouter()
    const loading = ref(false)
    const submitting = ref(false)
    const reportList = ref<IContentReportInfo[]>([])
    const currentReport = ref<IContentReportInfo | null>(null)
    const detailVisible = ref(false)
    const escalateVisible = ref(false)
    const rejectVisible = ref(false)
    const searchForm = reactive({
      status: undefined as number | undefined,
      targetType: undefined as number | undefined,
      targetId: ""
    })
    const pagination = reactive({ page: 1, pageSize: 10, total: 0 })
    const escalateForm = reactive({ priority: 1 })
    const rejectForm = reactive({ handleRemark: "" })

    const statusLabel = (status: number) => {
      const map: Record<number, string> = {
        [ReportStatus.PENDING]: "待处理",
        [ReportStatus.ACCEPTED]: "已立案",
        [ReportStatus.REJECTED]: "已驳回",
        [ReportStatus.RESOLVED]: "已处理完成"
      }
      return map[status] || "未知"
    }

    const statusTag = (status: number): TagType | undefined => {
      const map: Record<number, TagType> = {
        [ReportStatus.PENDING]: "warning",
        [ReportStatus.ACCEPTED]: "primary",
        [ReportStatus.REJECTED]: "info",
        [ReportStatus.RESOLVED]: "success"
      }
      return map[status]
    }

    const targetTypeLabel = (targetType: number) => {
      const map: Record<number, string> = {
        [ReportTargetType.USER]: "用户",
        [ReportTargetType.MESSAGE]: "消息",
        [ReportTargetType.MOMENT]: "动态",
        [ReportTargetType.GROUP]: "群组"
      }
      return map[targetType] || `类型 ${targetType}`
    }

    const reasonTypeLabel = (reasonType: number) => {
      const map: Record<number, string> = {
        [ReportReasonType.SPAM]: "垃圾信息",
        [ReportReasonType.HARASSMENT]: "骚扰",
        [ReportReasonType.ILLEGAL]: "违法",
        [ReportReasonType.OTHER]: "其他"
      }
      return map[reasonType] || `原因 ${reasonType}`
    }

    const fetchList = async () => {
      loading.value = true
      const res = await getContentReportListApi({
        page: pagination.page,
        pageSize: pagination.pageSize,
        status: searchForm.status,
        targetType: searchForm.targetType,
        targetId: searchForm.targetId || undefined
      })
      loading.value = false
      if (res.code === 0) {
        reportList.value = res.result.list || []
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
      searchForm.status = undefined
      searchForm.targetType = undefined
      searchForm.targetId = ""
      handleSearch()
    }

    const onPageChange = (page: number) => {
      pagination.page = page
      fetchList()
    }

    const openDetail = (row: IContentReportInfo) => {
      currentReport.value = row
      detailVisible.value = true
    }

    const openEscalate = (row: IContentReportInfo) => {
      currentReport.value = row
      escalateForm.priority = 1
      escalateVisible.value = true
    }

    const submitEscalate = async () => {
      if (!currentReport.value) return
      submitting.value = true
      const res = await escalateContentReportApi({
        reportId: currentReport.value.id,
        priority: escalateForm.priority
      })
      submitting.value = false
      if (res.code !== 0) {
        ElMessage.error(res.msg || "立案失败")
        return
      }
      escalateVisible.value = false
      await ElMessageBox.confirm(
        `已生成工单 ${res.result.caseNo}，现在去处置？`,
        "立案成功",
        { confirmButtonText: "去处置", cancelButtonText: "留在本页", type: "success" }
      ).then(() => router.push("/safety/cases")).catch(() => {})
      fetchList()
    }

    const openReject = (row: IContentReportInfo) => {
      currentReport.value = row
      rejectForm.handleRemark = ""
      rejectVisible.value = true
    }

    const submitReject = async () => {
      if (!currentReport.value) return
      submitting.value = true
      const res = await rejectContentReportApi({
        reportId: currentReport.value.id,
        handleRemark: rejectForm.handleRemark || undefined
      })
      submitting.value = false
      if (res.code === 0) {
        ElMessage.success("已驳回")
        rejectVisible.value = false
        fetchList()
      } else {
        ElMessage.error(res.msg || "驳回失败")
      }
    }

    const goUser = (userId: string) => {
      if (userId) router.push(`/user/profile/${userId}`)
    }

    onMounted(fetchList)

    return {
      ReportStatus,
      ReportTargetType,
      loading,
      submitting,
      reportList,
      currentReport,
      detailVisible,
      escalateVisible,
      rejectVisible,
      searchForm,
      pagination,
      escalateForm,
      rejectForm,
      statusLabel,
      statusTag,
      targetTypeLabel,
      reasonTypeLabel,
      handleSearch,
      handleReset,
      onPageChange,
      openDetail,
      openEscalate,
      submitEscalate,
      openReject,
      submitReject,
      goUser
    }
  }
})
</script>

<style lang="less" scoped>
.safety-reports {
  padding: 20px;

  &__header { margin-bottom: 16px; }
  &__title { margin: 0 0 4px; }
  &__hint { margin: 0; color: #909399; font-size: 13px; }
  &__form { margin-bottom: 12px; }
  &__cell { display: flex; flex-direction: column; line-height: 1.5; }
  &__sub { color: #909399; font-size: 12px; }
  &__pagination { margin-top: 16px; justify-content: flex-end; }
  &__tip { margin: 0; color: #909399; font-size: 13px; }
}
</style>
