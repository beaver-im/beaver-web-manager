/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-manager
 * https://github.com/beaver-im/beaver-web-manager
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * beaver-manager-header-v1
 */

import type { Component } from "vue"
import { createRouter, createWebHashHistory } from "vue-router"
import type { RouteRecordRaw } from "vue-router"
import { getDomainTitle, appRoutes } from "@/config/routes"
import { useUserStore } from "@/pinia/user/user"

/** 由唯一配置派生业务路由：全部作为布局的 children，保持原有 URL。 */
const layoutRoutes: RouteRecordRaw[] = appRoutes.map((item) => {
  const meta: Record<string, unknown> = {
    domain: item.domain,
    title: item.title,
    breadcrumb: item.breadcrumb ?? [getDomainTitle(item.domain), item.title]
  }
  if (item.activeMenu) {
    meta.activeMenu = item.activeMenu
  }

  return {
    path: item.path.replace(/^\//, ""),
    name: item.id,
    component: item.component as unknown as Component,
    meta
  }
})

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: "/",
      component: () => import("@/layouts/index.vue"),
      redirect: "/workspace/operations",
      children: layoutRoutes
    },
    {
      path: "/login",
      name: "登录",
      component: () => import("@/pages/common/login/index.vue")
    },
    {
      path: "/redirect/:path(.*)",
      name: "重定向",
      component: () => import("@/pages/common/redirect/index.vue")
    },
    {
      path: "/error/404",
      name: "404",
      component: () => import("@/pages/common/error/notFound.vue")
    },
    {
      path: "/:pathMatch(.*)*",
      redirect: "/error/404"
    }
  ]
})

router.beforeEach((to, _from, next) => {
  const userStore = useUserStore()
  if (to.path === "/login") {
    next()
    return
  }
  if (!userStore.isLoggedIn) {
    next("/login")
    return
  }
  next()
})

export default router
