<!--
  Copyright (c) 2024-2026 Beaver IM Team
  SPDX-License-Identifier: Apache-2.0
  Project: beaver-manager
  https://github.com/beaver-im/beaver-web-manager

  场景智能体详情：编排 / 知识源 / 工具 / 设置 四个分区。
  场景是平台固定枚举，这里只配置、不创建，也没有开发者选项（那是开放平台数字伙伴的事）。
  分区用 el-tabs 统一呈现，与 URL ?tab= 双向同步，刷新、分享、后退都停在同一分区。
-->

<template>
  <div class="app-detail">
    <header class="app-detail__head">
      <button class="app-detail__back" type="button" @click="goBack">
        <el-icon><ArrowLeft /></el-icon>返回列表
      </button>

      <div class="app-detail__title-row">
        <h1 class="app-detail__title">{{ title }}</h1>
        <span class="app-detail__scene">{{ scene }}</span>
      </div>
    </header>

    <!-- :key 随场景变化，强制重建分区，避免切场景时残留上一个场景的表单状态 -->
    <el-tabs :key="scene" :model-value="active" class="app-detail__tabs" @tab-change="select">
      <el-tab-pane label="编排" name="orchestration">
        <OrchestrationTab v-if="active === 'orchestration'" :scene="scene" />
      </el-tab-pane>
      <el-tab-pane label="知识源" name="knowledge">
        <KnowledgeTab v-if="active === 'knowledge'" :scene="scene" />
      </el-tab-pane>
      <el-tab-pane label="工具" name="tools">
        <ToolsTab v-if="active === 'tools'" :scene="scene" />
      </el-tab-pane>
      <el-tab-pane label="设置" name="settings">
        <SettingsTab v-if="active === 'settings'" :scene="scene" @saved="loadSceneName" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script lang="ts">
import { ArrowLeft } from "@element-plus/icons-vue"
import { useRoute, useRouter } from "vue-router"
import { getAiAssistantApi } from "@/api/agent"
import OrchestrationTab from "./tabs/orchestrationTab.vue"
import KnowledgeTab from "./tabs/knowledgeTab.vue"
import SettingsTab from "./tabs/settingsTab.vue"
import ToolsTab from "./tabs/toolsTab.vue"

const SCENE_LABELS: Record<string, string> = {
  assistant: "AI 助手",
  chat: "聊天",
  moment: "朋友圈",
  workbench: "工作台"
}

const TAB_KEYS = ["orchestration", "knowledge", "tools", "settings"]

export default defineComponent({
  name: "AgentDetail",
  components: { ArrowLeft, OrchestrationTab, ToolsTab, KnowledgeTab, SettingsTab },
  setup() {
    const route = useRoute()
    const router = useRouter()

    const scene = computed(() => String(route.query.scene || "assistant"))
    const sceneLabel = computed(() => SCENE_LABELS[scene.value] || scene.value)
    /** 设置里可以改名称，标题优先用配置里的名字，没配过才回落到场景固定名 */
    const assistantName = ref("")
    const title = computed(() => assistantName.value || sceneLabel.value)

    const loadSceneName = async () => {
      const res = await getAiAssistantApi({ scene: scene.value })
      assistantName.value = res.code === 0 ? res.result.assistant?.name || "" : ""
    }

    const active = computed(() => {
      const queryTab = String(route.query.tab || "")
      return TAB_KEYS.includes(queryTab) ? queryTab : TAB_KEYS[0]
    })

    const select = (key: string | number) => {
      const name = String(key)
      if (name === active.value) return
      router.replace({ query: { ...route.query, tab: name } })
    }

    const goBack = () => router.push("/agent/apps")

    onMounted(loadSceneName)
    watch(scene, loadSceneName)

    return { scene, sceneLabel, title, loadSceneName, active, select, goBack }
  }
})
</script>

<style lang="less" scoped>
.app-detail {
  padding: 20px;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 12px;

  &__head {
    margin-bottom: 12px;
  }

  &__tabs {
    :deep(.el-tabs__header) {
      margin-bottom: 16px;
    }

    :deep(.el-tabs__nav-wrap::after) {
      height: 1px;
      background-color: var(--el-border-color-lighter);
    }
  }

  &__back {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--el-text-color-secondary);
    font-family: inherit;
    font-size: 13px;
    cursor: pointer;

    &:hover {
      color: var(--el-color-primary);
    }
  }

  &__title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 8px;
  }

  &__title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--el-text-color-primary);
  }

  &__scene {
    padding: 1px 8px;
    border-radius: 999px;
    background: var(--el-fill-color);
    font-family: ui-monospace, monospace;
    font-size: 11px;
    line-height: 18px;
    color: var(--el-text-color-secondary);
  }

  &__tabs {
    :deep(.el-tabs__content) {
      padding-top: 4px;
    }
  }
}
</style>
