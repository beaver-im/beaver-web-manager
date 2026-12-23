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
  <div class="safety-words">
    <div class="safety-words__header">
      <h2 class="safety-words__title">敏感词库</h2>
      <p class="safety-words__hint">命中即按等级处置，停用的词保留记录但不参与匹配。</p>
    </div>

    <el-form :inline="true" class="safety-words__form">
      <el-form-item label="关键词">
        <el-input v-model="searchForm.keyword" placeholder="敏感词" clearable style="width: 180px" />
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="searchForm.isActive" clearable placeholder="全部" style="width: 120px">
          <el-option label="启用" :value="true" />
          <el-option label="停用" :value="false" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="loading" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
        <el-button type="primary" plain @click="openCreate">新增敏感词</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="wordList" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="word" label="敏感词" min-width="160" show-overflow-tooltip />
      <el-table-column prop="category" label="分类" width="130" />
      <el-table-column label="等级" width="90">
        <template #default="{ row }">
          <el-tag :type="levelTag(row.level)" size="small">{{ levelLabel(row.level) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.isActive ? 'success' : 'info'" size="small">
            {{ row.isActive ? "启用" : "停用" }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" min-width="180" show-overflow-tooltip />
      <el-table-column prop="createdAt" label="创建时间" width="170" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button link @click="toggleActive(row)">{{ row.isActive ? "停用" : "启用" }}</el-button>
          <el-button link type="danger" @click="confirmDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      class="safety-words__pagination"
      background
      layout="total, prev, pager, next"
      :total="pagination.total"
      :page-size="pagination.pageSize"
      :current-page="pagination.page"
      @current-change="onPageChange"
    />

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑敏感词' : '新增敏感词'" width="480px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="敏感词" prop="word">
          <el-input v-model="form.word" />
        </el-form-item>
        <el-form-item label="分类">
          <el-input v-model="form.category" placeholder="如：辱骂 / 涉政 / 广告" />
        </el-form-item>
        <el-form-item label="等级">
          <el-select v-model="form.level" style="width: 140px">
            <el-option label="低" :value="SensitiveWordLevel.LOW" />
            <el-option label="中" :value="SensitiveWordLevel.MEDIUM" />
            <el-option label="高" :value="SensitiveWordLevel.HIGH" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import { ElMessage, ElMessageBox } from "element-plus"
import type { ISensitiveWordInfo } from "@/types/api/moderation"
import {
  createSensitiveWordApi,
  deleteSensitiveWordApi,
  getSensitiveWordListApi,
  updateSensitiveWordApi
} from "@/api/moderation"
import { SensitiveWordLevel } from "@/types/api/moderation"

/** el-tag 的 type 只接受这五个字面量 */
type TagType = "success" | "primary" | "warning" | "info" | "danger"

export default defineComponent({
  name: "SafetySensitiveWords",
  setup() {
    const loading = ref(false)
    const submitting = ref(false)
    const wordList = ref<ISensitiveWordInfo[]>([])
    const dialogVisible = ref(false)
    const isEdit = ref(false)
    const formRef = ref<FormInstance>()
    const searchForm = reactive({
      keyword: "",
      isActive: undefined as boolean | undefined
    })
    const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
    const form = reactive({
      id: 0,
      word: "",
      category: "",
      level: SensitiveWordLevel.LOW as number,
      remark: ""
    })
    const rules: FormRules = {
      word: [{ required: true, message: "请填写敏感词", trigger: "blur" }]
    }

    const levelLabel = (level: number) => {
      const map: Record<number, string> = {
        [SensitiveWordLevel.LOW]: "低",
        [SensitiveWordLevel.MEDIUM]: "中",
        [SensitiveWordLevel.HIGH]: "高"
      }
      return map[level] || `${level}`
    }

    const levelTag = (level: number): TagType | undefined => {
      const map: Record<number, TagType> = {
        [SensitiveWordLevel.LOW]: "info",
        [SensitiveWordLevel.MEDIUM]: "warning",
        [SensitiveWordLevel.HIGH]: "danger"
      }
      return map[level]
    }

    const fetchList = async () => {
      loading.value = true
      const res = await getSensitiveWordListApi({
        page: pagination.page,
        pageSize: pagination.pageSize,
        keyword: searchForm.keyword || undefined,
        isActive: searchForm.isActive
      })
      loading.value = false
      if (res.code === 0) {
        wordList.value = res.result.list || []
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
      searchForm.keyword = ""
      searchForm.isActive = undefined
      handleSearch()
    }

    const onPageChange = (page: number) => {
      pagination.page = page
      fetchList()
    }

    const openCreate = () => {
      isEdit.value = false
      Object.assign(form, { id: 0, word: "", category: "", level: SensitiveWordLevel.LOW, remark: "" })
      dialogVisible.value = true
    }

    const openEdit = (row: ISensitiveWordInfo) => {
      isEdit.value = true
      Object.assign(form, {
        id: row.id,
        word: row.word,
        category: row.category,
        level: row.level || SensitiveWordLevel.LOW,
        remark: row.remark
      })
      dialogVisible.value = true
    }

    const submitForm = async () => {
      if (!formRef.value) return
      await formRef.value.validate()
      submitting.value = true
      const res = isEdit.value
        ? await updateSensitiveWordApi({
            id: form.id,
            word: form.word,
            category: form.category || undefined,
            level: form.level,
            remark: form.remark || undefined
          })
        : await createSensitiveWordApi({
            word: form.word,
            category: form.category || undefined,
            level: form.level,
            remark: form.remark || undefined
          })
      submitting.value = false
      if (res.code === 0) {
        ElMessage.success(isEdit.value ? "已更新" : "已新增")
        dialogVisible.value = false
        fetchList()
      } else {
        ElMessage.error(res.msg || "保存失败")
      }
    }

    const toggleActive = async (row: ISensitiveWordInfo) => {
      const res = await updateSensitiveWordApi({ id: row.id, isActive: !row.isActive })
      if (res.code === 0) {
        ElMessage.success(row.isActive ? "已停用" : "已启用")
        fetchList()
      } else {
        ElMessage.error(res.msg || "操作失败")
      }
    }

    const confirmDelete = async (row: ISensitiveWordInfo) => {
      await ElMessageBox.confirm(`确认删除敏感词「${row.word}」？`, "删除敏感词", { type: "warning" })
      const res = await deleteSensitiveWordApi({ id: row.id })
      if (res.code === 0) {
        ElMessage.success("已删除")
        fetchList()
      } else {
        ElMessage.error(res.msg || "删除失败")
      }
    }

    onMounted(fetchList)

    return {
      SensitiveWordLevel,
      loading,
      submitting,
      wordList,
      dialogVisible,
      isEdit,
      formRef,
      searchForm,
      pagination,
      form,
      rules,
      levelLabel,
      levelTag,
      handleSearch,
      handleReset,
      onPageChange,
      openCreate,
      openEdit,
      submitForm,
      toggleActive,
      confirmDelete
    }
  }
})
</script>

<style lang="less" scoped>
.safety-words {
  padding: 20px;

  &__header { margin-bottom: 16px; }
  &__title { margin: 0 0 4px; }
  &__hint { margin: 0; color: #909399; font-size: 13px; }
  &__form { margin-bottom: 12px; }
  &__pagination { margin-top: 16px; justify-content: flex-end; }
}
</style>
