<!--
  Copyright (c) 2024-2026 Beaver IM Team
  SPDX-License-Identifier: Apache-2.0
  Project: beaver-manager
  https://github.com/beaver-im/beaver-web-manager

  编排分区：提示词 / 变量 / 对话开场 三张分区卡片。
  保存策略与其他分区一致：底部动作条「保存」按钮显式落库，不再静默自动保存。
  编排唯一真相源是 Agent.config_detail（type=1 prompt），内部键 snake_case 原样透传。
  模型与工具/MCP 绑定不属于 Agent 编排，已从此页移除。
-->

<template>
  <div v-loading="loading">
    <FormCard title="提示词" desc="定义这个场景的智能体是谁、怎么回答。用双花括号包裹变量名即可引用下方变量。">
      <template v-if="variableOptions.length" #extra>
        <el-dropdown trigger="click" @command="insertVariable">
          <el-button size="small">插入变量</el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="item in variableOptions" :key="item.name" :command="item.name">
                {{ item.label || item.name }}（{{ varToken(item.name) }}）
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </template>

      <el-input
        v-model="form.systemPrompt"
        type="textarea"
        :rows="12"
        maxlength="8000"
        show-word-limit
        placeholder="例如：你是售后助手，先确认订单号，再给出可执行的解决方案。"
      />
    </FormCard>

    <FormCard title="变量" desc="用户开始对话前填写的字段，值会替换提示词里的同名占位符。">
      <template #extra>
        <el-button size="small" @click="addVariable">
          <el-icon><Plus /></el-icon>添加变量
        </el-button>
      </template>

      <div class="ds-editor">
        <div class="ds-editor__head">
          <span>共 {{ vars.length }} 个变量</span>
        </div>

        <p v-if="!vars.length" class="orch-empty">还没有变量。纯对话型智能体可以不配置。</p>

        <div v-else class="var-list">
          <div v-for="(row, index) in vars" :key="index" class="var-row">
            <div class="var-cell var-cell--name">
              <span class="var-cell__label">变量名</span>
              <el-input v-model="row.name" placeholder="order_id" maxlength="64" />
            </div>
            <div class="var-cell var-cell--label">
              <span class="var-cell__label">展示标签</span>
              <el-input v-model="row.label" placeholder="订单号" maxlength="128" />
            </div>
            <div class="var-cell var-cell--type">
              <span class="var-cell__label">类型</span>
              <el-select v-model="row.type">
                <el-option label="单行文本" value="text" />
                <el-option label="多行文本" value="textarea" />
                <el-option label="下拉" value="select" />
              </el-select>
            </div>
            <div class="var-cell var-cell--default">
              <span class="var-cell__label">默认值</span>
              <el-input v-model="row.default" placeholder="可选" maxlength="512" />
            </div>
            <div class="var-cell var-cell--required">
              <span class="var-cell__label">必填</span>
              <el-switch v-model="row.required" />
            </div>
            <el-button class="var-row__remove" link type="danger" @click="removeVariable(index)">
              删除
            </el-button>

            <div v-if="row.type === 'select'" class="var-row__options">
              <span class="var-cell__label">下拉选项</span>
              <IdTagsEditor v-model="row.options" placeholder="输入一个选项后按回车" />
            </div>
          </div>
        </div>
      </div>
    </FormCard>

    <FormCard title="对话开场" desc="用户进入会话时看到的第一句话与可点击的引导问题。">
      <el-form label-width="96px" @submit.prevent>
        <el-form-item label="开场白">
          <el-input
            v-model="form.openingMessage"
            type="textarea"
            :rows="3"
            maxlength="2000"
            show-word-limit
            placeholder="可选，留空则不主动开口"
          />
        </el-form-item>
        <el-form-item label="开场问题">
          <IdTagsEditor
            v-model="openingQuestions"
            placeholder="输入一个引导问题后按回车"
            hint="用户进入会话时可一键发送这些问题；留空表示不展示。"
          />
        </el-form-item>
      </el-form>
    </FormCard>

    <!-- 底部动作条：四个分区统一显式保存 -->
    <div class="orch-actions">
      <span v-if="dirty" class="orch-actions__hint">有未保存的改动</span>
      <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
    </div>
  </div>
</template>

<script lang="ts">
import type { IAgentInfo, IAgentConfigDetail } from "@/types/api/agent"
import { Plus } from "@element-plus/icons-vue"
import { ElMessage } from "element-plus"
import {
  createAgentApi,
  getAgentListApi,
  updateAgentApi
} from "@/api/agent"
import FormCard from "../../components/formCard.vue"
import IdTagsEditor from "../../components/idTagsEditor.vue"
import {
  buildPromptDetail,
  openingQuestionsOf,
  varsOf,
  type IPromptVariable
} from "./shared"

export default defineComponent({
  name: "OrchestrationTab",
  components: { Plus, FormCard, IdTagsEditor },
  props: {
    scene: { type: String, required: true }
  },
  setup(props) {
    const loading = ref(false)
    const saving = ref(false)
    const dirty = ref(false)
    const currentApp = ref<IAgentInfo | null>(null)

    const form = reactive({
      systemPrompt: "",
      openingMessage: ""
    })
    const openingQuestions = ref<string[]>([])
    const vars = ref<IPromptVariable[]>([])

    const variableOptions = computed(() => vars.value.filter((item) => item.name.trim()))
    /** 模板里展示字面量占位符，例如 {{order_id}}；放方法里避免裸花括号被编译器误判 */
    const varToken = (key: string) => `{{${key}}}`

    const loadData = async () => {
      loading.value = true
      try {
        // scene → agent_id 解析在后端 ai_assistant 完成；编排唯一真相源是 Agent.config_detail。
        const appRes = await getAgentListApi({ scene: props.scene, page: 1, pageSize: 20 })
        const app = appRes.code === 0 ? (appRes.result.list || [])[0] || null : null
        currentApp.value = app

        if (app) {
          const prompt = (app.configDetail && app.configDetail.prompt) || {}
          form.systemPrompt = prompt.system || ""
          form.openingMessage = prompt.opening_message || ""
          openingQuestions.value = openingQuestionsOf(app.configDetail)
          vars.value = varsOf(app.configDetail)
        } else {
          form.systemPrompt = ""
          form.openingMessage = ""
          openingQuestions.value = []
          vars.value = []
        }
        dirty.value = false
      } finally {
        loading.value = false
      }
    }

    const errorMessage = (err: unknown, fallback: string) => {
      if (err instanceof Error && err.message) return err.message
      if (err && typeof err === "object" && "msg" in err) {
        return String((err as { msg?: string }).msg || fallback)
      }
      return fallback
    }

    /** 编排唯一落在 Agent.config_detail：人设 / 开场白 / 开场问题 / 变量一次性写入 */
    const saveAgent = async () => {
      const configDetail: IAgentConfigDetail = buildPromptDetail({
        system: form.systemPrompt,
        opening_message: form.openingMessage,
        opening_questions: openingQuestions.value,
        variables: vars.value
      })
      const app = currentApp.value
      const res = app
        ? await updateAgentApi({
            agentId: app.agentId,
            name: app.name,
            config: 1,
            configDetail,
            status: app.status,
            sort: app.sort
          })
        : await createAgentApi({
            name: props.scene,
            scene: props.scene,
            config: 1,
            configDetail,
            status: 1
          })
      if (res.code !== 0) throw new Error(res.msg || "编排保存失败")

      // 新建后记住 agentId（后端同时完成 scene↔agent_id 绑定），否则下次会重复建记录
      if (!app && res.result?.agentId) {
        currentApp.value = {
          agentId: res.result.agentId,
          name: props.scene,
          description: "",
          ownerUserId: "",
          source: "custom",
          avatar: "",
          config: 1,
          configDetail,
          knowledgeIds: "",
          status: 1,
          sort: 0
        }
      }
    }

    const submit = async () => {
      if (saving.value) return
      saving.value = true
      try {
        await saveAgent()
        dirty.value = false
        ElMessage.success("编排已保存")
      } catch (err) {
        ElMessage.error(errorMessage(err, "保存失败"))
      } finally {
        saving.value = false
      }
    }

    // 只标记脏状态，不再静默落库
    watch(
      () => [form.systemPrompt, form.openingMessage],
      () => {
        dirty.value = true
      }
    )

    watch(
      [openingQuestions, vars],
      () => {
        dirty.value = true
      },
      { deep: true }
    )

    const addVariable = () => {
      vars.value.push({
        name: "",
        label: "",
        type: "text",
        options: [],
        default: "",
        required: false
      })
    }

    const removeVariable = (index: number) => vars.value.splice(index, 1)

    const insertVariable = (key: string) => {
      const token = `{{${key}}}`
      form.systemPrompt = form.systemPrompt ? `${form.systemPrompt}${token}` : token
    }

    onMounted(loadData)

    return {
      loading,
      saving,
      dirty,
      form,
      openingQuestions,
      vars,
      variableOptions,
      varToken,
      addVariable,
      removeVariable,
      insertVariable,
      submit
    }
  }
})
</script>

<style lang="less" scoped>
.orch-empty {
  margin: 0;
  padding: 12px 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.var-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.var-row {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--el-border-color-extra-light);
  border-radius: 10px;
  background: var(--el-fill-color-blank);

  &__remove {
    margin-top: 22px;
  }

  &__options {
    flex: 1 1 100%;
  }
}

.var-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;

  &__label {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  &--name {
    width: 140px;
  }

  &--label {
    width: 140px;
  }

  &--type {
    width: 130px;
  }

  &--default {
    width: 150px;
  }

  &--required {
    width: 64px;
    align-items: flex-start;
  }
}

.orch-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding: 12px 20px;
  background: var(--el-fill-color-lighter);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 12px;

  &__hint {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
}

@media (max-width: 767px) {
  .var-cell {
    &--name,
    &--label,
    &--type,
    &--default {
      width: 100%;
    }
  }
}
</style>
