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
 * 平台知识库：集合与文档的增删改查、重新索引。
 * 注意区分 knowledgeSource（agent 场景知识源，只持有集合引用）。
 */

import type {
  ICreateKnowledgeCollectionReq,
  ICreateKnowledgeCollectionRes,
  ICreateKnowledgeDocumentReq,
  ICreateKnowledgeDocumentRes,
  IDeleteKnowledgeCollectionReq,
  IDeleteKnowledgeCollectionRes,
  IDeleteKnowledgeDocumentReq,
  IDeleteKnowledgeDocumentRes,
  IGetKnowledgeCollectionListReq,
  IGetKnowledgeCollectionListRes,
  IGetKnowledgeCollectionReq,
  IGetKnowledgeCollectionRes,
  IGetKnowledgeDocumentListReq,
  IGetKnowledgeDocumentListRes,
  IGetKnowledgeDocumentReq,
  IGetKnowledgeDocumentRes,
  IReindexKnowledgeDocumentReq,
  IReindexKnowledgeDocumentRes,
  IUpdateKnowledgeCollectionReq,
  IUpdateKnowledgeCollectionRes,
  IUpdateKnowledgeDocumentReq,
  IUpdateKnowledgeDocumentRes
} from "@/types/api/knowledge"
import config from "@/config/env"
import { ajax } from "@/utils/request"

const knowledgeBase = `${config.baseAPI}/beaver-backend/api/admin/knowledge/v1`

// ==================== 集合 ====================

export function getKnowledgeCollectionListApi(params: IGetKnowledgeCollectionListReq) {
  return ajax<IGetKnowledgeCollectionListRes>({
    method: "GET",
    url: `${knowledgeBase}/collection_list`,
    params
  })
}

export function getKnowledgeCollectionApi(params: IGetKnowledgeCollectionReq) {
  return ajax<IGetKnowledgeCollectionRes>({
    method: "GET",
    url: `${knowledgeBase}/collection_detail`,
    params
  })
}

export function createKnowledgeCollectionApi(data: ICreateKnowledgeCollectionReq) {
  return ajax<ICreateKnowledgeCollectionRes>({
    method: "POST",
    url: `${knowledgeBase}/collection_create`,
    data
  })
}

export function updateKnowledgeCollectionApi(data: IUpdateKnowledgeCollectionReq) {
  return ajax<IUpdateKnowledgeCollectionRes>({
    method: "PUT",
    url: `${knowledgeBase}/collection_update`,
    data
  })
}

/** 级联软删其下文档并清索引 */
export function deleteKnowledgeCollectionApi(params: IDeleteKnowledgeCollectionReq) {
  return ajax<IDeleteKnowledgeCollectionRes>({
    method: "DELETE",
    url: `${knowledgeBase}/collection_delete`,
    data: params
  })
}

// ==================== 文档 ====================

export function getKnowledgeDocumentListApi(params: IGetKnowledgeDocumentListReq) {
  return ajax<IGetKnowledgeDocumentListRes>({
    method: "GET",
    url: `${knowledgeBase}/document_list`,
    params
  })
}

export function getKnowledgeDocumentApi(params: IGetKnowledgeDocumentReq) {
  return ajax<IGetKnowledgeDocumentRes>({
    method: "GET",
    url: `${knowledgeBase}/document_detail`,
    params
  })
}

export function createKnowledgeDocumentApi(data: ICreateKnowledgeDocumentReq) {
  return ajax<ICreateKnowledgeDocumentRes>({
    method: "POST",
    url: `${knowledgeBase}/document_create`,
    data
  })
}

export function updateKnowledgeDocumentApi(data: IUpdateKnowledgeDocumentReq) {
  return ajax<IUpdateKnowledgeDocumentRes>({
    method: "PUT",
    url: `${knowledgeBase}/document_update`,
    data
  })
}

/** 软删并同步清 OpenSearch 索引 */
export function deleteKnowledgeDocumentApi(params: IDeleteKnowledgeDocumentReq) {
  return ajax<IDeleteKnowledgeDocumentRes>({
    method: "DELETE",
    url: `${knowledgeBase}/document_delete`,
    data: params
  })
}

/** 重新入队索引 */
export function reindexKnowledgeDocumentApi(data: IReindexKnowledgeDocumentReq) {
  return ajax<IReindexKnowledgeDocumentRes>({
    method: "POST",
    url: `${knowledgeBase}/document_reindex`,
    data
  })
}
