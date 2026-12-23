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
  <div class="app-wrapper">
    <div class="sidebar-container" :style="{ width: sidebarWidth }">
      <Sidebar />
    </div>

    <div class="main-container">
      <div class="navbar">
        <NavigationBar @open-command="openCommand" />
      </div>

      <div class="app-main">
        <router-view />
      </div>
    </div>

    <CommandPalette v-model="commandVisible" />
  </div>
</template>

<script lang="ts">
import CommandPalette from "@/layouts/components/commandPalette/index.vue"
import NavigationBar from "@/layouts/components/navigationBar/index.vue"
import Sidebar from "@/layouts/components/sidebar/index.vue"
import { recentVisitsKey } from "@/config/routes"
import { useAppStore } from "@/pinia/app/app"

export default defineComponent({
  name: "Layout",
  components: {
    Sidebar,
    NavigationBar,
    CommandPalette
  },
  setup() {
    const appStore = useAppStore()
    const router = useRouter()
    const commandVisible = ref(false)

    const sidebarWidth = computed(() => (appStore.sidebarCollapsed ? "64px" : "210px"))

    const handleKeydown = (event: KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        commandVisible.value = !commandVisible.value
      }
    }

    const openCommand = (): void => {
      commandVisible.value = true
    }

    // 只注册一次路由钩子，记录最近访问的 6 个非登录页面。
    const removeAfterEach = router.afterEach((to) => {
      if (to.path === "/login") {
        return
      }
      try {
        const raw = localStorage.getItem(recentVisitsKey)
        const parsed: unknown = raw ? JSON.parse(raw) : []
        const previous = Array.isArray(parsed)
          ? parsed.filter((value): value is string => typeof value === "string")
          : []
        localStorage.setItem(
          recentVisitsKey,
          JSON.stringify([to.path, ...previous.filter((path) => path !== to.path)].slice(0, 6))
        )
      } catch {
        localStorage.setItem(recentVisitsKey, JSON.stringify([to.path]))
      }
    })

    onMounted(() => {
      document.addEventListener("keydown", handleKeydown)
    })

    onUnmounted(() => {
      document.removeEventListener("keydown", handleKeydown)
      removeAfterEach()
    })

    return {
      commandVisible,
      sidebarWidth,
      openCommand
    }
  }
})
</script>

<style lang="less" scoped>
.app-wrapper {
  display: flex;
  width: 100%;
  height: 100vh;
  background: var(--bm-fill);

  .sidebar-container {
    flex-shrink: 0;
    background-color: var(--bm-sidebar-bg);
    border-right: 1px solid var(--bm-border);
    transition: width 0.2s;
    z-index: 1000;
  }

  .main-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .navbar {
      height: 50px;
      background-color: var(--bm-color-white);
      border-bottom: 1px solid var(--bm-border);
      box-shadow: var(--bm-shadow-sm);
      position: relative;
      z-index: 999;
    }

    .app-main {
      flex: 1;
      margin: var(--bm-space-4);
      overflow: hidden;
      box-sizing: border-box;
      border: 1px solid var(--bm-border);
      border-radius: var(--bm-radius-md);
      box-shadow: var(--bm-shadow-sm);
      background: var(--bm-color-white);
    }
  }
}
</style>
