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
 * 审核与处置：举报、工单、快捷管控、操作审计、敏感词。
 * AdminID 一律由网关注入的 Beaver-Admin-Id 头携带，前端不传。
 */

import type {
  ICreateModerationCaseReq,
  ICreateModerationCaseRes,
  ICreateSensitiveWordReq,
  ICreateSensitiveWordRes,
  IDeleteSensitiveWordReq,
  IDeleteSensitiveWordRes,
  IEscalateContentReportReq,
  IEscalateContentReportRes,
  IExecuteUserControlReq,
  IExecuteUserControlRes,
  IGetContentReportListReq,
  IGetContentReportListRes,
  IGetModerationCaseContextReq,
  IGetModerationCaseContextRes,
  IGetModerationCaseDetailReq,
  IGetModerationCaseDetailRes,
  IGetModerationCaseListReq,
  IGetModerationCaseListRes,
  IGetOperationLogListReq,
  IGetOperationLogListRes,
  IGetSensitiveWordListReq,
  IGetSensitiveWordListRes,
  IHandleModerationCaseReq,
  IHandleModerationCaseRes,
  IRejectContentReportReq,
  IRejectContentReportRes,
  IUpdateSensitiveWordReq,
  IUpdateSensitiveWordRes
} from "@/types/api/moderation"
import config from "@/config/env"
import { ajax } from "@/utils/request"

const moderationBase = `${config.baseAPI}/beaver-backend/api/admin/moderation/v1`

// ==================== 内容举报 ====================

export function getContentReportListApi(params: IGetContentReportListReq) {
  return ajax<IGetContentReportListRes>({
    method: "GET",
    url: `${moderationBase}/list_reports`,
    params
  })
}

/** 举报立案：建工单并把举报置为已立案 */
export function escalateContentReportApi(data: IEscalateContentReportReq) {
  return ajax<IEscalateContentReportRes>({
    method: "POST",
    url: `${moderationBase}/escalate_report`,
    data
  })
}

/** 驳回举报：不改动被举报内容 */
export function rejectContentReportApi(data: IRejectContentReportReq) {
  return ajax<IRejectContentReportRes>({
    method: "POST",
    url: `${moderationBase}/reject_report`,
    data
  })
}

// ==================== 处置工单 ====================

export function getModerationCaseListApi(params: IGetModerationCaseListReq) {
  return ajax<IGetModerationCaseListRes>({
    method: "GET",
    url: `${moderationBase}/list_cases`,
    params
  })
}

export function getModerationCaseDetailApi(params: IGetModerationCaseDetailReq) {
  return ajax<IGetModerationCaseDetailRes>({
    method: "GET",
    url: `${moderationBase}/case_detail`,
    params
  })
}

/** 工单处置上下文：跨域拉目标用户/消息/动态/群与关联举报 */
export function getModerationCaseContextApi(params: IGetModerationCaseContextReq) {
  return ajax<IGetModerationCaseContextRes>({
    method: "GET",
    url: `${moderationBase}/case_context`,
    params
  })
}

export function createModerationCaseApi(data: ICreateModerationCaseReq) {
  return ajax<ICreateModerationCaseRes>({
    method: "POST",
    url: `${moderationBase}/create_case`,
    data
  })
}

/** 处置工单：可同时下发多个联动管控动作 */
export function handleModerationCaseApi(data: IHandleModerationCaseReq) {
  return ajax<IHandleModerationCaseRes>({
    method: "POST",
    url: `${moderationBase}/handle_case`,
    data
  })
}

// ==================== 快捷管控 ====================

export function executeUserControlApi(data: IExecuteUserControlReq) {
  return ajax<IExecuteUserControlRes>({
    method: "POST",
    url: `${moderationBase}/execute_user_control`,
    data
  })
}

// ==================== 操作审计 ====================

export function getOperationLogListApi(params: IGetOperationLogListReq) {
  return ajax<IGetOperationLogListRes>({
    method: "GET",
    url: `${moderationBase}/list_logs`,
    params
  })
}

// ==================== 敏感词 ====================

export function getSensitiveWordListApi(params: IGetSensitiveWordListReq) {
  return ajax<IGetSensitiveWordListRes>({
    method: "GET",
    url: `${moderationBase}/list_sensitive_words`,
    params
  })
}

export function createSensitiveWordApi(data: ICreateSensitiveWordReq) {
  return ajax<ICreateSensitiveWordRes>({
    method: "POST",
    url: `${moderationBase}/create_sensitive_word`,
    data
  })
}

export function updateSensitiveWordApi(data: IUpdateSensitiveWordReq) {
  return ajax<IUpdateSensitiveWordRes>({
    method: "POST",
    url: `${moderationBase}/update_sensitive_word`,
    data
  })
}

export function deleteSensitiveWordApi(data: IDeleteSensitiveWordReq) {
  return ajax<IDeleteSensitiveWordRes>({
    method: "POST",
    url: `${moderationBase}/delete_sensitive_word`,
    data
  })
}
