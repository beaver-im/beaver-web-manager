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
  <el-dialog
    v-model="dialogVisible"
    width="560px"
    :show-footer="false"
    class="command-dialog"
    append-to-body
  >
    <template #header>
      <el-input
        ref="inputRef"
        v-model="query"
        placeholder="搜索页面、用户…，输入 Ctrl+K 关闭"
        clearable
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter.prevent="execute()"
      />
    </template>

    <div class="command-body">
      <div class="result-group-title">{{ normalizedQuery ? "搜索结果" : "最近访问" }}</div>

      <div
        v-for="(item, index) in displayItems"
        :key="item.id"
        class="result-item"
        :class="{ 'is-selected': index === selectedIndex }"
        @mouseenter="selectedIndex = index"
        @click="selectItem(item)"
      >
        <el-icon class="result-icon"><component :is="item.icon" /></el-icon>
        <span class="result-label">{{ item.label }}</span>
        <span class="result-hint">{{ item.hint }}</span>
      </div>

      <div v-if="!displayItems.length" class="empty-hint">
        {{ normalizedQuery ? "没有找到匹配结果" : "暂无最近访问，先去访问一个页面吧" }}
      </div>
      <div v-if="hasMore" class="more-hint">还有更多结果，继续输入</div>

      <div class="keyboard-hint">
        <span>↑ ↓ 选择</span>
        <span>Enter 打开</span>
        <span>Esc 关闭</span>
      </div>
    </div>
  </el-dialog>
</template>

<script lang="ts">
import { debounce } from "lodash-es"
import { getUserListApi } from "@/api/user"
import { appRoutes, getDomainTitle, recentVisitsKey } from "@/config/routes"

interface PaletteItem {
  id: string
  label: string
  hint: string
  path: string
  icon: string
}

export default defineComponent({
  name: "CommandPalette",
  props: {
    modelValue: {
      type: Boolean,
      default: false
    }
  },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    const router = useRouter()
    const query = ref("")
    const selectedIndex = ref(0)
    const inputRef = ref<{ focus: () => void } | null>(null)
    const userResults = ref<PaletteItem[]>([])
    const recentItems = ref<PaletteItem[]>([])
    // 防止旧请求覆盖新输入的结果。
    let requestVersion = 0

    const dialogVisible = computed({
      get: () => props.modelValue,
      set: (value: boolean) => emit("update:modelValue", value)
    })

    const normalizedQuery = computed(() => query.value.trim().toLowerCase())

    /** 本地索引：标题 + 关键词 + 所属域标题，大小写不敏感 includes 匹配。 */
    const pageResults = computed<PaletteItem[]>(() => {
      const keyword = normalizedQuery.value
      if (!keyword) {
        return []
      }
      return appRoutes
        .filter((route) => !route.hidden)
        .filter((route) => {
          const haystack = [route.title, ...(route.keywords ?? []), getDomainTitle(route.domain)]
            .join(" ")
            .toLowerCase()
          return haystack.includes(keyword)
        })
        .map((route) => ({
          id: `page:${route.id}`,
          label: `${getDomainTitle(route.domain)} / ${route.title}`,
          hint: "页面",
          path: route.path,
          icon: "Document"
        }))
    })

    const totalMatches = computed(() => pageResults.value.length + userResults.value.length)
    const searchResults = computed<PaletteItem[]>(() =>
      [...pageResults.value, ...userResults.value].slice(0, 10)
    )
    const hasMore = computed(() => normalizedQuery.value.length > 0 && totalMatches.value > 10)
    const displayItems = computed<PaletteItem[]>(() =>
      normalizedQuery.value ? searchResults.value : recentItems.value
    )

    /** 读取布局写入的最近访问记录。 */
    const loadRecent = (): void => {
      try {
        const raw = localStorage.getItem(recentVisitsKey)
        const parsed: unknown = raw ? JSON.parse(raw) : []
        const paths = Array.isArray(parsed)
          ? parsed.filter((value): value is string => typeof value === "string")
          : []
        recentItems.value = paths.map((path) => {
          const route = appRoutes.find((item) => item.path === path)
          return route
            ? {
                id: `recent:${route.id}`,
                label: `${getDomainTitle(route.domain)} / ${route.title}`,
                hint: "最近访问",
                path: route.path,
                icon: "Clock"
              }
            : {
                id: `recent:${path}`,
                label: path,
                hint: "最近访问",
                path,
                icon: "Clock"
              }
        })
      } catch {
        recentItems.value = []
      }
    }

    /** 实体搜索失败静默忽略，不影响页面结果。 */
    const fetchUsers = async (keyword: string): Promise<void> => {
      const version = ++requestVersion
      try {
        const res = await getUserListApi({ keyword, page: 1, pageSize: 5 })
        if (version !== requestVersion) {
          return
        }
        if (res.code !== 0) {
          userResults.value = []
          return
        }
        userResults.value = (res.result?.list ?? []).map((user) => ({
          id: `user:${user.id}`,
          label: `用户：${user.nickName}（${user.email}）`,
          hint: "用户",
          path: `/user/profile/${user.id}`,
          icon: "User"
        }))
      } catch {
        if (version === requestVersion) {
          userResults.value = []
        }
      }
    }

    const debouncedFetchUsers = debounce((keyword: string) => {
      void fetchUsers(keyword)
    }, 300)

    watch(query, (value) => {
      selectedIndex.value = 0
      const trimmed = value.trim()
      if (trimmed.length >= 2) {
        debouncedFetchUsers(trimmed)
      } else {
        requestVersion += 1
        debouncedFetchUsers.cancel()
        userResults.value = []
      }
    })

    watch(
      () => props.modelValue,
      (open) => {
        if (!open) {
          return
        }
        query.value = ""
        selectedIndex.value = 0
        userResults.value = []
        requestVersion += 1
        debouncedFetchUsers.cancel()
        loadRecent()
        void nextTick(() => inputRef.value?.focus())
      }
    )

    const move = (delta: number): void => {
      const count = displayItems.value.length
      if (count === 0) {
        return
      }
      selectedIndex.value = (selectedIndex.value + delta + count) % count
    }

    const selectItem = (item: PaletteItem): void => {
      dialogVisible.value = false
      void router.push(item.path)
    }

    const execute = (): void => {
      const item = displayItems.value[selectedIndex.value]
      if (item) {
        selectItem(item)
      }
    }

    onUnmounted(() => {
      debouncedFetchUsers.cancel()
    })

    return {
      dialogVisible,
      query,
      inputRef,
      normalizedQuery,
      displayItems,
      hasMore,
      selectedIndex,
      move,
      selectItem,
      execute
    }
  }
})
</script>

<style lang="less" scoped>
.command-dialog {
  :deep(.el-dialog__header) {
    padding: var(--bm-space-4);
    margin-right: 0;
    border-bottom: 1px solid var(--bm-border);
  }

  :deep(.el-dialog__body) {
    padding: var(--bm-space-2) var(--bm-space-3) var(--bm-space-3);
  }

  .result-group-title {
    padding: var(--bm-space-2) var(--bm-space-2) var(--bm-space-1);
    font-size: 12px;
    font-weight: 500;
    color: var(--bm-text-3);
  }

  .result-item {
    display: flex;
    align-items: center;
    gap: var(--bm-space-3);
    height: var(--bm-row-h);
    padding: 0 var(--bm-space-3);
    border-radius: var(--bm-radius-control);
    cursor: pointer;
    color: var(--bm-text-1);
    transition: background-color 0.15s;

    &:hover {
      background-color: var(--bm-fill);
    }

    &.is-selected {
      background-color: var(--bm-sidebar-active-bg);
      color: var(--bm-color-primary);

      .result-icon,
      .result-hint {
        color: var(--bm-color-primary);
      }
    }

    .result-icon {
      color: var(--bm-text-3);
      flex-shrink: 0;
      font-size: 16px;
    }

    .result-label {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 14px;
    }

    .result-hint {
      flex-shrink: 0;
      font-size: 12px;
      color: var(--bm-text-3);
    }
  }

  .empty-hint,
  .more-hint {
    padding: var(--bm-space-4);
    text-align: center;
    font-size: 13px;
    color: var(--bm-text-3);
  }

  .keyboard-hint {
    display: flex;
    gap: var(--bm-space-4);
    padding: var(--bm-space-3) var(--bm-space-2) var(--bm-space-1);
    margin-top: var(--bm-space-1);
    border-top: 1px solid var(--bm-border);
    font-size: 12px;
    color: var(--bm-text-3);
  }
}
</style>
