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
  <el-dialog
    :model-value="visible"
    :title="title || '危险操作确认'"
    width="440px"
    align-center
    append-to-body
    :close-on-click-modal="false"
    @update:model-value="onVisibleChange"
  >
    <div class="confirm-danger">
      <el-icon class="confirm-danger__icon" :class="{ 'confirm-danger__icon--safe': !danger }">
        <WarningFilled />
      </el-icon>
      <div class="confirm-danger__text">
        <p class="confirm-danger__action">确认{{ action }}{{ target }}？</p>
        <p class="confirm-danger__tip">{{ tip || "此操作不可撤销，请谨慎操作。" }}</p>
      </div>
    </div>

    <template #footer>
      <el-button @click="cancel">取消</el-button>
      <el-button :type="danger ? 'danger' : 'primary'" :loading="loading" @click="confirm">
        {{ confirmText || "确认" }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts">
import { WarningFilled } from "@element-plus/icons-vue"

/**
 * 危险操作确认弹窗：统一「操作 + 对象 + 不可撤销提示」文案格式。
 * 用法：<confirm-danger v-model:visible="..." action="删除" target="用户「张三」" @confirm="..." />
 */
export default defineComponent({
  name: "ConfirmDanger",
  components: { WarningFilled },
  props: {
    visible: { type: Boolean, default: false },
    title: { type: String, default: "危险操作确认" },
    /** 操作，例如「删除」「批量禁用」 */
    action: { type: String, required: true },
    /** 操作对象，例如「用户「张三」」「选中的 3 个用户」 */
    target: { type: String, default: "" },
    /** 补充说明，默认是不可撤销提示；可逆操作可自行覆盖 */
    tip: { type: String, default: "" },
    confirmText: { type: String, default: "确认" },
    danger: { type: Boolean, default: true },
    loading: { type: Boolean, default: false }
  },
  emits: ["update:visible", "confirm", "cancel"],
  setup(_props, { emit }) {
    const onVisibleChange = (value: boolean) => emit("update:visible", value)
    const confirm = () => emit("confirm")
    const cancel = () => {
      emit("cancel")
      emit("update:visible", false)
    }
    return { onVisibleChange, confirm, cancel }
  }
})
</script>

<style lang="less" scoped>
.confirm-danger {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.confirm-danger__icon {
  flex-shrink: 0;
  margin-top: 2px;
  font-size: 22px;
  color: var(--el-color-danger);
}

.confirm-danger__icon--safe {
  color: var(--el-color-primary);
}

.confirm-danger__text {
  min-width: 0;
}

.confirm-danger__action {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.6;
  color: var(--el-text-color-primary);
}

.confirm-danger__tip {
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--el-text-color-secondary);
}
</style>
