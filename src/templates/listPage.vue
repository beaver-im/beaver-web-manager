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
  <div class="list-page">
    <el-card class="list-page__card" shadow="never">
      <template #header>
        <div class="list-page__head">
          <div class="list-page__head-left">
            <span class="list-page__title">{{ title }}</span>
            <span v-if="description" class="list-page__desc">{{ description }}</span>
            <slot name="header-extra" />
          </div>
          <slot name="header-actions" />
        </div>
      </template>

      <div v-if="searchFields.length" class="list-page__search">
        <el-form :model="searchModel" inline @submit.prevent>
          <el-form-item v-for="field in searchFields" :key="field.key" :label="field.label">
            <el-select
              v-if="field.type === 'select'"
              v-model="searchModel[field.key]"
              :placeholder="field.placeholder || `请选择${field.label}`"
              :style="{ width: `${field.width || 140}px` }"
              clearable
            >
              <el-option
                v-for="option in field.options || []"
                :key="String(option.value)"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
            <el-input
              v-else
              v-model="searchModel[field.key]"
              :placeholder="field.placeholder || `请输入${field.label}`"
              :style="{ width: `${field.width || 180}px` }"
              clearable
              @keyup.enter="$emit('search')"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="$emit('search')">搜索</el-button>
            <el-button @click="$emit('reset')">重置</el-button>
            <slot name="search-extra" />
          </el-form-item>
        </el-form>
      </div>

      <div v-if="$slots.toolbar || selectedCount > 0" class="list-page__toolbar">
        <slot name="toolbar" :selected-count="selectedCount" />
      </div>

      <div v-if="error" class="list-page__error">
        <slot name="error" :message="error">
          <el-alert type="error" :title="error" show-icon :closable="false">
            <template #default>
              <el-button link type="primary" @click="$emit('retry')">重试</el-button>
            </template>
          </el-alert>
        </slot>
      </div>

      <el-table
        v-loading="loading"
        :data="rows"
        :row-key="rowKey"
        border
        stripe
        style="width: 100%"
        @selection-change="onSelectionChange"
      >
        <el-table-column
          v-for="column in columns"
          :key="column.prop || column.slot || column.type"
          :type="column.type"
          :prop="column.prop"
          :label="column.label"
          :width="column.width"
          :min-width="column.minWidth"
          :fixed="column.fixed"
          :align="column.align"
          :show-overflow-tooltip="column.showOverflowTooltip"
        >
          <template v-if="column.type !== 'selection'" #default="scope">
            <slot :name="`cell-${column.slot || column.prop}`" v-bind="scope">
              {{ column.prop ? scope.row[column.prop] : "" }}
            </slot>
          </template>
        </el-table-column>

        <template #empty>
          <slot name="empty">
            <el-empty description="暂无数据" />
          </slot>
        </template>
      </el-table>

      <div class="list-page__pagination">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          :page-sizes="pageSizes"
          :current-page="page"
          :page-size="pageSize"
          @size-change="onSizeChange"
          @current-change="onCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import type { IListColumn, ISearchField } from "./listPage.types"

/**
 * 通用列表页模板：标题 / 搜索 schema / 表格 columns / 工具栏 / 批量动作 /
 * 分页 / 空态 / 加载态 / 错误态。
 * 业务页只提供数据与事件，不再各写一套分页和状态分支。
 */

withDefaults(
  defineProps<{
    title: string
    description?: string
    searchFields?: ISearchField[]
    searchModel: Record<string, any>
    columns: IListColumn[]
    rows: any[]
    loading?: boolean
    error?: string
    total: number
    page: number
    pageSize: number
    pageSizes?: number[]
    selectedCount?: number
    rowKey?: string
  }>(),
  {
    description: "",
    searchFields: () => [],
    loading: false,
    error: "",
    pageSizes: () => [10, 20, 50, 100],
    selectedCount: 0,
    rowKey: "id"
  }
)

const emit = defineEmits<{
  search: []
  reset: []
  retry: []
  "selection-change": [rows: any[]]
  "update:page": [page: number]
  "update:pageSize": [size: number]
}>()

defineSlots<{
  "header-extra"?: () => any
  "header-actions"?: () => any
  "search-extra"?: () => any
  toolbar?: (props: { selectedCount: number }) => any
  empty?: () => any
  error?: (props: { message: string }) => any
  [key: `cell-${string}`]: (props: { row: any; column: any; $index: number }) => any
}>()

const onSelectionChange = (rows: any[]): void => emit("selection-change", rows)
const onSizeChange = (size: number): void => emit("update:pageSize", size)
const onCurrentChange = (page: number): void => emit("update:page", page)
</script>

<style lang="less" scoped>
.list-page {
  height: 100%;
  overflow-y: auto;
}

.list-page__card {
  min-height: 100%;
  box-sizing: border-box;
}

.list-page__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.list-page__head-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.list-page__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.list-page__desc {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.list-page__search {
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.list-page__toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

/* 业务页用 v-if 控制工具栏内容时，空壳不再占位 */
.list-page__toolbar:empty {
  display: none;
}

.list-page__error {
  margin-bottom: 12px;
}

.list-page__pagination {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
}
</style>
