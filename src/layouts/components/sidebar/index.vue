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
  <div class="sidebar">
    <div class="logo-container">
      <router-link to="/" class="logo-link">
        <div class="logo-content">
          <img src="@/assets/images/common/logo.png" alt="logo" class="logo-img" />
          <span v-show="!appStore.sidebarCollapsed" class="logo-text">海狸IM</span>
        </div>
      </router-link>
    </div>

    <el-scrollbar>
      <el-menu
        :default-active="activeMenu"
        :collapse="appStore.sidebarCollapsed"
        mode="vertical"
        background-color="var(--bm-sidebar-bg)"
        text-color="var(--bm-sidebar-text)"
        active-text-color="var(--bm-color-primary)"
      >
        <template v-for="group in menuGroups" :key="group.id">
          <el-sub-menu v-if="group.children.length > 1" :index="group.id">
            <template #title>
              <el-icon><component :is="group.icon" /></el-icon>
              <span>{{ group.title }}</span>
            </template>
            <el-menu-item
              v-for="page in group.children"
              :key="page.id"
              :index="page.path"
              @click="handleMenuClick(page.path)"
            >
              <el-icon v-if="page.icon"><component :is="page.icon" /></el-icon>
              <span>{{ page.title }}</span>
            </el-menu-item>
          </el-sub-menu>

          <el-menu-item
            v-else
            :index="firstPath(group)"
            @click="handleMenuClick(firstPath(group))"
          >
            <el-icon><component :is="group.icon" /></el-icon>
            <span>{{ group.title }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script lang="ts">
import { useRoute, useRouter } from "vue-router"
import type { AppDomainId } from "@/config/routes"
import { appDomains, appRoutes } from "@/config/routes"
import { useAppStore } from "@/pinia/app/app"

interface SidebarPage {
  id: string
  path: string
  title: string
  icon?: string
}

interface SidebarGroup {
  id: AppDomainId
  title: string
  icon: string
  children: SidebarPage[]
}

export default defineComponent({
  name: "Sidebar",
  setup() {
    const route = useRoute()
    const router = useRouter()
    const appStore = useAppStore()

    // 一级=业务域，二级=页面；隐藏详情页不进菜单。
    const menuGroups = computed<SidebarGroup[]>(() =>
      appDomains
        .map((domain) => ({
          id: domain.id,
          title: domain.title,
          icon: domain.icon,
          children: appRoutes
            .filter((item) => item.domain === domain.id && !item.hidden)
            .map((item) => ({
              id: item.id,
              path: item.path,
              title: item.title,
              icon: item.icon
            }))
        }))
        .filter((group) => group.children.length > 0)
    )

    const activeMenu = computed(() => {
      if (typeof route.meta.activeMenu === "string") {
        return route.meta.activeMenu
      }
      return route.path
    })

    const firstPath = (group: SidebarGroup): string => group.children[0]?.path ?? ""

    const handleMenuClick = (path: string): void => {
      if (path) {
        void router.push(path)
      }
    }

    return {
      appStore,
      menuGroups,
      activeMenu,
      firstPath,
      handleMenuClick
    }
  }
})
</script>

<style lang="less" scoped>
.sidebar {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--bm-sidebar-bg);

  .logo-container {
    height: 60px;
    padding: var(--bm-space-3) var(--bm-space-4);
    border-bottom: 1px solid var(--bm-border);
    box-sizing: border-box;

    .logo-link {
      display: block;
      height: 100%;
      text-decoration: none;

      .logo-content {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        height: 100%;

        .logo-img {
          width: 28px;
          height: 28px;
          margin-right: var(--bm-space-2);
          border-radius: var(--bm-radius-control);
          background: transparent;
          object-fit: cover;
        }

        .logo-text {
          font-size: 16px;
          font-weight: 600;
          letter-spacing: 0.2px;
          color: var(--bm-text-1);
          white-space: nowrap;
        }
      }
    }

    .logo-link:hover {
      .logo-content {
        opacity: 0.8;
      }
    }
  }

  .el-scrollbar {
    flex: 1;
    padding: var(--bm-space-2) var(--bm-space-2) 0;
    box-sizing: border-box;
  }

  .el-menu {
    border: none;
    width: 100%;

    :deep(.el-icon) {
      margin-right: var(--bm-space-2);
      width: 16px;
      height: 16px;
    }

    :deep(.el-menu-item),
    :deep(.el-sub-menu__title) {
      height: var(--bm-row-h);
      line-height: var(--bm-row-h);
      margin-bottom: var(--bm-space-1);
      border-radius: var(--bm-radius-control);
      color: var(--bm-sidebar-text);
    }

    :deep(.el-menu > .el-sub-menu > .el-sub-menu__title) {
      font-weight: 500;
      color: var(--bm-text-1);
    }

    :deep(.el-menu-item:hover),
    :deep(.el-sub-menu__title:hover) {
      background-color: var(--bm-sidebar-hover) !important;
      color: var(--bm-text-1) !important;
    }

    :deep(.el-menu-item.is-active),
    :deep(.el-sub-menu .el-menu-item.is-active) {
      background-color: var(--bm-sidebar-active-bg) !important;
      color: var(--bm-color-primary) !important;
      font-weight: 500;
    }

    :deep(.el-menu-item.is-active::before) {
      display: none;
    }

    :deep(.el-menu-item.is-active .el-icon),
    :deep(.el-sub-menu .el-menu-item.is-active .el-icon) {
      color: var(--bm-color-primary) !important;
    }

    :deep(.el-sub-menu .el-menu-item) {
      padding-left: calc(var(--bm-space-4) + var(--bm-space-4)) !important;
    }
  }
}
</style>
