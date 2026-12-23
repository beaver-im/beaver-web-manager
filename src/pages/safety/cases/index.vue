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
  <div class="safety-cases">
    <div class="safety-cases__header">
      <h2 class="safety-cases__title">处置工单</h2>
      <p class="safety-cases__hint">
        举报立案或手工建单都会落到这里。处置时可一次下发多个联动动作，全部写进操作审计。
      </p>
    </div>

    <el-form :inline="true" class="safety-cases__form">
      <el-form-item label="状态">
        <el-select v-model="searchForm.status" clearable placeholder="全部" style="width: 130px">
          <el-option label="待处理" :value="CaseStatus.PENDING" />
          <el-option label="处理中" :value="CaseStatus.PROCESSING" />
          <el-option label="已解决" :value="CaseStatus.RESOLVED" />
          <el-option label="已驳回" :value="CaseStatus.REJECTED" />
        </el-select>
      </el-form-item>
      <el-form-item label="对象类型">
        <el-select v-model="searchForm.targetType" clearable placeholder="全部" style="width: 120px">
          <el-option label="用户" :value="CaseTargetType.USER" />
          <el-option label="消息" :value="CaseTargetType.MESSAGE" />
          <el-option label="动态" :value="CaseTargetType.MOMENT" />
          <el-option label="群组" :value="CaseTargetType.GROUP" />
        </el-select>
      </el-form-item>
      <el-form-item label="关键词">
        <el-input v-model="searchForm.keyword" placeholder="工单号 / 标题" clearable style="width: 180px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="loading" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
        <el-button @click="openCreate">新建工单</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="caseList" border stripe>
      <el-table-column prop="caseNo" label="工单号" width="180" />
      <el-table-column label="来源" width="90">
        <template #default="{ row }">{{ sourceLabel(row.source) }}</template>
      </el-table-column>
      <el-table-column label="对象" min-width="200">
        <template #default="{ row }">
          <div class="safety-cases__cell">
            <el-tag size="small" type="info">{{ targetTypeLabel(row.targetType) }}</el-tag>
            <span class="safety-cases__sub">{{ row.targetId }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
      <el-table-column label="优先级" width="90">
        <template #default="{ row }">
          <el-tag :type="priorityTag(row.priority)" size="small">{{ priorityLabel(row.priority) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" width="170" />
      <el-table-column label="操作" width="110" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openHandle(row)">处置</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      class="safety-cases__pagination"
      background
      layout="total, prev, pager, next"
      :total="pagination.total"
      :page-size="pagination.pageSize"
      :current-page="pagination.page"
      @current-change="onPageChange"
    />

    <el-drawer v-model="handleVisible" title="工单处置" size="760px">
      <div v-loading="contextLoading" class="safety-cases__drawer">
        <template v-if="context">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="工单号">{{ context.case.caseNo }}</el-descriptions-item>
            <el-descriptions-item label="状态">{{ statusLabel(context.case.status) }}</el-descriptions-item>
            <el-descriptions-item label="标题" :span="2">{{ context.case.title }}</el-descriptions-item>
            <el-descriptions-item label="描述" :span="2">
              {{ context.case.description || "—" }}
            </el-descriptions-item>
            <el-descriptions-item label="对象">
              {{ targetTypeLabel(context.case.targetType) }} / {{ context.case.targetId }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ context.case.createdAt }}</el-descriptions-item>
          </el-descriptions>

          <section v-if="context.targetUser" class="safety-cases__block">
            <h4>目标用户</h4>
            <el-descriptions :column="2" border size="small">
              <el-descriptions-item label="用户ID">{{ context.targetUser.userId }}</el-descriptions-item>
              <el-descriptions-item label="昵称">{{ context.targetUser.nickName }}</el-descriptions-item>
              <el-descriptions-item label="邮箱">{{ context.targetUser.email }}</el-descriptions-item>
              <el-descriptions-item label="状态">{{ context.targetUser.status }}</el-descriptions-item>
            </el-descriptions>
            <div class="safety-cases__inline">
              <el-button size="small" type="danger" plain @click="quickControl('ban_user')">封禁该用户</el-button>
              <el-button size="small" type="success" plain @click="quickControl('unban_user')">解封该用户</el-button>
              <el-button size="small" @click="goUser(context.targetUser.userId)">查看用户详情</el-button>
            </div>
          </section>

          <section v-if="context.targetMessage" class="safety-cases__block">
            <h4>目标消息</h4>
            <el-descriptions :column="2" border size="small">
              <el-descriptions-item label="消息ID">{{ context.targetMessage.messageId }}</el-descriptions-item>
              <el-descriptions-item label="会话ID">{{ context.targetMessage.conversationId }}</el-descriptions-item>
              <el-descriptions-item label="发送人">{{ context.targetMessage.sendUserName || context.targetMessage.sendUserId }}</el-descriptions-item>
              <el-descriptions-item label="已删除">{{ context.targetMessage.isDeleted ? "是" : "否" }}</el-descriptions-item>
              <el-descriptions-item label="内容" :span="2">{{ context.targetMessage.msgPreview }}</el-descriptions-item>
            </el-descriptions>
          </section>

          <section v-if="context.targetMoment" class="safety-cases__block">
            <h4>目标动态</h4>
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="动态ID">{{ context.targetMoment.momentId }}</el-descriptions-item>
              <el-descriptions-item label="发布人">{{ context.targetMoment.userId }}</el-descriptions-item>
              <el-descriptions-item label="内容">{{ context.targetMoment.content }}</el-descriptions-item>
            </el-descriptions>
          </section>

          <section v-if="context.targetGroup" class="safety-cases__block">
            <h4>目标群组</h4>
            <el-descriptions :column="2" border size="small">
              <el-descriptions-item label="群组ID">{{ context.targetGroup.groupId }}</el-descriptions-item>
              <el-descriptions-item label="群名称">{{ context.targetGroup.title }}</el-descriptions-item>
              <el-descriptions-item label="状态">{{ context.targetGroup.status }}</el-descriptions-item>
            </el-descriptions>
          </section>

          <section v-if="context.relatedReports?.length" class="safety-cases__block">
            <h4>关联举报 <span class="safety-cases__count">{{ context.relatedReports.length }}</span></h4>
            <el-table :data="context.relatedReports" border size="small">
              <el-table-column prop="id" label="ID" width="70" />
              <el-table-column prop="reporterUserId" label="举报人" min-width="150" />
              <el-table-column label="原因" width="90">
                <template #default="{ row }">{{ row.reasonType }}</template>
              </el-table-column>
              <el-table-column prop="content" label="说明" min-width="180" show-overflow-tooltip />
              <el-table-column prop="createdAt" label="时间" width="160" />
            </el-table>
          </section>

          <section v-if="context.recentMessages?.length" class="safety-cases__block">
            <h4>近期消息 <span class="safety-cases__count">{{ context.recentMessages.length }}</span></h4>
            <el-table :data="context.recentMessages" border size="small">
              <el-table-column prop="sendUserName" label="发送人" min-width="120" />
              <el-table-column prop="msgPreview" label="内容" min-width="220" show-overflow-tooltip />
              <el-table-column prop="createTime" label="时间" width="160" />
            </el-table>
          </section>

          <section class="safety-cases__block">
            <h4>处置</h4>
            <el-form label-width="90px">
              <el-form-item label="处置结果">
                <el-select v-model="handleForm.status" style="width: 160px">
                  <el-option label="处理中" :value="CaseStatus.PROCESSING" />
                  <el-option label="已解决" :value="CaseStatus.RESOLVED" />
                  <el-option label="已驳回" :value="CaseStatus.REJECTED" />
                </el-select>
              </el-form-item>
              <el-form-item label="处置说明">
                <el-input v-model="handleForm.handleRemark" type="textarea" :rows="2" />
              </el-form-item>
              <el-form-item label="联动动作">
                <div class="safety-cases__actions">
                  <div v-for="(item, index) in handleForm.actions" :key="index" class="safety-cases__action">
                    <el-select v-model="item.action" placeholder="动作" style="width: 170px">
                      <el-option
                        v-for="opt in controlActionOptions"
                        :key="opt.value"
                        :label="opt.label"
                        :value="opt.value"
                      />
                    </el-select>
                    <el-input v-model="item.target" :placeholder="optPlaceholder(item.action)" style="width: 200px" />
                    <el-input
                      v-if="item.action === ControlAction.KICK_MEMBER"
                      v-model="item.extra"
                      placeholder="群组ID"
                      style="width: 170px"
                    />
                    <el-input v-model="item.reason" placeholder="动作原因" style="width: 150px" />
                    <el-button link type="danger" @click="removeAction(index)">移除</el-button>
                  </div>
                  <el-button link type="primary" @click="addAction">+ 添加动作</el-button>
                </div>
              </el-form-item>
            </el-form>
          </section>
        </template>
      </div>
      <template #footer>
        <el-button @click="handleVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitHandle">提交处置</el-button>
      </template>
    </el-drawer>

    <el-dialog v-model="createVisible" title="新建工单" width="520px">
      <el-form ref="createFormRef" :model="createForm" :rules="createRules" label-width="90px">
        <el-form-item label="对象类型" prop="targetType">
          <el-select v-model="createForm.targetType" style="width: 160px">
            <el-option label="用户" :value="CaseTargetType.USER" />
            <el-option label="消息" :value="CaseTargetType.MESSAGE" />
            <el-option label="动态" :value="CaseTargetType.MOMENT" />
            <el-option label="群组" :value="CaseTargetType.GROUP" />
          </el-select>
        </el-form-item>
        <el-form-item label="对象ID" prop="targetId">
          <el-input v-model="createForm.targetId" />
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="createForm.title" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="createForm.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="createForm.priority" style="width: 160px">
            <el-option label="低" :value="1" />
            <el-option label="中" :value="2" />
            <el-option label="高" :value="3" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitCreate">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import { ElMessage, ElMessageBox } from "element-plus"
import type {
  IGetModerationCaseContextRes,
  IModerationCaseInfo,
  IModerationControlAction
} from "@/types/api/moderation"
import {
  createModerationCaseApi,
  executeUserControlApi,
  getModerationCaseContextApi,
  getModerationCaseListApi,
  handleModerationCaseApi
} from "@/api/moderation"
import { CaseSource, CaseStatus, CaseTargetType, ControlAction } from "@/types/api/moderation"

/** 优先级服务端只定义了 default=1，没有固定枚举，这里按 1低 / 2中 / 3高 展示 */
const priorityMap: Record<number, string> = { 1: "低", 2: "中", 3: "高" }

/** el-tag 的 type 只接受这五个字面量 */
type TagType = "success" | "primary" | "warning" | "info" | "danger"

const controlActionOptions = [
  { label: "封禁用户", value: ControlAction.BAN_USER },
  { label: "解封用户", value: ControlAction.UNBAN_USER },
  { label: "删除消息", value: ControlAction.DELETE_MESSAGE },
  { label: "清空会话", value: ControlAction.CLEAR_CONVERSATION },
  { label: "删除动态", value: ControlAction.DELETE_MOMENT },
  { label: "解散群组", value: ControlAction.DISSOLVE_GROUP },
  { label: "踢出群成员", value: ControlAction.KICK_MEMBER }
]

export default defineComponent({
  name: "SafetyCases",
  setup() {
    const router = useRouter()
    const loading = ref(false)
    const submitting = ref(false)
    const contextLoading = ref(false)
    const caseList = ref<IModerationCaseInfo[]>([])
    const context = ref<IGetModerationCaseContextRes | null>(null)
    const handleVisible = ref(false)
    const createVisible = ref(false)
    const createFormRef = ref<FormInstance>()
    const searchForm = reactive({
      status: undefined as number | undefined,
      targetType: undefined as number | undefined,
      keyword: ""
    })
    const pagination = reactive({ page: 1, pageSize: 10, total: 0 })
    const handleForm = reactive({
      id: 0,
      status: CaseStatus.PROCESSING as number,
      handleRemark: "",
      actions: [] as IModerationControlAction[]
    })
    const createForm = reactive({
      targetType: CaseTargetType.USER as number,
      targetId: "",
      title: "",
      description: "",
      priority: 1
    })
    const createRules: FormRules = {
      targetType: [{ required: true, message: "请选择对象类型", trigger: "change" }],
      targetId: [{ required: true, message: "请填写对象ID", trigger: "blur" }],
      title: [{ required: true, message: "请填写标题", trigger: "blur" }]
    }

    const sourceLabel = (source: number) => {
      const map: Record<number, string> = {
        [CaseSource.REPORT]: "举报立案",
        [CaseSource.FEEDBACK]: "反馈转入",
        [CaseSource.MANUAL]: "手工创建"
      }
      return map[source] || `来源 ${source}`
    }

    const statusLabel = (status: number) => {
      const map: Record<number, string> = {
        [CaseStatus.PENDING]: "待处理",
        [CaseStatus.PROCESSING]: "处理中",
        [CaseStatus.RESOLVED]: "已解决",
        [CaseStatus.REJECTED]: "已驳回"
      }
      return map[status] || "未知"
    }

    const statusTag = (status: number): TagType | undefined => {
      const map: Record<number, TagType> = {
        [CaseStatus.PENDING]: "warning",
        [CaseStatus.PROCESSING]: "primary",
        [CaseStatus.RESOLVED]: "success",
        [CaseStatus.REJECTED]: "info"
      }
      return map[status]
    }

    const targetTypeLabel = (targetType: number) => {
      const map: Record<number, string> = {
        [CaseTargetType.USER]: "用户",
        [CaseTargetType.MESSAGE]: "消息",
        [CaseTargetType.MOMENT]: "动态",
        [CaseTargetType.GROUP]: "群组"
      }
      return map[targetType] || `类型 ${targetType}`
    }

    const priorityLabel = (priority: number) => priorityMap[priority] || `${priority}`

    const priorityTag = (priority: number): TagType | undefined => {
      const map: Record<number, TagType> = { 1: "info", 2: "warning", 3: "danger" }
      return map[priority]
    }

    const optPlaceholder = (action: string) => {
      const map: Record<string, string> = {
        [ControlAction.BAN_USER]: "用户ID",
        [ControlAction.UNBAN_USER]: "用户ID",
        [ControlAction.DELETE_MESSAGE]: "消息ID",
        [ControlAction.CLEAR_CONVERSATION]: "会话ID",
        [ControlAction.DELETE_MOMENT]: "动态ID",
        [ControlAction.DISSOLVE_GROUP]: "群组ID",
        [ControlAction.KICK_MEMBER]: "被踢用户ID"
      }
      return map[action] || "目标ID"
    }

    const fetchList = async () => {
      loading.value = true
      const res = await getModerationCaseListApi({
        page: pagination.page,
        pageSize: pagination.pageSize,
        status: searchForm.status,
        targetType: searchForm.targetType,
        keyword: searchForm.keyword || undefined
      })
      loading.value = false
      if (res.code === 0) {
        caseList.value = res.result.list || []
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
      searchForm.keyword = ""
      handleSearch()
    }

    const onPageChange = (page: number) => {
      pagination.page = page
      fetchList()
    }

    const openHandle = async (row: IModerationCaseInfo) => {
      context.value = null
      handleForm.id = row.id
      handleForm.status = row.status === CaseStatus.PENDING ? CaseStatus.PROCESSING : row.status
      handleForm.handleRemark = ""
      handleForm.actions = []
      handleVisible.value = true
      contextLoading.value = true
      const res = await getModerationCaseContextApi({ id: row.id })
      contextLoading.value = false
      if (res.code === 0) {
        context.value = res.result
      } else {
        ElMessage.error(res.msg || "获取处置上下文失败")
      }
    }

    const addAction = () => {
      handleForm.actions.push({ action: ControlAction.BAN_USER, target: "", reason: "", extra: "" })
    }

    const removeAction = (index: number) => {
      handleForm.actions.splice(index, 1)
    }

    const submitHandle = async () => {
      if (!handleForm.id) return
      submitting.value = true
      const actions = handleForm.actions
        .filter(item => item.action && item.target)
        .map(item => ({
          action: item.action,
          target: item.target,
          reason: item.reason || undefined,
          extra: item.extra || undefined
        }))
      const res = await handleModerationCaseApi({
        id: handleForm.id,
        status: handleForm.status,
        handleRemark: handleForm.handleRemark || undefined,
        actions: actions.length ? actions : undefined
      })
      submitting.value = false
      if (res.code === 0) {
        ElMessage.success("已提交处置")
        handleVisible.value = false
        fetchList()
      } else {
        ElMessage.error(res.msg || "处置失败")
      }
    }

    const quickControl = async (action: string) => {
      const userId = context.value?.targetUser?.userId
      if (!userId) return
      const verb = action === ControlAction.BAN_USER ? "封禁" : "解封"
      await ElMessageBox.confirm(`确认${verb}用户 ${userId}？`, `${verb}用户`, { type: "warning" })
      const res = await executeUserControlApi({
        userId,
        action,
        reason: context.value?.case.caseNo ? `工单 ${context.value.case.caseNo}` : undefined,
        caseId: context.value?.case.id
      })
      if (res.code === 0) {
        ElMessage.success(`已${verb}`)
      } else {
        ElMessage.error(res.msg || `${verb}失败`)
      }
    }

    const goUser = (userId: string) => {
      if (userId) router.push(`/user/profile/${userId}`)
    }

    const openCreate = () => {
      createForm.targetType = CaseTargetType.USER
      createForm.targetId = ""
      createForm.title = ""
      createForm.description = ""
      createForm.priority = 1
      createVisible.value = true
    }

    const submitCreate = async () => {
      if (!createFormRef.value) return
      await createFormRef.value.validate()
      submitting.value = true
      const res = await createModerationCaseApi({
        targetType: createForm.targetType,
        targetId: createForm.targetId,
        title: createForm.title,
        description: createForm.description || undefined,
        priority: createForm.priority
      })
      submitting.value = false
      if (res.code === 0) {
        ElMessage.success(`工单 ${res.result.caseNo} 已创建`)
        createVisible.value = false
        handleSearch()
      } else {
        ElMessage.error(res.msg || "创建失败")
      }
    }

    onMounted(fetchList)

    return {
      CaseStatus,
      CaseTargetType,
      ControlAction,
      controlActionOptions,
      loading,
      submitting,
      contextLoading,
      caseList,
      context,
      handleVisible,
      createVisible,
      createFormRef,
      searchForm,
      pagination,
      handleForm,
      createForm,
      createRules,
      sourceLabel,
      statusLabel,
      statusTag,
      targetTypeLabel,
      priorityLabel,
      priorityTag,
      optPlaceholder,
      handleSearch,
      handleReset,
      onPageChange,
      openHandle,
      addAction,
      removeAction,
      submitHandle,
      quickControl,
      goUser,
      openCreate,
      submitCreate
    }
  }
})
</script>

<style lang="less" scoped>
.safety-cases {
  padding: 20px;

  &__header { margin-bottom: 16px; }
  &__title { margin: 0 0 4px; }
  &__hint { margin: 0; color: #909399; font-size: 13px; }
  &__form { margin-bottom: 12px; }
  &__cell { display: flex; flex-direction: column; line-height: 1.5; }
  &__sub { color: #909399; font-size: 12px; }
  &__pagination { margin-top: 16px; justify-content: flex-end; }
  &__drawer { min-height: 200px; }
  &__block { margin-top: 20px; }
  &__block h4 { margin: 0 0 10px; font-size: 14px; }
  &__count { color: #909399; font-weight: 400; }
  &__inline { margin-top: 10px; display: flex; gap: 8px; }
  &__actions { display: flex; flex-direction: column; gap: 8px; width: 100%; }
  &__action { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
}
</style>
