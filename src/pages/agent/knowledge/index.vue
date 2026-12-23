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
  <div class="agent-knowledge">
    <div class="agent-knowledge__header">
      <h2 class="agent-knowledge__title">知识库</h2>
      <p class="agent-knowledge__hint">
        平台知识库集合与文档。agent 场景知识源只持有这里的集合引用，文档正文另存于 doc 域。
      </p>
    </div>

    <section class="agent-knowledge__section">
      <div class="agent-knowledge__section-head">
        <h3>集合 <span class="agent-knowledge__count">{{ collections.length }}</span></h3>
        <div>
          <el-button size="small" @click="fetchCollections">刷新</el-button>
          <el-button size="small" type="primary" @click="openCollectionDialog()">新建集合</el-button>
        </div>
      </div>

      <el-table
        v-loading="collectionLoading"
        :data="collections"
        border
        stripe
        highlight-current-row
        @current-change="onCollectionSelect"
      >
        <el-table-column prop="name" label="名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="kind" label="类型" width="100" />
        <el-table-column prop="aclMode" label="ACL" width="120" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === KnowledgeCollectionStatus.ENABLED ? 'success' : 'info'" size="small">
              {{ row.status === KnowledgeCollectionStatus.ENABLED ? "启用" : "停用" }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click.stop="openCollectionDialog(row)">编辑</el-button>
            <el-button link type="danger" @click.stop="confirmDeleteCollection(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <section class="agent-knowledge__section">
      <div class="agent-knowledge__section-head">
        <h3>
          文档
          <span class="agent-knowledge__count">{{ documents.length }}</span>
          <span v-if="selectedCollection" class="agent-knowledge__current">
            当前集合：{{ selectedCollection.name }}
          </span>
        </h3>
        <div>
          <el-button size="small" :disabled="!selectedCollection" @click="fetchDocuments">刷新</el-button>
          <el-button size="small" type="primary" :disabled="!selectedCollection" @click="openDocumentDialog">
            新增文档
          </el-button>
        </div>
      </div>

      <el-empty v-if="!selectedCollection" description="先在上方选中一个集合" :image-size="72" />

      <template v-else>
        <el-table v-loading="documentLoading" :data="documents" border stripe>
          <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
          <el-table-column prop="docType" label="文档类型" width="110" />
          <el-table-column prop="sourceType" label="来源" width="100" />
          <el-table-column label="索引" width="110">
            <template #default="{ row }">
              <el-tag :type="indexTag(row.indexStatus)" size="small">{{ row.indexStatus || "—" }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="大小" width="100">
            <template #default="{ row }">{{ formatSize(row.byteSize) }}</template>
          </el-table-column>
          <el-table-column prop="lastSyncedAt" label="最近同步" width="170" />
          <el-table-column label="操作" width="160" fixed="right">
            <template #default="{ row }">
              <el-button
                link
                type="primary"
                :disabled="row.indexStatus === KnowledgeIndexStatus.INDEXING"
                @click="reindex(row)"
              >
                重新索引
              </el-button>
              <el-button link type="danger" @click="confirmDeleteDocument(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-pagination
          class="agent-knowledge__pagination"
          background
          layout="total, prev, pager, next"
          :total="documentTotal"
          :page-size="documentPageSize"
          :current-page="documentPage"
          @current-change="onDocumentPageChange"
        />
      </template>
    </section>

    <el-dialog
      v-model="collectionDialogVisible"
      :title="collectionForm.collectionId ? '编辑集合' : '新建集合'"
      width="520px"
    >
      <el-form ref="collectionFormRef" :model="collectionForm" :rules="collectionRules" label-width="90px">
        <el-form-item label="名称" prop="name">
          <el-input v-model="collectionForm.name" />
        </el-form-item>
        <el-form-item label="类型">
          <el-input v-model="collectionForm.kind" placeholder="docs / faq" />
        </el-form-item>
        <el-form-item label="ACL">
          <el-select v-model="collectionForm.aclMode" style="width: 180px">
            <el-option label="internal" value="internal" />
            <el-option label="user_scoped" value="user_scoped" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="collectionForm.description" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="collectionForm.status" style="width: 140px">
            <el-option label="启用" :value="KnowledgeCollectionStatus.ENABLED" />
            <el-option label="停用" :value="KnowledgeCollectionStatus.DISABLED" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="collectionForm.sort" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="collectionDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitCollection">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="documentDialogVisible" title="新增文档" width="600px">
      <el-form ref="documentFormRef" :model="documentForm" :rules="documentRules" label-width="100px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="documentForm.title" />
        </el-form-item>
        <el-form-item label="文档类型">
          <el-select v-model="documentForm.docType" style="width: 160px">
            <el-option label="guide" value="guide" />
            <el-option label="policy" value="policy" />
            <el-option label="faq" value="faq" />
            <el-option label="product" value="product" />
          </el-select>
        </el-form-item>
        <el-form-item label="来源">
          <el-radio-group v-model="documentForm.sourceType">
            <el-radio-button :value="KnowledgeSourceType.DOC">在线文档</el-radio-button>
            <el-radio-button :value="KnowledgeSourceType.FILE">粘贴正文</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="documentForm.sourceType === KnowledgeSourceType.DOC" label="文档ID" prop="sourceDocId">
          <el-input v-model="documentForm.sourceDocId" placeholder="平台在线文档的 docId" />
        </el-form-item>
        <el-form-item v-else label="正文" prop="contentText">
          <el-input v-model="documentForm.contentText" type="textarea" :rows="8" />
        </el-form-item>
        <el-form-item label="同步方式">
          <el-select v-model="documentForm.syncMode" style="width: 160px">
            <el-option label="单次导入" :value="KnowledgeSyncMode.IMPORT" />
            <el-option label="自动同步" :value="KnowledgeSyncMode.DIRECT" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="documentForm.syncMode === KnowledgeSyncMode.DIRECT" label="同步间隔">
          <el-input-number v-model="documentForm.syncInterval" :min="60" :step="60" />
          <span class="agent-knowledge__unit">秒</span>
        </el-form-item>
        <el-form-item label="参与检索">
          <el-switch v-model="documentForm.ragEnabled" />
        </el-form-item>
        <el-form-item label="元数据">
          <el-input v-model="documentForm.metadataText" type="textarea" :rows="2" placeholder="可选" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="documentDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitDocument">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import { ElMessage, ElMessageBox } from "element-plus"
import type {
  IKnowledgeCollectionInfo,
  IKnowledgeDocumentInfo
} from "@/types/api/knowledge"
import {
  createKnowledgeCollectionApi,
  createKnowledgeDocumentApi,
  deleteKnowledgeCollectionApi,
  deleteKnowledgeDocumentApi,
  getKnowledgeCollectionListApi,
  getKnowledgeDocumentListApi,
  reindexKnowledgeDocumentApi,
  updateKnowledgeCollectionApi
} from "@/api/knowledge"
import {
  KnowledgeCollectionStatus,
  KnowledgeIndexStatus,
  KnowledgeSourceType,
  KnowledgeSyncMode
} from "@/types/api/knowledge"

/** el-tag 的 type 只接受这五个字面量 */
type TagType = "success" | "primary" | "warning" | "info" | "danger"

const emptyCollectionForm = () => ({
  collectionId: "",
  name: "",
  kind: "docs",
  aclMode: "internal",
  description: "",
  status: KnowledgeCollectionStatus.ENABLED as number,
  sort: 0
})

const emptyDocumentForm = () => ({
  collectionId: "",
  title: "",
  docType: "guide",
  sourceType: KnowledgeSourceType.DOC as string,
  sourceDocId: "",
  contentText: "",
  syncMode: KnowledgeSyncMode.IMPORT as string,
  syncInterval: 3600,
  ragEnabled: true,
  metadataText: ""
})

export default defineComponent({
  name: "AgentKnowledge",
  setup() {
    const collectionLoading = ref(false)
    const documentLoading = ref(false)
    const submitting = ref(false)
    const collections = ref<IKnowledgeCollectionInfo[]>([])
    const documents = ref<IKnowledgeDocumentInfo[]>([])
    const selectedCollection = ref<IKnowledgeCollectionInfo | null>(null)
    const documentPage = ref(1)
    const documentPageSize = ref(20)
    const documentTotal = ref(0)
    const collectionDialogVisible = ref(false)
    const documentDialogVisible = ref(false)
    const collectionFormRef = ref<FormInstance>()
    const documentFormRef = ref<FormInstance>()
    const collectionForm = reactive(emptyCollectionForm())
    const documentForm = reactive(emptyDocumentForm())
    const collectionRules: FormRules = {
      name: [{ required: true, message: "请填写集合名称", trigger: "blur" }]
    }
    const documentRules: FormRules = {
      title: [{ required: true, message: "请填写标题", trigger: "blur" }],
      sourceDocId: [{ required: true, message: "请填写在线文档ID", trigger: "blur" }],
      contentText: [{ required: true, message: "请粘贴文档正文", trigger: "blur" }]
    }

    const indexTag = (indexStatus: string): TagType | undefined => {
      const map: Record<string, TagType> = {
        [KnowledgeIndexStatus.PENDING]: "info",
        [KnowledgeIndexStatus.INDEXING]: "warning",
        [KnowledgeIndexStatus.READY]: "success",
        [KnowledgeIndexStatus.FAILED]: "danger"
      }
      return map[indexStatus]
    }

    const formatSize = (byteSize: number) => {
      if (!byteSize) return "—"
      if (byteSize < 1024) return `${byteSize} B`
      if (byteSize < 1024 * 1024) return `${(byteSize / 1024).toFixed(1)} KB`
      return `${(byteSize / 1024 / 1024).toFixed(1)} MB`
    }

    const fetchCollections = async () => {
      collectionLoading.value = true
      const res = await getKnowledgeCollectionListApi({ page: 1, pageSize: 200 })
      collectionLoading.value = false
      if (res.code === 0) {
        collections.value = res.result.list || []
      } else {
        ElMessage.error(res.msg || "加载集合失败")
      }
    }

    const fetchDocuments = async () => {
      if (!selectedCollection.value) return
      documentLoading.value = true
      const res = await getKnowledgeDocumentListApi({
        collectionId: selectedCollection.value.collectionId,
        page: documentPage.value,
        pageSize: documentPageSize.value
      })
      documentLoading.value = false
      if (res.code === 0) {
        documents.value = res.result.list || []
        documentTotal.value = res.result.total || 0
      } else {
        ElMessage.error(res.msg || "加载文档失败")
      }
    }

    const onCollectionSelect = (row: IKnowledgeCollectionInfo | null) => {
      if (!row) return
      selectedCollection.value = row
      documentPage.value = 1
      fetchDocuments()
    }

    const onDocumentPageChange = (page: number) => {
      documentPage.value = page
      fetchDocuments()
    }

    const openCollectionDialog = (row?: IKnowledgeCollectionInfo) => {
      Object.assign(collectionForm, emptyCollectionForm())
      if (row) {
        Object.assign(collectionForm, {
          collectionId: row.collectionId,
          name: row.name,
          kind: row.kind,
          aclMode: row.aclMode,
          description: row.description,
          status: row.status,
          sort: row.sort
        })
      }
      collectionDialogVisible.value = true
    }

    const submitCollection = async () => {
      if (!collectionFormRef.value) return
      await collectionFormRef.value.validate()
      submitting.value = true
      const payload = {
        name: collectionForm.name,
        kind: collectionForm.kind || undefined,
        aclMode: collectionForm.aclMode || undefined,
        description: collectionForm.description || undefined,
        status: collectionForm.status,
        sort: collectionForm.sort
      }
      const res = collectionForm.collectionId
        ? await updateKnowledgeCollectionApi({ collectionId: collectionForm.collectionId, ...payload })
        : await createKnowledgeCollectionApi(payload)
      submitting.value = false
      if (res.code === 0) {
        ElMessage.success("已保存")
        collectionDialogVisible.value = false
        fetchCollections()
      } else {
        ElMessage.error(res.msg || "保存失败")
      }
    }

    const confirmDeleteCollection = async (row: IKnowledgeCollectionInfo) => {
      await ElMessageBox.confirm(
        `删除集合「${row.name}」会级联软删其下全部文档并清空索引，确认继续？`,
        "删除集合",
        { type: "warning" }
      )
      const res = await deleteKnowledgeCollectionApi({ collectionId: row.collectionId })
      if (res.code === 0) {
        ElMessage.success("已删除")
        if (selectedCollection.value?.collectionId === row.collectionId) {
          selectedCollection.value = null
          documents.value = []
          documentTotal.value = 0
        }
        fetchCollections()
      } else {
        ElMessage.error(res.msg || "删除失败")
      }
    }

    const openDocumentDialog = () => {
      if (!selectedCollection.value) return
      Object.assign(documentForm, emptyDocumentForm())
      documentForm.collectionId = selectedCollection.value.collectionId
      documentDialogVisible.value = true
    }

    const submitDocument = async () => {
      if (!documentFormRef.value) return
      await documentFormRef.value.validate()
      submitting.value = true
      const res = await createKnowledgeDocumentApi({
        collectionId: documentForm.collectionId,
        title: documentForm.title,
        docType: documentForm.docType || undefined,
        sourceType: documentForm.sourceType,
        sourceDocId: documentForm.sourceType === KnowledgeSourceType.DOC
          ? documentForm.sourceDocId
          : undefined,
        contentText: documentForm.sourceType === KnowledgeSourceType.FILE
          ? documentForm.contentText
          : undefined,
        syncMode: documentForm.syncMode,
        syncInterval: documentForm.syncMode === KnowledgeSyncMode.DIRECT
          ? documentForm.syncInterval
          : undefined,
        ragEnabled: documentForm.ragEnabled,
        metadataText: documentForm.metadataText || undefined
      })
      submitting.value = false
      if (res.code === 0) {
        ElMessage.success("已创建，等待索引完成")
        documentDialogVisible.value = false
        fetchDocuments()
      } else {
        ElMessage.error(res.msg || "创建失败")
      }
    }

    const reindex = async (row: IKnowledgeDocumentInfo) => {
      const res = await reindexKnowledgeDocumentApi({ documentId: row.documentId })
      if (res.code === 0) {
        ElMessage.success("已重新入队索引")
        fetchDocuments()
      } else {
        ElMessage.error(res.msg || "重新索引失败")
      }
    }

    const confirmDeleteDocument = async (row: IKnowledgeDocumentInfo) => {
      await ElMessageBox.confirm(
        `删除文档「${row.title}」会软删并清掉它的检索索引，确认继续？`,
        "删除文档",
        { type: "warning" }
      )
      const res = await deleteKnowledgeDocumentApi({ documentId: row.documentId })
      if (res.code === 0) {
        ElMessage.success("已删除")
        fetchDocuments()
      } else {
        ElMessage.error(res.msg || "删除失败")
      }
    }

    onMounted(fetchCollections)

    return {
      KnowledgeCollectionStatus,
      KnowledgeIndexStatus,
      KnowledgeSourceType,
      KnowledgeSyncMode,
      collectionLoading,
      documentLoading,
      submitting,
      collections,
      documents,
      selectedCollection,
      documentPage,
      documentPageSize,
      documentTotal,
      collectionDialogVisible,
      documentDialogVisible,
      collectionFormRef,
      documentFormRef,
      collectionForm,
      documentForm,
      collectionRules,
      documentRules,
      indexTag,
      formatSize,
      fetchCollections,
      fetchDocuments,
      onCollectionSelect,
      onDocumentPageChange,
      openCollectionDialog,
      submitCollection,
      confirmDeleteCollection,
      openDocumentDialog,
      submitDocument,
      reindex,
      confirmDeleteDocument
    }
  }
})
</script>

<style lang="less" scoped>
.agent-knowledge {
  padding: 20px;

  &__header { margin-bottom: 16px; }
  &__title { margin: 0 0 4px; }
  &__hint { margin: 0; color: #909399; font-size: 13px; }
  &__section { margin-bottom: 28px; }
  &__section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }
  &__section-head h3 { margin: 0; font-size: 15px; }
  &__count { color: #909399; font-weight: 400; }
  &__current { margin-left: 12px; color: #909399; font-size: 13px; font-weight: 400; }
  &__pagination { margin-top: 16px; justify-content: flex-end; }
  &__unit { margin-left: 8px; color: #909399; font-size: 13px; }
}
</style>
