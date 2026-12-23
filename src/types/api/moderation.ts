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
 * 契约来源：beaver-server-backend/app/admin/admin_api/api/moderation.api
 * 枚举值取自 admin_models（content_report.status / admin_moderation_case / admin_sensitive_word）。
 */

/** 内容举报状态 */
export enum ReportStatus {
  PENDING = 1, // 待处理
  ACCEPTED = 2, // 已立案
  REJECTED = 3, // 已驳回
  RESOLVED = 4 // 已处理完成
}

/** 工单来源 */
export enum CaseSource {
  REPORT = 1, // 举报立案
  FEEDBACK = 2, // 反馈转入
  MANUAL = 3 // 手工创建
}

/** 工单状态 */
export enum CaseStatus {
  PENDING = 1, // 待处理
  PROCESSING = 2, // 处理中
  RESOLVED = 3, // 已解决
  REJECTED = 4, // 已驳回
}

/** 处置对象类型 */
export enum CaseTargetType {
  USER = 1, // 用户
  MESSAGE = 2, // 消息
  MOMENT = 3, // 动态
  GROUP = 4 // 群组
}

/** 举报对象类型：与 content_report.target_type 一致，语义同 CaseTargetType */
export enum ReportTargetType {
  USER = 1,
  MESSAGE = 2,
  MOMENT = 3,
  GROUP = 4
}

/** 举报原因：content_report.reason_type */
export enum ReportReasonType {
  SPAM = 1, // 垃圾信息
  HARASSMENT = 2, // 骚扰
  ILLEGAL = 3, // 违法
  OTHER = 4 // 其他
}

/** 敏感词等级：服务端 admin_sensitive_word.level 注释为 1低 2中 3高 */
export enum SensitiveWordLevel {
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3
}

/**
 * 处置动作。取值与 moderation/control.go 的 switch 分支一一对应；
 * target / extra 的含义随动作变化（见各分支注释）。
 */
export enum ControlAction {
  BAN_USER = "ban_user", // target = userId
  UNBAN_USER = "unban_user", // target = userId
  DELETE_MESSAGE = "delete_message", // target = messageId
  CLEAR_CONVERSATION = "clear_conversation", // target = conversationId
  DELETE_MOMENT = "delete_moment", // target = momentId
  DISSOLVE_GROUP = "dissolve_group", // target = groupId
  KICK_MEMBER = "kick_member" // target = userId, extra = groupId
}

// ==================== 内容举报 ====================

export interface IContentReportInfo {
  id: number
  reporterUserId: string
  reporterName: string
  targetType: number
  targetId: string
  reasonType: number
  content: string
  status: number
  caseId: number
  createdAt: string
}

export interface IGetContentReportListReq {
  page?: number
  pageSize?: number
  status?: number
  targetType?: number
  targetId?: string
}

export interface IGetContentReportListRes {
  list: IContentReportInfo[]
  total: number
}

/** AdminID 由网关注入的 Beaver-Admin-Id 头携带，前端不传 */
export interface IEscalateContentReportReq {
  reportId: number
  priority?: number
}

export interface IEscalateContentReportRes {
  caseId: number
  caseNo: string
}

export interface IRejectContentReportReq {
  reportId: number
  handleRemark?: string
}

export interface IRejectContentReportRes {}

// ==================== 处置工单 ====================

export interface IModerationCaseInfo {
  id: number
  caseNo: string
  source: number
  sourceId: number
  targetType: number
  targetId: string
  title: string
  description: string
  priority: number
  status: number
  handlerId: string
  handleRemark: string
  handleTime: string
  createdAt: string
}

export interface IGetModerationCaseListReq {
  page?: number
  pageSize?: number
  status?: number
  targetType?: number
  keyword?: string
}

export interface IGetModerationCaseListRes {
  list: IModerationCaseInfo[]
  total: number
}

export interface IGetModerationCaseDetailReq {
  id: number
}

export interface IGetModerationCaseDetailRes {
  case: IModerationCaseInfo
}

export interface ICaseContextUser {
  userId: string
  nickName: string
  email: string
  status: number
}

export interface ICaseContextMessage {
  messageId: string
  conversationId: string
  sendUserId: string
  sendUserName: string
  msgPreview: string
  isDeleted: boolean
  createTime: string
}

export interface ICaseContextMoment {
  momentId: string
  userId: string
  content: string
}

export interface ICaseContextGroup {
  groupId: string
  title: string
  status: number
}

export interface IGetModerationCaseContextReq {
  id: number
}

export interface IGetModerationCaseContextRes {
  case: IModerationCaseInfo
  targetUser?: ICaseContextUser
  targetMessage?: ICaseContextMessage
  targetMoment?: ICaseContextMoment
  targetGroup?: ICaseContextGroup
  relatedReports: IContentReportInfo[]
  recentMessages: ICaseContextMessage[]
}

export interface ICreateModerationCaseReq {
  targetType: number
  targetId: string
  title: string
  description?: string
  priority?: number
}

export interface ICreateModerationCaseRes {
  caseId: number
  caseNo: string
}

export interface IModerationControlAction {
  action: string
  target?: string
  reason?: string
  extra?: string
}

export interface IHandleModerationCaseReq {
  id: number
  status: number
  handleRemark?: string
  actions?: IModerationControlAction[]
}

export interface IHandleModerationCaseRes {}

// ==================== 快捷管控 ====================

export interface IExecuteUserControlReq {
  userId: string
  action: string
  reason?: string
  caseId?: number
}

export interface IExecuteUserControlRes {}

// ==================== 操作审计 ====================

export interface IOperationLogInfo {
  id: number
  operatorId: string
  action: string
  targetType: string
  targetId: string
  caseId: number
  detail: string
  result: string
  errorMessage: string
  createdAt: string
}

export interface IGetOperationLogListReq {
  page?: number
  pageSize?: number
  operatorId?: string
  action?: string
  /** 多动作过滤，服务端按逗号分隔匹配 */
  actions?: string
  targetType?: string
  targetId?: string
  caseId?: number
}

export interface IGetOperationLogListRes {
  list: IOperationLogInfo[]
  total: number
}

// ==================== 敏感词 ====================

export interface ISensitiveWordInfo {
  id: number
  word: string
  category: string
  level: number
  isActive: boolean
  remark: string
  createdAt: string
}

export interface IGetSensitiveWordListReq {
  page?: number
  pageSize?: number
  keyword?: string
  isActive?: boolean
}

export interface IGetSensitiveWordListRes {
  list: ISensitiveWordInfo[]
  total: number
}

export interface ICreateSensitiveWordReq {
  word: string
  category?: string
  level?: number
  remark?: string
}

export interface ICreateSensitiveWordRes {
  id: number
}

export interface IUpdateSensitiveWordReq {
  id: number
  word?: string
  category?: string
  level?: number
  isActive?: boolean
  remark?: string
}

export interface IUpdateSensitiveWordRes {}

export interface IDeleteSensitiveWordReq {
  id: number
}

export interface IDeleteSensitiveWordRes {}
