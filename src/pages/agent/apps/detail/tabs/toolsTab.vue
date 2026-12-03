<!--
  工具 Tab：工具与 MCP 服务合并为一个卡片网格，顶部一行筛选。
  原先的「工具箱 / MCP」二级按钮已移除——同类资源不再靠切换视图区分。
-->

<template>
  <div class="agent-tools skills-tab">
    <div class="tool-filter">
      <el-input
        v-model="keyword"
        placeholder="搜索名称 / 描述"
        clearable
        class="tool-filter__search"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-select v-model="kindFilter" class="tool-filter__kind">
        <el-option label="全部" value="all" />
        <el-option :label="`工具（${catalog.length}）`" value="tool" />
        <el-option :label="`MCP 服务（${mcpList.length}）`" value="mcp" />
      </el-select>
      <span class="tool-filter__count">共 {{ filteredItems.length }} 项</span>
      <el-button class="tool-filter__add" @click="openMcpForm">
        <el-icon><Plus /></el-icon>添加 MCP 服务
      </el-button>
    </div>

    <div v-loading="loading" class="tool-grid">
      <button
        v-for="item in filteredItems"
        :key="`${item.kind}-${item.id}`"
        type="button"
        class="tool-card"
        @click="openDetail(item)"
      >
        <div class="tool-card__body">
          <div class="tool-card__row">
            <span
              v-if="item.kind === 'mcp'"
              class="tool-card__icon tool-card__icon--mcp"
            >
              <el-icon><Connection /></el-icon>
            </span>
            <span v-else class="tool-card__icon" :style="{ background: iconTint(item.name) }">
              {{ iconLetter(item.name) }}
            </span>
            <div class="tool-card__text">
              <span class="tool-card__title">{{ item.name }}</span>
              <span class="tool-card__subtitle">{{ item.subtitle }}</span>
            </div>
            <span class="tool-card__tag">{{ item.kind === "mcp" ? "MCP" : "工具" }}</span>
          </div>
          <p class="tool-card__desc">{{ item.description }}</p>
        </div>
      </button>

      <p v-if="!filteredItems.length && !loading" class="tool-grid__empty">
        {{ emptyHint }}
      </p>
    </div>

    <!-- 工具详情弹窗 -->
    <el-dialog v-model="detailVisible" width="560px" destroy-on-close class="tool-dialog">
      <template #header>
        <div class="tool-dialog-header">
          <h2 class="tool-dialog-header__title">工具详情</h2>
        </div>
      </template>
      <template v-if="detailItem">
        <div class="tool-detail-hero">
          <span class="tool-detail-hero__icon" :style="{ background: iconTint(detailItem.name) }">
            {{ iconLetter(detailItem.name) }}
          </span>
          <div>
            <h3 class="tool-detail-hero__name">{{ detailItem.name }}</h3>
            <p class="tool-detail-hero__code">{{ detailItem.fileName || "SKILL.md" }}</p>
          </div>
        </div>
        <div class="tool-info-grid">
          <div class="tool-info-grid__row">
            <span class="tool-info-grid__label">描述</span>
            <p class="tool-info-grid__value">{{ detailItem.description || "没有写描述" }}</p>
          </div>
          <div class="tool-info-grid__row">
            <span class="tool-info-grid__label">工具 ID</span>
            <p class="tool-info-grid__value tool-info-grid__mono">{{ detailItem.toolId }}</p>
          </div>
        </div>
        <pre v-if="detailItem.skillMd" class="tool-detail-body">{{ detailItem.skillMd }}</pre>
      </template>
      <template #footer>
        <el-button round @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- MCP 详情 -->
    <el-dialog
      v-model="mcpDetailVisible"
      width="520px"
      destroy-on-close
      append-to-body
      class="tool-dialog"
    >
      <template #header>
        <div class="tool-dialog-header">
          <h2 class="tool-dialog-header__title">MCP 详情</h2>
        </div>
      </template>
      <template v-if="detailMcp">
        <div class="tool-detail-hero">
          <span class="tool-detail-hero__icon tool-card__icon--mcp">
            <el-icon><Connection /></el-icon>
          </span>
          <div>
            <h3 class="tool-detail-hero__name">{{ detailMcp.name }}</h3>
            <p class="tool-detail-hero__code">
              {{ detailMcp.serverName || detailMcp.mcpServerId }}
            </p>
          </div>
        </div>
        <div class="tool-info-grid">
          <div class="tool-info-grid__row">
            <span class="tool-info-grid__label">传输方式</span>
            <p class="tool-info-grid__value">{{ detailMcp.transport || "stdio" }}</p>
          </div>
          <div class="tool-info-grid__row">
            <span class="tool-info-grid__label">连接配置</span>
            <p class="tool-info-grid__value tool-info-grid__mono">
              {{ detailMcp.config || "未配置" }}
            </p>
          </div>
        </div>
      </template>
      <template #footer>
        <el-button round @click="mcpDetailVisible = false">关闭</el-button>
        <el-button round type="danger" plain @click="askRemoveMcp">删除服务</el-button>
      </template>
    </el-dialog>

    <!-- 新建 MCP 服务 -->
    <el-dialog
      v-model="mcpFormVisible"
      width="560px"
      destroy-on-close
      append-to-body
      class="tool-dialog"
    >
      <template #header>
        <div class="tool-dialog-header">
          <h2 class="tool-dialog-header__title">添加 MCP 服务</h2>
          <p class="tool-dialog-header__sub">平台级服务，建完即可在列表查看</p>
        </div>
      </template>
      <el-form label-position="top" @submit.prevent>
        <el-form-item label="服务名称" required>
          <el-input v-model="mcpForm.name" maxlength="64" placeholder="例如：内部工单查询" />
        </el-form-item>
        <el-form-item label="服务标识">
          <el-input v-model="mcpForm.serverName" maxlength="64" placeholder="可选，MCP server name" />
        </el-form-item>
        <el-form-item label="传输方式">
          <el-select v-model="mcpForm.transport" class="mcp-form__select">
            <el-option label="websocket" value="websocket" />
            <el-option label="sse" value="sse" />
            <el-option label="stdio" value="stdio" />
          </el-select>
        </el-form-item>
        <el-form-item label="连接配置（JSON）">
          <el-input
            v-model="mcpForm.config"
            type="textarea"
            :rows="6"
            placeholder='{"url": "wss://example.com/mcp", "headers": {}}'
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="mcpFormVisible = false">取消</el-button>
        <el-button type="primary" :loading="mcpSaving" @click="submitMcp">创建</el-button>
      </template>
    </el-dialog>

    <confirm-danger
      v-model:visible="removeVisible"
      action="删除"
      :target="`MCP 服务「${detailMcp?.name || ''}」`"
      tip="删除后所有场景都无法再使用该服务，且不可撤销。"
      confirm-text="确认删除"
      :loading="removing"
      @confirm="removeMcp"
    />
  </div>
</template>

<script lang="ts">
import type { IAgentMcpServerInfo, IAgentToolInfo } from "@/types/api/agent"
import { Connection, Plus, Search } from "@element-plus/icons-vue"
import { ElMessage } from "element-plus"
import {
  createAgentMcpServerApi,
  deleteAgentMcpServerApi,
  getAgentMcpServerListApi,
  getAgentToolListApi
} from "@/api/agent"
import ConfirmDanger from "@/components/confirmDanger/index.vue"
import { iconLetter, iconTint } from "./cardVisual"

interface IToolEntry {
  kind: "tool"
  id: string
  name: string
  subtitle: string
  description: string
  tool: IAgentToolInfo
}

interface IMcpEntry {
  kind: "mcp"
  id: string
  name: string
  subtitle: string
  description: string
  mcp: IAgentMcpServerInfo
}

type ToolEntry = IToolEntry | IMcpEntry

export default defineComponent({
  name: "ToolsTab",
  components: { ConfirmDanger },
  setup() {
    const keyword = ref("")
    const kindFilter = ref<"all" | "tool" | "mcp">("all")
    const catalog = ref<IAgentToolInfo[]>([])
    const catalogLoading = ref(false)
    const mcpList = ref<IAgentMcpServerInfo[]>([])
    const mcpLoading = ref(false)

    const detailVisible = ref(false)
    const detailItem = ref<IAgentToolInfo | null>(null)

    // MCP 详情、新建与删除
    const mcpDetailVisible = ref(false)
    const detailMcp = ref<IAgentMcpServerInfo | null>(null)
    const mcpFormVisible = ref(false)
    const mcpSaving = ref(false)
    const mcpForm = reactive({ name: "", serverName: "", transport: "websocket", config: "" })
    const removeVisible = ref(false)
    const removing = ref(false)

    const loading = computed(() => catalogLoading.value || mcpLoading.value)

    /** 工具与 MCP 拍平成一个列表，共用一套卡片与筛选 */
    const entries = computed<ToolEntry[]>(() => {
      const tools: IToolEntry[] = catalog.value.map(tool => ({
        kind: "tool",
        id: tool.toolId,
        name: tool.name,
        subtitle: tool.fileName || "SKILL.md",
        description: tool.description || "没有写描述",
        tool
      }))
      const mcps: IMcpEntry[] = mcpList.value.map(mcp => ({
        kind: "mcp",
        id: mcp.mcpServerId,
        name: mcp.name,
        subtitle: `${mcp.transport || "stdio"} · ${mcp.serverName || "未设标识"}`,
        description: mcp.config || "未配置连接",
        mcp
      }))
      return [...tools, ...mcps]
    })

    const filteredItems = computed(() => {
      const kw = keyword.value.trim().toLowerCase()
      return entries.value.filter(item => {
        if (kindFilter.value !== "all" && item.kind !== kindFilter.value) return false
        if (!kw) return true
        return (
          item.name.toLowerCase().includes(kw) ||
          item.subtitle.toLowerCase().includes(kw) ||
          item.description.toLowerCase().includes(kw)
        )
      })
    })

    const emptyHint = computed(() => {
      if (keyword.value.trim() || kindFilter.value !== "all") {
        return "没有匹配的工具或 MCP 服务，换个关键词试试。"
      }
      return "平台还没有工具与 MCP 服务，点右上角「添加 MCP 服务」新建一个。"
    })

    async function loadCatalog() {
      catalogLoading.value = true
      const res = await getAgentToolListApi({ status: 0, source: "official" })
      catalogLoading.value = false
      if (res.code === 0) catalog.value = res.result.list || []
    }

    async function loadMcp() {
      mcpLoading.value = true
      const res = await getAgentMcpServerListApi({ status: 0, source: "official" })
      mcpLoading.value = false
      if (res.code === 0) mcpList.value = res.result.list || []
    }

    function openDetail(item: ToolEntry) {
      if (item.kind === "tool") {
        detailItem.value = item.tool
        detailVisible.value = true
      } else {
        detailMcp.value = item.mcp
        mcpDetailVisible.value = true
      }
    }

    function askRemoveMcp() {
      if (!detailMcp.value) return
      removeVisible.value = true
    }

    async function removeMcp() {
      const mcp = detailMcp.value
      if (!mcp) return
      removing.value = true
      try {
        const res = await deleteAgentMcpServerApi({ mcpServerId: mcp.mcpServerId })
        if (res.code !== 0) throw new Error(res.msg || "删除失败")
        mcpList.value = mcpList.value.filter(item => item.mcpServerId !== mcp.mcpServerId)
        removeVisible.value = false
        mcpDetailVisible.value = false
        ElMessage.success("已删除")
      } catch (err) {
        ElMessage.error(err instanceof Error && err.message ? err.message : "删除失败")
      } finally {
        removing.value = false
      }
    }

    function openMcpForm() {
      mcpForm.name = ""
      mcpForm.serverName = ""
      mcpForm.transport = "websocket"
      mcpForm.config = ""
      mcpFormVisible.value = true
    }

    async function submitMcp() {
      const name = mcpForm.name.trim()
      if (name.length < 2) {
        ElMessage.warning("服务名称至少 2 个字符")
        return
      }
      if (mcpForm.config.trim()) {
        try {
          JSON.parse(mcpForm.config)
        } catch {
          ElMessage.warning("连接配置必须是合法 JSON")
          return
        }
      }
      mcpSaving.value = true
      try {
        const res = await createAgentMcpServerApi({
          name,
          serverName: mcpForm.serverName.trim(),
          transport: mcpForm.transport,
          config: mcpForm.config.trim(),
          status: 1
        })
        if (res.code !== 0) throw new Error(res.msg || "创建失败")
        mcpFormVisible.value = false
        ElMessage.success("MCP 服务已创建")
        await loadMcp()
      } catch (err) {
        ElMessage.error(err instanceof Error && err.message ? err.message : "创建失败")
      } finally {
        mcpSaving.value = false
      }
    }

    onMounted(async () => {
      await Promise.all([loadCatalog(), loadMcp()])
    })

    return {
      Plus,
      Connection,
      Search,
      keyword,
      kindFilter,
      loading,
      catalogLoading,
      mcpLoading,
      catalog,
      mcpList,
      entries,
      filteredItems,
      emptyHint,
      detailVisible,
      detailItem,
      mcpDetailVisible,
      detailMcp,
      mcpFormVisible,
      mcpSaving,
      mcpForm,
      removeVisible,
      removing,
      iconLetter,
      iconTint,
      openDetail,
      askRemoveMcp,
      removeMcp,
      openMcpForm,
      submitMcp
    }
  }
})
</script>

<style lang="less" scoped>
@import "./toolUi.less";

.tool-filter {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  padding: 12px 14px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  background: var(--el-fill-color-light);

  &__search {
    width: 240px;
  }

  &__kind {
    width: 150px;
  }

  &__count {
    font-size: 13px;
    color: var(--tool-muted);
  }

  &__add {
    margin-left: auto;
  }
}

.tool-card__tag {
  flex-shrink: 0;
  margin-left: auto;
}

.tool-grid__empty {
  grid-column: 1 / -1;
  margin: 0;
  padding: 28px;
  text-align: center;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.mcp-form__select {
  width: 200px;
}
</style>
