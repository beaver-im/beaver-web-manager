/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-manager
 * https://github.com/beaver-im/beaver-web-manager
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * 契约来源：beaver-server-backend/app/admin/admin_api/api/knowledge.api
 * 平台知识库（collection + document），与 agent 场景知识源（knowledgeSource）是两层：
 * 集合/文档归 platform 域，知识源只持有集合引用。
 */

/** 集合状态 */
export enum KnowledgeCollectionStatus {
  ENABLED = 1,
  DISABLED = 2
}

/** 文档索引状态 */
export enum KnowledgeIndexStatus {
  PENDING = "pending",
  INDEXING = "indexing",
  READY = "ready",
  FAILED = "failed"
}

/** 文档来源 */
export enum KnowledgeSourceType {
  DOC = "doc", // 平台在线文档
  FILE = "file" // 上传文件
}

/** 同步方式 */
export enum KnowledgeSyncMode {
  IMPORT = "import", // 单次导入
  DIRECT = "direct" // 自动同步
}

export interface IKnowledgeCollectionInfo {
  id: number
  collectionId: string
  /** 父集合ID，空为根；仅两层 */
  parentId: string
  name: string
  /** docs | faq | ... */
  kind: string
  /** user_scoped | internal */
  aclMode: string
  /** JSON：分段/检索/embedding 配置 */
  indexConfig: string
  description: string
  ownerUserId: string
  status: number
  sort: number
}

export interface IKnowledgeDocumentInfo {
  id: number
  documentId: string
  collectionId: string
  title: string
  mediaType: string
  /** guide | policy | faq | product */
  docType: string
  byteSize: number
  /** doc 平台在线文档 | file 上传文件 */
  sourceType: string
  sourceDocId: string
  sourceRevision: string
  /** import 单次导入 | direct 自动同步 */
  syncMode: string
  syncInterval: number
  lastSyncedAt: string
  metadataText: string
  ragEnabled: boolean
  /** pending | indexing | ready | failed */
  indexStatus: string
  indexRetryCount: number
  indexError: string
  indexedAt: string
  status: number
}

// ==================== 集合 ====================

export interface IGetKnowledgeCollectionListReq {
  status?: number
  page?: number
  pageSize?: number
}

export interface IGetKnowledgeCollectionListRes {
  total: number
  list: IKnowledgeCollectionInfo[]
}

export interface IGetKnowledgeCollectionReq {
  collectionId: string
}

export interface IGetKnowledgeCollectionRes {
  collection: IKnowledgeCollectionInfo
}

export interface ICreateKnowledgeCollectionReq {
  parentId?: string
  name: string
  kind?: string
  aclMode?: string
  indexConfig?: string
  description?: string
  status?: number
  sort?: number
}

export interface ICreateKnowledgeCollectionRes {
  collectionId: string
}

export interface IUpdateKnowledgeCollectionReq {
  collectionId: string
  name?: string
  kind?: string
  aclMode?: string
  indexConfig?: string
  description?: string
  status?: number
  sort?: number
}

export interface IUpdateKnowledgeCollectionRes {}

export interface IDeleteKnowledgeCollectionReq {
  collectionId: string
}

export interface IDeleteKnowledgeCollectionRes {}

// ==================== 文档 ====================

export interface IGetKnowledgeDocumentListReq {
  collectionId?: string
  indexStatus?: string
  status?: number
  page?: number
  pageSize?: number
}

export interface IGetKnowledgeDocumentListRes {
  total: number
  list: IKnowledgeDocumentInfo[]
}

export interface IGetKnowledgeDocumentReq {
  documentId: string
}

export interface IGetKnowledgeDocumentRes {
  document: IKnowledgeDocumentInfo
}

export interface ICreateKnowledgeDocumentReq {
  collectionId: string
  title: string
  mediaType?: string
  docType?: string
  /** doc | file，空则按 sourceDocId 推断 */
  sourceType?: string
  /** 平台在线文档ID（sourceType=doc 时必填） */
  sourceDocId?: string
  syncMode?: string
  syncInterval?: number
  /** 上传文件解析正文（sourceType=file 时必填；doc 来源忽略） */
  contentText?: string
  metadataText?: string
  ragEnabled?: boolean
}

export interface ICreateKnowledgeDocumentRes {
  documentId: string
}

export interface IUpdateKnowledgeDocumentReq {
  documentId: string
  title?: string
  docType?: string
  sourceDocId?: string
  syncMode?: string
  syncInterval?: number
  contentText?: string
  metadataText?: string
  ragEnabled?: boolean
  status?: number
}

export interface IUpdateKnowledgeDocumentRes {}

export interface IDeleteKnowledgeDocumentReq {
  documentId: string
}

export interface IDeleteKnowledgeDocumentRes {}

export interface IReindexKnowledgeDocumentReq {
  documentId: string
}

export interface IReindexKnowledgeDocumentRes {}
