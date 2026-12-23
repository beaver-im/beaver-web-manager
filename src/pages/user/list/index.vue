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
    title="用户"
    description="IM 账号、机器人账号与管理员创建的账号统一在此检索"
    :search-fields="searchFields"
    :search-model="searchForm"
    :columns="columns"
    :rows="userList"
    :loading="loading"
    :error="errorText"
    :total="pagination.total"
    :page="pagination.page"
    :page-size="pagination.pageSize"
    :selected-count="selectedUserIds.length"
    row-key="id"
    @search="handleSearch"
    @reset="handleReset"
    @retry="fetchUserList"
    @selection-change="handleSelectionChange"
    @update:page="handleCurrentChange"
    @update:page-size="handleSizeChange"
  >
    <template #header-extra>
      <el-tag type="info" size="small">共 {{ pagination.total }} 条</el-tag>
    </template>

    <template #header-actions>
      <el-button type="primary" @click="openCreate">
        <el-icon><Plus /></el-icon>新增用户
      </el-button>
    </template>

    <template #search-extra>
      <el-button link type="primary" @click="filterBanned">只看已禁用</el-button>
    </template>

    <template #toolbar="{ selectedCount }">
      <template v-if="selectedCount > 0">
        <span class="user-list__selected">已选 {{ selectedCount }} 项</span>
        <el-button size="small" @click="askBatchStatus(1)">批量启用</el-button>
        <el-button size="small" @click="askBatchStatus(2)">批量禁用</el-button>
        <el-button size="small" type="danger" plain @click="askBatchDelete">批量删除</el-button>
      </template>
    </template>

    <template #cell-avatar="{ row }">
      <el-avatar :size="32" :src="row.avatar || undefined">
        {{ (row.nickName || "?").slice(0, 1) }}
      </el-avatar>
    </template>

    <template #cell-userType="{ row }">
      <el-tag :type="getUserTypeTag(row.userType)" size="small" plain>
        {{ getUserTypeText(row.userType) }}
      </el-tag>
    </template>

    <template #cell-status="{ row }">
      <el-tag :type="getStatusType(row.status)" size="small">
        {{ getStatusText(row.status) }}
      </el-tag>
    </template>

    <template #cell-source="{ row }">
      <el-tag :type="getSourceType(row.source)" size="small" plain>
        {{ getSourceText(row.source) }}
      </el-tag>
    </template>

    <template #cell-actions="{ row }">
      <div class="user-list__actions">
        <el-button link type="primary" @click="openUserProfile(row.id)">用户 360</el-button>
        <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
        <el-dropdown trigger="click" @command="onRowCommand($event, row)">
          <el-button link type="primary">
            更多<el-icon class="user-list__caret"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="reset-password">重置密码</el-dropdown-item>
              <el-dropdown-item command="delete" divided>删除用户</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </template>

    <template #empty>
      <el-empty description="没有符合条件的用户">
        <el-button @click="handleReset">清空筛选</el-button>
      </el-empty>
    </template>
  </list-page>

  <!-- 创建 / 编辑用户 -->
  <el-dialog
    v-model="showCreateDialog"
    :title="isEdit ? '编辑用户' : '新增用户'"
    width="560px"
    :close-on-click-modal="false"
  >
    <el-form ref="userFormRef" :model="userForm" :rules="userFormRules" label-width="90px">
      <el-form-item label="昵称" prop="nickName">
        <el-input v-model="userForm.nickName" placeholder="请输入昵称" />
      </el-form-item>
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="userForm.email" placeholder="请输入邮箱" />
      </el-form-item>
      <el-form-item v-if="!isEdit" label="密码" prop="password">
        <el-input v-model="userForm.password" type="password" show-password placeholder="请输入密码" />
      </el-form-item>
      <el-form-item label="个性签名" prop="abstract">
        <el-input v-model="userForm.abstract" type="textarea" :rows="3" placeholder="可选" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="userForm.status">
          <el-radio :value="1">正常</el-radio>
          <el-radio :value="2">禁用</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="showCreateDialog = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">
        {{ isEdit ? "保存" : "创建" }}
      </el-button>
    </template>
  </el-dialog>

  <!-- 重置密码 -->
  <el-dialog
    v-model="showPasswordDialog"
    title="重置密码"
    width="440px"
    :close-on-click-modal="false"
  >
    <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordFormRules" label-width="90px">
      <el-form-item label="新密码" prop="newPassword">
        <el-input
          v-model="passwordForm.newPassword"
          type="password"
          show-password
          placeholder="至少 6 位"
        />
      </el-form-item>
      <el-form-item label="确认密码" prop="confirmPassword">
        <el-input
          v-model="passwordForm.confirmPassword"
          type="password"
          show-password
          placeholder="再输入一次"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="showPasswordDialog = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handlePasswordSubmit">确定</el-button>
    </template>
  </el-dialog>

  <!-- 危险操作统一走同一个确认框 -->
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
import type { FormInstance } from "element-plus"
import type { IUserInfo } from "@/types/api/user"
import type { IListColumn, ISearchField } from "@/templates/listPage.types"

import { MD5 } from "crypto-js"
import { ElMessage } from "element-plus"
import { ArrowDown, Plus } from "@element-plus/icons-vue"
import {
  batchDeleteUsersApi,
  batchUpdateUserStatusApi,
  createUserApi,
  deleteUserApi,
  getUserListApi,
  resetUserPasswordApi,
  updateUserApi
} from "@/api/user"
import ListPage from "@/templates/listPage.vue"
import ConfirmDanger from "@/components/confirmDanger/index.vue"

export default defineComponent({
  name: "UserList",
  components: { ListPage, ConfirmDanger, Plus, ArrowDown },
  setup() {
    const router = useRouter()
    const route = useRoute()
    const loading = ref(false)
    const submitting = ref(false)
    const errorText = ref("")
    const userList = ref<IUserInfo[]>([])
    const selectedUserIds = ref<string[]>([])

    const searchForm = reactive({
      keyword: "",
      email: "",
      status: undefined as number | undefined,
      source: undefined as number | undefined,
      userType: undefined as number | undefined
    })

    const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

    const searchFields: ISearchField[] = [
      { key: "keyword", label: "关键词", placeholder: "昵称 / 邮箱 / 手机号", width: 200 },
      { key: "email", label: "邮箱", placeholder: "精确匹配", width: 190 },
      {
        key: "status",
        label: "状态",
        type: "select",
        width: 120,
        options: [
          { label: "正常", value: 1 },
          { label: "禁用", value: 2 }
        ]
      },
      {
        key: "userType",
        label: "类型",
        type: "select",
        width: 130,
        options: [
          { label: "普通用户", value: 1 },
          { label: "推送机器人", value: 2 },
          { label: "智能机器人", value: 3 }
        ]
      },
      {
        key: "source",
        label: "来源",
        type: "select",
        width: 130,
        options: [
          { label: "注册", value: 1 },
          { label: "管理员创建", value: 2 },
          { label: "导入", value: 3 }
        ]
      }
    ]

    const columns: IListColumn[] = [
      { type: "selection", width: 46 },
      { prop: "nickName", label: "昵称", minWidth: 130, showOverflowTooltip: true },
      { prop: "avatar", label: "头像", slot: "avatar", width: 72, align: "center" },
      { prop: "email", label: "邮箱", minWidth: 200, showOverflowTooltip: true },
      { prop: "userType", label: "类型", slot: "userType", width: 110, align: "center" },
      { prop: "status", label: "状态", slot: "status", width: 90, align: "center" },
      { prop: "source", label: "来源", slot: "source", width: 110, align: "center" },
      { prop: "createTime", label: "创建时间", width: 170 },
      {
        prop: "actions",
        label: "操作",
        slot: "actions",
        width: 190,
        fixed: "right",
        align: "center"
      }
    ]

    const showCreateDialog = ref(false)
    const showPasswordDialog = ref(false)
    const isEdit = ref(false)

    const userForm = reactive({
      id: "",
      nickName: "",
      email: "",
      password: "",
      abstract: "",
      status: 1
    })

    const passwordForm = reactive({ userId: "", newPassword: "", confirmPassword: "" })

    const userFormRef = ref<FormInstance | null>(null)
    const passwordFormRef = ref<FormInstance | null>(null)

    const userFormRules = {
      nickName: [{ required: true, message: "请输入昵称", trigger: "blur" }],
      email: [
        { required: true, message: "请输入邮箱", trigger: "blur" },
        { type: "email" as const, message: "邮箱格式不正确", trigger: "blur" }
      ],
      password: [
        { required: true, message: "请输入密码", trigger: "blur" },
        { min: 6, message: "密码至少 6 位", trigger: "blur" }
      ]
    }

    const passwordFormRules = {
      newPassword: [
        { required: true, message: "请输入新密码", trigger: "blur" },
        { min: 6, message: "密码至少 6 位", trigger: "blur" }
      ],
      confirmPassword: [
        { required: true, message: "请确认密码", trigger: "blur" },
        {
          validator: (_rule: any, value: any, callback: any) => {
            if (value !== passwordForm.newPassword) {
              callback(new Error("两次输入的密码不一致"))
            } else {
              callback()
            }
          },
          trigger: "blur"
        }
      ]
    }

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
    const fetchUserList = async () => {
      loading.value = true
      errorText.value = ""
      try {
        const response = await getUserListApi({
          page: pagination.page,
          pageSize: pagination.pageSize,
          keyword: searchForm.keyword || undefined,
          email: searchForm.email || undefined,
          status: searchForm.status,
          source: searchForm.source,
          userType: searchForm.userType
        })
        if (response.code === 0 && response.result) {
          userList.value = response.result.list || []
          pagination.total = response.result.total || 0
        } else {
          errorText.value = response.msg || "获取用户列表失败"
        }
      } catch (err) {
        errorText.value = err instanceof Error ? err.message : "网络异常，请稍后重试"
      } finally {
        loading.value = false
      }
    }

    /* ---------------- 展示映射 ---------------- */
    const getStatusType = (status: number) => (status === 1 ? "success" : "danger")
    const getStatusText = (status: number) => (status === 1 ? "正常" : "禁用")

    const getSourceText = (source: number) => {
      const map: Record<number, string> = { 1: "注册", 2: "管理员创建", 3: "导入" }
      return map[source] || "未知"
    }

    const getSourceType = (source: number) => {
      const map: Record<number, "success" | "warning" | "info" | "danger" | undefined> = {
        1: "info",
        2: "success",
        3: "warning"
      }
      return map[source] || "info"
    }

    const getUserTypeText = (userType: number) => {
      const map: Record<number, string> = { 1: "普通用户", 2: "推送机器人", 3: "智能机器人" }
      return map[userType] || "未知"
    }

    const getUserTypeTag = (userType: number) => {
      const map: Record<number, "success" | "warning" | "info" | "danger" | undefined> = {
        1: "info",
        2: "warning",
        3: "success"
      }
      return map[userType] || "info"
    }

    /* ---------------- 筛选与分页 ---------------- */
    const handleSearch = () => {
      pagination.page = 1
      fetchUserList()
    }

    const handleReset = () => {
      Object.assign(searchForm, {
        keyword: "",
        email: "",
        status: undefined,
        source: undefined,
        userType: undefined
      })
      handleSearch()
    }

    const filterBanned = () => {
      searchForm.status = 2
      handleSearch()
    }

    const handleSelectionChange = (selection: IUserInfo[]) => {
      selectedUserIds.value = selection.map(item => item.id)
    }

    const handleSizeChange = (size: number) => {
      pagination.pageSize = size
      pagination.page = 1
      fetchUserList()
    }

    const handleCurrentChange = (page: number) => {
      pagination.page = page
      fetchUserList()
    }

    /* ---------------- 单行操作 ---------------- */
    const openUserProfile = (userId: string) => {
      router.push(`/user/profile/${userId}`)
    }

    const openCreate = () => {
      resetUserForm()
      showCreateDialog.value = true
    }

    const handleEdit = (row: IUserInfo) => {
      resetUserForm()
      isEdit.value = true
      Object.assign(userForm, {
        id: row.id,
        nickName: row.nickName,
        email: row.email,
        abstract: row.abstract,
        status: row.status,
        password: ""
      })
      showCreateDialog.value = true
    }

    const onRowCommand = (command: string, row: IUserInfo) => {
      if (command === "reset-password") {
        handleResetPassword(row)
      } else if (command === "delete") {
        askDelete(row)
      }
    }

    const askDelete = (row: IUserInfo) => {
      askConfirm(
        {
          action: "删除",
          target: `用户「${row.nickName}」`,
          tip: "账号及其会话关系将被清理，删除后无法恢复。"
        },
        async () => {
          const response = await deleteUserApi(row.id)
          if (response.code === 0) {
            ElMessage.success("删除成功")
            await fetchUserList()
          } else {
            ElMessage.error(response.msg || "删除失败")
          }
        }
      )
    }

    const handleResetPassword = (row: IUserInfo) => {
      resetPasswordForm()
      passwordForm.userId = row.id
      showPasswordDialog.value = true
    }

    /* ---------------- 批量操作 ---------------- */
    const askBatchDelete = () => {
      const count = selectedUserIds.value.length
      if (!count) return
      askConfirm(
        {
          action: "批量删除",
          target: `选中的 ${count} 个用户`,
          tip: "账号及其会话关系将被清理，删除后无法恢复。"
        },
        async () => {
          const response = await batchDeleteUsersApi({ ids: selectedUserIds.value })
          if (response.code === 0) {
            ElMessage.success("批量删除成功")
            await fetchUserList()
          } else {
            ElMessage.error(response.msg || "批量删除失败")
          }
        }
      )
    }

    const askBatchStatus = (status: number) => {
      const count = selectedUserIds.value.length
      if (!count) return
      const label = status === 1 ? "批量启用" : "批量禁用"
      askConfirm(
        {
          action: label,
          target: `选中的 ${count} 个用户`,
          tip: status === 1 ? "启用后账号立即可登录。" : "禁用后账号立即下线且无法登录。",
          danger: status !== 1
        },
        async () => {
          const response = await batchUpdateUserStatusApi({
            ids: selectedUserIds.value,
            status
          })
          if (response.code === 0) {
            ElMessage.success(`${label}成功`)
            await fetchUserList()
          } else {
            ElMessage.error(response.msg || `${label}失败`)
          }
        }
      )
    }

    /* ---------------- 表单提交 ---------------- */
    const handleSubmit = async () => {
      if (!userFormRef.value) return
      await userFormRef.value.validate()
      submitting.value = true
      const formData = {
        nickName: userForm.nickName,
        email: userForm.email,
        abstract: userForm.abstract,
        status: userForm.status,
        ...(isEdit.value ? {} : { password: MD5(userForm.password).toString() })
      }
      const response = isEdit.value
        ? await updateUserApi(userForm.id, formData)
        : await createUserApi({ ...formData, password: formData.password || "" })
      submitting.value = false
      if (response.code === 0) {
        ElMessage.success(isEdit.value ? "更新成功" : "创建成功")
        showCreateDialog.value = false
        await fetchUserList()
      } else {
        ElMessage.error(response.msg || (isEdit.value ? "更新失败" : "创建失败"))
      }
    }

    const handlePasswordSubmit = async () => {
      if (!passwordFormRef.value) return
      await passwordFormRef.value.validate()
      submitting.value = true
      const response = await resetUserPasswordApi({
        userId: passwordForm.userId,
        newPassword: MD5(passwordForm.newPassword).toString()
      })
      submitting.value = false
      if (response.code === 0) {
        ElMessage.success("密码重置成功")
        showPasswordDialog.value = false
      } else {
        ElMessage.error(response.msg || "密码重置失败")
      }
    }

    const resetUserForm = () => {
      Object.assign(userForm, {
        id: "",
        nickName: "",
        email: "",
        password: "",
        abstract: "",
        status: 1
      })
      isEdit.value = false
    }

    const resetPasswordForm = () => {
      Object.assign(passwordForm, { userId: "", newPassword: "", confirmPassword: "" })
    }

    watch(showCreateDialog, val => {
      if (!val) {
        resetUserForm()
        userFormRef.value?.resetFields()
      }
    })

    watch(showPasswordDialog, val => {
      if (!val) {
        resetPasswordForm()
        passwordFormRef.value?.resetFields()
      }
    })

    onMounted(() => {
      const q = route.query.keyword as string
      const qStatus = route.query.status as string
      if (q) searchForm.keyword = q
      if (qStatus) {
        const status = Number.parseInt(qStatus, 10)
        if (!Number.isNaN(status)) searchForm.status = status
      }
      fetchUserList()
    })

    return {
      loading,
      submitting,
      errorText,
      userList,
      selectedUserIds,
      searchForm,
      searchFields,
      columns,
      pagination,
      showCreateDialog,
      showPasswordDialog,
      isEdit,
      userForm,
      passwordForm,
      userFormRef,
      passwordFormRef,
      userFormRules,
      passwordFormRules,
      confirmState,
      fetchUserList,
      getStatusType,
      getStatusText,
      getSourceText,
      getSourceType,
      getUserTypeText,
      getUserTypeTag,
      handleSearch,
      handleReset,
      filterBanned,
      handleSelectionChange,
      handleSizeChange,
      handleCurrentChange,
      openUserProfile,
      openCreate,
      handleEdit,
      onRowCommand,
      askDelete,
      handleResetPassword,
      askBatchDelete,
      askBatchStatus,
      handleSubmit,
      handlePasswordSubmit,
      runConfirm
    }
  }
})
</script>

<style lang="less" scoped>
.user-list__selected {
  font-size: 13px;
  color: var(--bm-text-2);
}

.user-list__actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.user-list__caret {
  margin-left: 2px;
  font-size: 12px;
}
</style>
