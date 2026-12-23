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
  <div class="navigation-bar">
    <div class="left-menu">
      <el-button
        class="collapse-btn"
        text
        :icon="collapseIcon"
        :aria-label="appStore.sidebarCollapsed ? '展开侧栏' : '收起侧栏'"
        @click="appStore.toggleSidebar()"
      />
      <el-breadcrumb separator="/" class="breadcrumb">
        <el-breadcrumb-item v-for="(item, index) in breadcrumb" :key="`${index}-${item}`">
          {{ item }}
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <button class="search-trigger" type="button" @click="openCommand">
      <el-icon><Search /></el-icon>
      <span class="search-text">搜索功能 / 用户…</span>
      <span class="search-key">Ctrl K</span>
    </button>

    <div class="right-menu">
      <el-badge :value="1" :max="99" class="notice-badge">
        <el-button class="notice-btn" text :icon="Bell" aria-label="通知" />
      </el-badge>

      <el-dropdown>
        <div class="user-info">
          <el-avatar :icon="UserFilled" :size="30" />
          <span class="username">{{ userStore.displayName }}</span>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="logout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script lang="ts">
import { Bell, Expand, Fold, Search, UserFilled } from "@element-plus/icons-vue"
import { ElBadge, ElBreadcrumb, ElBreadcrumbItem } from "element-plus"
import { useRoute, useRouter } from "vue-router"
import { useAppStore } from "@/pinia/app/app"
import { useUserStore } from "@/pinia/user/user"

export default defineComponent({
  name: "NavigationBar",
  components: {
    ElBadge,
    ElBreadcrumb,
    ElBreadcrumbItem
  },
  emits: ["open-command"],
  setup(_props, { emit }) {
    const route = useRoute()
    const router = useRouter()
    const appStore = useAppStore()
    const userStore = useUserStore()

    const breadcrumb = computed<string[]>(() => {
      const meta = route.meta
      if (Array.isArray(meta.breadcrumb) && meta.breadcrumb.length > 0) {
        return meta.breadcrumb as string[]
      }
      return typeof meta.title === "string" ? [meta.title] : []
    })

    const collapseIcon = computed(() => (appStore.sidebarCollapsed ? Expand : Fold))

    const openCommand = (): void => {
      emit("open-command")
    }

    const logout = (): void => {
      userStore.logout()
      void router.push("/login")
    }

    return {
      Bell,
      Search,
      UserFilled,
      appStore,
      userStore,
      breadcrumb,
      collapseIcon,
      openCommand,
      logout
    }
  }
})
</script>

<style lang="less" scoped>
.navigation-bar {
  height: 50px;
  padding: 0 var(--bm-space-4);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--bm-space-4);
  background-color: var(--bm-color-white);
  border-bottom: 1px solid var(--bm-border);
  box-sizing: border-box;

  .left-menu {
    display: flex;
    align-items: center;
    gap: var(--bm-space-3);
    min-width: 0;
    flex: 1;

    .collapse-btn {
      flex-shrink: 0;
      font-size: 18px;
      color: var(--bm-text-2);
    }

    .breadcrumb {
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      font-size: 13px;

      :deep(.el-breadcrumb__inner),
      :deep(.el-breadcrumb__separator) {
        color: var(--bm-text-2);
        font-weight: 400;
      }

      :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
        color: var(--bm-text-1);
        font-weight: 500;
      }
    }
  }

  .search-trigger {
    display: flex;
    align-items: center;
    gap: var(--bm-space-2);
    width: 280px;
    max-width: 32vw;
    height: 32px;
    padding: 0 var(--bm-space-3);
    border: 1px solid var(--bm-border);
    border-radius: var(--bm-radius-control);
    background-color: var(--bm-fill);
    color: var(--bm-text-3);
    font-size: 13px;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 1;
    transition: border-color 0.2s, background-color 0.2s;

    &:hover {
      border-color: var(--bm-color-primary-light-5);
      background-color: var(--bm-color-white);
      color: var(--bm-text-2);
    }

    .search-text {
      flex: 1;
      text-align: left;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .search-key {
      flex-shrink: 0;
      padding: 0 var(--bm-space-1);
      border: 1px solid var(--bm-border);
      border-radius: var(--bm-radius-control);
      background-color: var(--bm-color-white);
      font-size: 11px;
      line-height: 18px;
      color: var(--bm-text-3);
    }
  }

  .right-menu {
    display: flex;
    align-items: center;
    gap: var(--bm-space-3);
    flex: 1;
    justify-content: flex-end;

    .notice-badge {
      display: flex;
      align-items: center;
    }

    .notice-btn {
      font-size: 18px;
      color: var(--bm-text-2);
    }

    .user-info {
      display: flex;
      align-items: center;
      cursor: pointer;
      padding: var(--bm-space-1) var(--bm-space-2);
      border-radius: var(--bm-radius-control);
      transition: background-color 0.2s;

      .username {
        margin-left: var(--bm-space-2);
        font-size: 14px;
        color: var(--bm-text-1);
      }
    }

    .user-info:hover {
      background-color: var(--bm-fill);
    }
  }
}
</style>
