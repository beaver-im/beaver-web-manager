<!--
  Copyright (c) 2024-2026 Beaver IM Team
  SPDX-License-Identifier: MIT
  Project: beaver-manager
  https://github.com/beaver-im/beaver-web-manager

  中文：
  本文件为海狸 IM（Beaver IM）开源项目源代码。
  版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
  禁止删除、篡改或替换本文件头部版权与许可声明。
  使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html

  English:
  This file is part of the Beaver IM open-source project.
  Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
  Do not remove, alter, or replace this copyright and license header.
  Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
-->

<template>
  <div class="release-apps">
    <div class="release-apps__header">
      <div class="release-apps__header-text">
        <h2 class="release-apps__title">版本发布</h2>
        <p class="release-apps__desc">
          一个应用下按「平台 · 架构」划分渠道，每个渠道独立维护版本与发版策略
        </p>
      </div>
      <el-button type="primary" @click="openAppDialog">
        <el-icon><Plus /></el-icon>新建应用
      </el-button>
    </div>

    <el-table v-loading="appLoading" :data="apps" border stripe>
      <el-table-column prop="name" label="应用名称" min-width="140" />
      <el-table-column label="AppID" min-width="280">
        <template #default="{ row }">
          <span class="release-apps__app-id">{{ row.appId }}</span>
          <el-button link type="primary" @click="copyAppId(row.appId)">复制</el-button>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="描述" min-width="180" show-overflow-tooltip />
      <el-table-column prop="createdAt" label="创建时间" width="180" />
      <el-table-column label="操作" width="90" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openManageDrawer(row)">管理</el-button>
        </template>
      </el-table-column>
      <template #empty>
        <el-empty description="暂无应用">
          <el-button type="primary" @click="openAppDialog">新建应用</el-button>
        </el-empty>
      </template>
    </el-table>

    <!--
      应用管理抽屉：架构与版本全部在这一层完成。
      添加架构 / 添加版本 用内联表单就地展开，不再叠一层弹窗；
      删除版本用行内气泡确认，不再单独弹确认框。
    -->
    <el-drawer v-model="manageVisible" size="min(760px, 92vw)" destroy-on-close class="release-drawer">
      <template #header>
        <div class="release-drawer__head">
          <span class="release-drawer__title">{{ manageTitle }}</span>
          <span v-if="currentApp" class="release-drawer__appid">
            {{ currentApp.appId }}
            <el-button link type="primary" @click="copyAppId(currentApp.appId)">复制</el-button>
          </span>
        </div>
      </template>

      <div class="release-drawer__body">
        <!-- 架构 -->
        <section class="release-block">
          <div class="release-block__head">
            <div class="release-block__title">
              架构
              <span class="release-block__count">{{ architectures.length }}</span>
            </div>
            <el-button link type="primary" @click="toggleArchForm">
              <el-icon><Plus /></el-icon>{{ archFormOpen ? "收起" : "添加架构" }}
            </el-button>
          </div>

          <el-form
            v-if="archFormOpen"
            ref="archFormRef"
            :model="archForm"
            :rules="archRules"
            class="release-inline-form"
            label-width="80px"
          >
            <el-form-item label="平台" prop="platformId">
              <el-select
                v-model="archForm.platformId"
                placeholder="选择平台"
                @change="handlePlatformChange"
              >
                <el-option
                  v-for="id in platformOptions"
                  :key="id"
                  :label="getPlatformName(id)"
                  :value="id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="架构" prop="archId">
              <el-select v-model="archForm.archId" placeholder="选择架构">
                <el-option
                  v-for="id in archOptions"
                  :key="id"
                  :label="getArchName(id)"
                  :value="id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="描述">
              <el-input v-model="archForm.description" placeholder="可选" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="archSubmitting" @click="submitArch">
                添加
              </el-button>
              <el-button @click="archFormOpen = false">取消</el-button>
            </el-form-item>
          </el-form>

          <el-empty
            v-if="!architectures.length && !archLoading"
            description="还没有架构，先添加一个"
            :image-size="72"
          />
          <el-radio-group
            v-else-if="architectures.length"
            v-model="selectedArchId"
            class="release-block__archs"
            @change="handleArchChange"
          >
            <el-radio-button v-for="arch in architectures" :key="arch.id" :value="arch.id">
              {{ archTabLabel(arch) }}
            </el-radio-button>
          </el-radio-group>
        </section>

        <!-- 版本 -->
        <section v-if="selectedArchId" class="release-block">
          <div class="release-block__head">
            <div class="release-block__title">
              版本
              <span class="release-block__count">{{ filteredVersions.length }}</span>
            </div>
            <div class="release-block__actions">
              <el-input
                v-model="versionKeyword"
                placeholder="搜索版本号 / 描述"
                clearable
                style="width: 180px"
              />
              <el-button @click="openPolicyDialog">发版策略</el-button>
              <el-button type="primary" @click="toggleVersionForm">
                <el-icon><Plus /></el-icon>添加版本
              </el-button>
            </div>
          </div>

          <el-form
            v-if="versionFormOpen"
            ref="versionFormRef"
            :model="versionForm"
            :rules="versionRules"
            class="release-inline-form"
            label-width="80px"
          >
            <el-form-item label="版本号" prop="version">
              <el-input v-model="versionForm.version" placeholder="如：1.0.0" />
            </el-form-item>
            <el-form-item label="安装包" prop="fileUrl">
              <el-upload
                action="#"
                :auto-upload="false"
                :limit="1"
                :on-change="handleFileChange"
              >
                <el-button type="primary" :loading="versionUploading">选择文件</el-button>
              </el-upload>
              <span v-if="versionForm.fileUrl" class="release-inline-form__file">
                已上传：{{ versionForm.fileUrl }}
              </span>
            </el-form-item>
            <el-form-item label="描述">
              <el-input v-model="versionForm.description" type="textarea" :rows="2" />
            </el-form-item>
            <el-form-item label="更新日志">
              <el-input v-model="versionForm.releaseNotes" type="textarea" :rows="3" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="versionSubmitting" @click="submitVersion">
                确认
              </el-button>
              <el-button @click="versionFormOpen = false">取消</el-button>
            </el-form-item>
          </el-form>

          <el-table v-loading="versionLoading" :data="pagedVersions" border stripe>
            <el-table-column prop="version" label="版本号" width="110" />
            <el-table-column prop="fileUrl" label="下载地址" min-width="180" show-overflow-tooltip />
            <el-table-column prop="description" label="描述" min-width="150" show-overflow-tooltip />
            <el-table-column prop="createdAt" label="发布时间" width="170" />
            <el-table-column label="操作" width="80" fixed="right">
              <template #default="{ row }">
                <el-popconfirm
                  title="删除后该版本立即下线，无法恢复"
                  confirm-button-text="删除"
                  cancel-button-text="取消"
                  width="220"
                  @confirm="confirmDeleteVersion(row)"
                >
                  <template #reference>
                    <el-button link type="danger">删除</el-button>
                  </template>
                </el-popconfirm>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty
                :description="versionKeyword ? '没有匹配的版本' : '该架构暂无版本'"
                :image-size="72"
              />
            </template>
          </el-table>

          <div class="release-block__pager">
            <el-pagination
              v-model:current-page="versionPage"
              v-model:page-size="versionPageSize"
              background
              layout="total, sizes, prev, pager, next"
              :total="filteredVersions.length"
              :page-sizes="[10, 20, 50]"
            />
          </div>
        </section>
      </div>
    </el-drawer>

    <el-dialog
      v-model="appDialogVisible"
      title="新建应用"
      width="480px"
      destroy-on-close
      append-to-body
    >
      <el-form ref="appFormRef" :model="appForm" :rules="appRules" label-width="80px">
        <el-form-item label="名称" prop="name">
          <el-input v-model="appForm.name" placeholder="如：海狸IM" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="appForm.description" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="appDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="appSubmitting" @click="submitApp">创建</el-button>
      </template>
    </el-dialog>

    <release-policy-dialog
      v-model="policyVisible"
      :app-id="currentApp?.appId || ''"
      :architecture-id="selectedArchId"
      :arch-label="selectedArchLabel"
      :versions="versions"
    />
  </div>
</template>

<script lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import ReleasePolicyDialog from './components/releasePolicyDialog.vue'
import {
  addAppApi,
  getAppsApi,
  addArchitectureApi,
  getArchitecturesApi,
  addVersionApi,
  getAppVersionsApi,
  getVersionListApi,
  deleteVersionApi
} from '@/api/update'
import type { IAppInfo, IArchitectureInfo, IVersionInfo } from '@/types/api/update'
import {
  PlatformTypes,
  getPlatformName,
  getArchName,
  getArchDescription,
  getAvailableArchs
} from '@/utils/constants/platform'
import { uploadFile } from '@/utils/upload'

export default defineComponent({
  name: 'ReleaseApps',
  components: { Plus, ReleasePolicyDialog },
  setup() {
    const appLoading = ref(false)
    const archLoading = ref(false)
    const versionLoading = ref(false)
    const appSubmitting = ref(false)
    const archSubmitting = ref(false)
    const versionSubmitting = ref(false)
    const versionUploading = ref(false)
    const appDialogVisible = ref(false)
    const manageVisible = ref(false)
    const archFormOpen = ref(false)
    const versionFormOpen = ref(false)
    const policyVisible = ref(false)
    const apps = ref<IAppInfo[]>([])
    const architectures = ref<IArchitectureInfo[]>([])
    const versions = ref<IVersionInfo[]>([])
    /** architectureId → 该架构下的版本数，页签上标出来 */
    const archVersionCounts = ref<Record<number, number>>({})
    const currentApp = ref<IAppInfo | null>(null)
    const selectedArchId = ref<number>(0)
    const versionKeyword = ref('')
    const versionPage = ref(1)
    const versionPageSize = ref(10)
    const appFormRef = ref<FormInstance>()
    const archFormRef = ref<FormInstance>()
    const versionFormRef = ref<FormInstance>()

    const manageTitle = computed(() =>
      currentApp.value ? currentApp.value.name : '管理应用'
    )

    const selectedArchLabel = computed(() => {
      const arch = architectures.value.find(a => a.id === selectedArchId.value)
      return arch ? archTabLabel(arch) : ''
    })

    /** 版本号 / 描述 前端过滤：接口一次取回当前架构下全部版本 */
    const filteredVersions = computed(() => {
      const kw = versionKeyword.value.trim().toLowerCase()
      if (!kw) return versions.value
      return versions.value.filter(item => {
        const version = (item.version || '').toLowerCase()
        const description = (item.description || '').toLowerCase()
        return version.includes(kw) || description.includes(kw)
      })
    })

    /** 前端分页：total 取过滤后的真实条数，不做任何估算 */
    const pagedVersions = computed(() => {
      const start = (versionPage.value - 1) * versionPageSize.value
      return filteredVersions.value.slice(start, start + versionPageSize.value)
    })

    watch(versionKeyword, () => {
      versionPage.value = 1
    })

    watch(versionPageSize, () => {
      versionPage.value = 1
    })

    watch(manageVisible, visible => {
      if (!visible) {
        archFormOpen.value = false
        versionFormOpen.value = false
        versionKeyword.value = ''
        versionPage.value = 1
      }
    })

    const appForm = ref({ name: '', description: '' })
    const archForm = ref({
      platformId: undefined as number | undefined,
      archId: undefined as number | undefined,
      description: ''
    })
    const versionForm = ref({
      version: '',
      fileUrl: '',
      description: '',
      releaseNotes: ''
    })

    const appRules: FormRules = {
      name: [{ required: true, message: '请输入应用名称', trigger: 'blur' }]
    }
    const archRules: FormRules = {
      platformId: [{ required: true, message: '请选择平台', trigger: 'change' }],
      archId: [{ required: true, message: '请选择架构', trigger: 'change' }]
    }
    const versionRules: FormRules = {
      version: [{ required: true, message: '请输入版本号', trigger: 'blur' }]
    }

    const platformOptions = [
      PlatformTypes.WINDOWS,
      PlatformTypes.MACOS,
      PlatformTypes.IOS,
      PlatformTypes.ANDROID,
      PlatformTypes.HARMONYOS
    ]

    const archOptions = computed(() => {
      if (!archForm.value.platformId) return []
      return getAvailableArchs(archForm.value.platformId)
    })

    const archTabLabel = (arch: IArchitectureInfo) => {
      const count = archVersionCounts.value[arch.id] || 0
      const base = `${getPlatformName(arch.platformId)} · ${getArchName(arch.archId)}`
      return count ? `${base} (${count})` : base
    }

    const fetchApps = async () => {
      appLoading.value = true
      const res = await getAppsApi({ page: 1, pageSize: 200 })
      appLoading.value = false
      if (res.code === 0 && res.result) {
        apps.value = res.result.apps || []
      } else {
        ElMessage.error(res.msg || '获取应用列表失败')
      }
    }

    const fetchArchitectures = async (appId: string) => {
      archLoading.value = true
      const res = await getArchitecturesApi({ appId, page: 1, pageSize: 200 })
      archLoading.value = false
      if (res.code === 0 && res.result) {
        architectures.value = res.result.architectures || []
      } else {
        ElMessage.error(res.msg || '获取架构列表失败')
      }
    }

    const fetchVersions = async () => {
      if (!currentApp.value || !selectedArchId.value) return
      versionLoading.value = true
      const res = await getVersionListApi({
        appId: currentApp.value.appId,
        architectureId: selectedArchId.value,
        page: 1,
        pageSize: 100
      })
      versionLoading.value = false
      if (res.code === 0 && res.result) {
        versions.value = res.result.versions || []
        versionPage.value = 1
      } else {
        ElMessage.error(res.msg || '获取版本列表失败')
      }
    }

    /** 应用下所有版本按架构聚合，一次拉回，用于在架构页签上标版本数 */
    const fetchArchVersionCounts = async (appId: string) => {
      archVersionCounts.value = {}
      const res = await getAppVersionsApi({ appId })
      if (res.code !== 0 || !res.result) return
      const counts: Record<number, number> = {}
      for (const item of res.result.architectures || []) {
        counts[item.architectureId] = item.versions?.length || 0
      }
      archVersionCounts.value = counts
    }

    const openManageDrawer = async (app: IAppInfo) => {
      currentApp.value = app
      selectedArchId.value = 0
      versions.value = []
      versionKeyword.value = ''
      versionPage.value = 1
      archFormOpen.value = false
      versionFormOpen.value = false
      manageVisible.value = true
      await fetchArchitectures(app.appId)
      fetchArchVersionCounts(app.appId)
      if (architectures.value.length) {
        selectedArchId.value = architectures.value[0].id
        await fetchVersions()
      }
    }

    const handleArchChange = async () => {
      versionKeyword.value = ''
      await fetchVersions()
    }

    const copyAppId = async (appId: string) => {
      if (!appId) return
      await navigator.clipboard.writeText(appId)
      ElMessage.success('AppID 已复制')
    }

    const openAppDialog = () => {
      appForm.value = { name: '', description: '' }
      appDialogVisible.value = true
    }

    const submitApp = async () => {
      if (!appFormRef.value) return
      await appFormRef.value.validate()
      appSubmitting.value = true
      const res = await addAppApi(appForm.value)
      appSubmitting.value = false
      if (res.code === 0 && res.result) {
        appDialogVisible.value = false
        ElMessage.success(`创建成功，AppID：${res.result.appId}`)
        await fetchApps()
      } else {
        ElMessage.error(res.msg || '创建失败')
      }
    }

    const toggleArchForm = () => {
      archFormOpen.value = !archFormOpen.value
      if (archFormOpen.value) {
        archForm.value = { platformId: undefined, archId: undefined, description: '' }
      }
    }

    const handlePlatformChange = () => {
      archForm.value.archId = undefined
    }

    const submitArch = async () => {
      if (!archFormRef.value || !currentApp.value) return
      await archFormRef.value.validate()
      archSubmitting.value = true
      const res = await addArchitectureApi({
        appId: currentApp.value.appId,
        platformId: archForm.value.platformId!,
        archId: archForm.value.archId!,
        description: archForm.value.description || getArchDescription(archForm.value.archId!)
      })
      archSubmitting.value = false
      if (res.code === 0) {
        archFormOpen.value = false
        ElMessage.success('架构添加成功')
        await fetchArchitectures(currentApp.value.appId)
        if (res.result?.id) {
          selectedArchId.value = res.result.id
        } else if (architectures.value.length) {
          selectedArchId.value = architectures.value[architectures.value.length - 1].id
        }
        await fetchVersions()
      } else {
        ElMessage.error(res.msg || '添加失败')
      }
    }

    const toggleVersionForm = () => {
      versionFormOpen.value = !versionFormOpen.value
      if (versionFormOpen.value) {
        versionForm.value = { version: '', fileUrl: '', description: '', releaseNotes: '' }
      }
    }

    const handleFileChange = async (file: { raw?: File }) => {
      if (!file.raw) return
      versionUploading.value = true
      try {
        const result = await uploadFile(file.raw)
        versionForm.value.fileUrl = result.fileUrl
        ElMessage.success('文件上传成功')
      } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '上传失败')
      } finally {
        versionUploading.value = false
      }
    }

    const submitVersion = async () => {
      if (!versionFormRef.value || !selectedArchId.value) return
      if (!versionForm.value.fileUrl) {
        ElMessage.error('请先上传安装包')
        return
      }
      await versionFormRef.value.validate()
      versionSubmitting.value = true
      const res = await addVersionApi({
        architectureId: selectedArchId.value,
        version: versionForm.value.version,
        fileUrl: versionForm.value.fileUrl,
        description: versionForm.value.description,
        releaseNotes: versionForm.value.releaseNotes
      } as any)
      versionSubmitting.value = false
      if (res.code === 0) {
        versionFormOpen.value = false
        ElMessage.success('版本添加成功')
        await fetchVersions()
        if (currentApp.value) fetchArchVersionCounts(currentApp.value.appId)
      } else {
        ElMessage.error(res.msg || '添加失败')
      }
    }

    const confirmDeleteVersion = async (row: IVersionInfo) => {
      const res = await deleteVersionApi(row.versionId)
      if (res.code === 0) {
        ElMessage.success('删除成功')
        await fetchVersions()
        if (currentApp.value) fetchArchVersionCounts(currentApp.value.appId)
      } else {
        ElMessage.error(res.msg || '删除失败')
      }
    }

    const openPolicyDialog = () => {
      if (!selectedArchId.value) {
        ElMessage.warning('请先选择架构')
        return
      }
      policyVisible.value = true
    }

    onMounted(fetchApps)

    return {
      appLoading,
      archLoading,
      versionLoading,
      appSubmitting,
      archSubmitting,
      versionSubmitting,
      versionUploading,
      appDialogVisible,
      manageVisible,
      archFormOpen,
      versionFormOpen,
      policyVisible,
      selectedArchLabel,
      apps,
      architectures,
      versions,
      currentApp,
      selectedArchId,
      versionKeyword,
      versionPage,
      versionPageSize,
      filteredVersions,
      pagedVersions,
      manageTitle,
      appFormRef,
      archFormRef,
      versionFormRef,
      appForm,
      archForm,
      versionForm,
      appRules,
      archRules,
      versionRules,
      platformOptions,
      archOptions,
      getPlatformName,
      getArchName,
      archTabLabel,
      openManageDrawer,
      handleArchChange,
      copyAppId,
      openAppDialog,
      submitApp,
      toggleArchForm,
      handlePlatformChange,
      submitArch,
      toggleVersionForm,
      handleFileChange,
      submitVersion,
      confirmDeleteVersion,
      openPolicyDialog
    }
  }
})
</script>

<style lang="less">
.release-apps {
  padding: 20px;

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 16px;
  }

  &__title {
    margin: 0 0 4px;
    font-size: 16px;
    font-weight: 600;
    color: var(--bm-text-1);
  }

  &__desc {
    margin: 0;
    font-size: 13px;
    line-height: 1.6;
    color: var(--bm-text-3);
  }

  &__app-id {
    margin-right: 8px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    color: var(--bm-text-2);
  }
}

.release-drawer {
  .el-drawer__header {
    margin-bottom: 0;
    padding: 16px 20px;
    border-bottom: 1px solid var(--bm-border);
  }

  .el-drawer__body {
    padding: 20px;
    overflow-y: auto;
  }

  &__head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    min-width: 0;
  }

  &__title {
    font-size: 16px;
    font-weight: 600;
    color: var(--bm-text-1);
  }

  &__appid {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12px;
    color: var(--bm-text-3);
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
}

.release-block {
  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
  }

  &__title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 600;
    color: var(--bm-text-1);
  }

  &__count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 20px;
    height: 20px;
    padding: 0 6px;
    border-radius: 999px;
    background: var(--bm-fill);
    font-size: 12px;
    font-weight: 400;
    color: var(--bm-text-3);
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__archs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  &__pager {
    display: flex;
    justify-content: flex-end;
    padding-top: 12px;
  }
}

.release-inline-form {
  margin-bottom: 16px;
  padding: 16px 16px 0;
  border: 1px solid var(--bm-border);
  border-radius: var(--bm-radius-md);
  background: var(--bm-fill);

  &__file {
    margin-left: 12px;
    font-size: 12px;
    color: var(--bm-text-3);
    word-break: break-all;
  }
}
</style>
