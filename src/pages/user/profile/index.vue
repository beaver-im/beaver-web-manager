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
  <div v-loading="loading" class="user-profile">
    <template v-if="profile">
      <!-- 实体头：身份 + 关键数字 + 主操作（封禁/解封），次级操作收进下拉 -->
      <header class="user-profile__header">
        <el-button link class="user-profile__back" @click="goBack">
          <el-icon><ArrowLeft /></el-icon>返回
        </el-button>

        <el-avatar :size="52" class="user-profile__avatar">{{ profile.nickName?.charAt(0) || "U" }}</el-avatar>

        <div class="user-profile__identity">
          <div class="user-profile__title-row">
            <h2 class="user-profile__title">{{ profile.nickName || profile.userId }}</h2>
            <el-tag :type="profile.status === 2 ? 'danger' : 'success'" size="small" effect="dark">
              {{ profile.status === 2 ? "禁用" : "正常" }}
            </el-tag>
          </div>
          <p class="user-profile__meta">{{ profile.userId }} · {{ profile.email || "无邮箱" }}</p>
          <div class="user-profile__stats">
            <span class="user-profile__stat"><strong>{{ data.friendTotal }}</strong> 好友</span>
            <span class="user-profile__stat"><strong>{{ data.groupTotal }}</strong> 群聊</span>
            <span class="user-profile__stat"><strong>{{ data.circleTotal }}</strong> 圈子</span>
            <span class="user-profile__stat"><strong>{{ data.momentTotal }}</strong> 动态</span>
          </div>
        </div>

        <div class="user-profile__actions">
          <el-button
            v-if="profile.status === 2"
            type="success"
            :loading="controlLoading"
            @click="handleUnban"
          >
            解封账号
          </el-button>
          <el-button v-else type="danger" :loading="controlLoading" @click="handleBan">封禁账号</el-button>

          <el-dropdown trigger="click" @command="onMoreCommand">
            <el-button>
              更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="appeals">申诉记录</el-dropdown-item>
                <el-dropdown-item command="friendRequests">好友申请</el-dropdown-item>
                <el-dropdown-item command="compliance">举报与黑名单</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <!-- 单层 Tab：资料 / 关系 / 合规 -->
      <el-tabs v-model="activeTab" class="user-profile__tabs" @tab-change="onTabChange">
        <!-- 资料：基础信息 / 标签 / 来源 / 时间 -->
        <el-tab-pane label="资料" name="profile">
          <div class="user-profile__profile">
            <div v-loading="loading" class="user-profile__card">
              <h3 class="user-profile__card-title">基础信息</h3>
              <el-descriptions :column="2" border size="small">
                <el-descriptions-item label="用户ID">{{ profile.userId }}</el-descriptions-item>
                <el-descriptions-item label="昵称">{{ profile.nickName || "-" }}</el-descriptions-item>
                <el-descriptions-item label="邮箱">{{ profile.email || "-" }}</el-descriptions-item>
                <el-descriptions-item label="个性签名">{{ profile.abstract || "-" }}</el-descriptions-item>
                <el-descriptions-item label="来源">{{ sourceLabel(profile.source) }}</el-descriptions-item>
                <el-descriptions-item label="创建时间">{{ formatTime(profile.createTime) || "-" }}</el-descriptions-item>
              </el-descriptions>
            </div>

            <div class="user-profile__card">
              <h3 class="user-profile__card-title">标签</h3>
              <div class="user-profile__tag-list">
                <el-tag :type="profile.status === 2 ? 'danger' : 'success'" size="small">
                  {{ profile.status === 2 ? "已禁用" : "正常" }}
                </el-tag>
                <el-tag type="info" size="small">{{ sourceLabel(profile.source) }}</el-tag>
                <el-tag type="info" size="small">{{ data.sessionTotal }} 个会话</el-tag>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 关系：左列表 + 右详情；五种关系由顶部下拉筛选切换 -->
        <el-tab-pane label="关系" name="relation">
          <div class="user-profile__body">
            <aside class="user-profile__relations">
              <div class="user-profile__relations-head">
                <el-select v-model="relationMode" size="small" class="user-profile__mode" @change="onModeChange">
                  <el-option label="私聊" value="private" />
                  <el-option label="群聊" value="groups" />
                  <el-option label="圈子" value="circles" />
                  <el-option label="动态" value="moments" />
                  <el-option label="表情" value="emojis" />
                </el-select>
                <el-input
                  v-model="relationKeyword"
                  placeholder="搜索名称 / ID"
                  clearable
                  size="small"
                  class="user-profile__search"
                />
                <el-button v-if="relationMode === 'private'" link type="primary" size="small" @click="friendRequestsVisible = true">
                  好友申请
                </el-button>
              </div>

              <div v-loading="sidebarLoading" class="user-profile__relation-list">
                <template v-if="relationMode === 'private' || relationMode === 'groups'">
                  <div
                    v-for="item in filteredRelations"
                    :key="item.key"
                    class="user-profile__relation-item"
                    :class="{ active: activeRelation?.key === item.key }"
                    @click="selectRelation(item)"
                  >
                    <div class="user-profile__relation-top">
                      <el-tag size="small" :type="item.conversationType === 1 ? 'primary' : 'success'">
                        {{ item.conversationType === 1 ? "私聊" : "群聊" }}
                      </el-tag>
                      <span v-if="item.lastMessageTime" class="user-profile__relation-time">{{ formatTime(item.lastMessageTime) }}</span>
                    </div>
                    <div class="user-profile__relation-title">{{ item.title }}</div>
                    <div class="user-profile__relation-preview">{{ item.subtitle }}</div>
                    <div v-if="item.messageCount != null" class="user-profile__relation-meta">{{ item.messageCount }} 条消息</div>
                    <div class="user-profile__relation-actions" @click.stop>
                      <el-button v-if="item.peerUserId" link type="primary" size="small" @click="goUser(item.peerUserId)">用户360</el-button>
                    </div>
                  </div>
                  <el-empty v-if="!sidebarLoading && !filteredRelations.length" :description="emptyRelationHint" :image-size="64" />
                </template>

                <template v-else-if="relationMode === 'circles'">
                  <div
                    v-for="c in filteredCircles"
                    :key="c.circleId"
                    class="user-profile__relation-item"
                    :class="{ active: activeCircleId === c.circleId }"
                    @click="selectCircle(c.circleId)"
                  >
                    <div class="user-profile__relation-top">
                      <el-tag size="small" :type="c.isDeleted ? 'danger' : 'success'">{{ c.isDeleted ? "已解散" : "正常" }}</el-tag>
                      <el-tag size="small" type="info">{{ roleLabel(c.role || 0) }}</el-tag>
                    </div>
                    <div class="user-profile__relation-title">{{ c.name || c.circleId }}</div>
                    <div class="user-profile__relation-meta">{{ c.memberCount }} 成员 · {{ c.postCount }} 帖子</div>
                  </div>
                  <el-empty v-if="!sidebarLoading && !circleList.length" description="该用户暂无圈子" :image-size="64" />
                </template>

                <template v-else-if="relationMode === 'moments'">
                  <div
                    v-for="m in filteredMoments"
                    :key="m.momentId"
                    class="user-profile__relation-item"
                    :class="{ active: activeMomentId === m.momentId }"
                    @click="selectMoment(m.momentId)"
                  >
                    <div class="user-profile__relation-top">
                      <el-tag size="small" :type="m.isDeleted ? 'danger' : 'success'">{{ m.isDeleted ? "已删" : "正常" }}</el-tag>
                      <span class="user-profile__relation-time">{{ formatTime(m.createdAt) }}</span>
                    </div>
                    <div class="user-profile__relation-title">{{ m.content || m.momentId }}</div>
                    <div class="user-profile__relation-meta">{{ m.commentCount }} 评论 · {{ m.likeCount }} 点赞</div>
                  </div>
                  <el-empty v-if="!sidebarLoading && !momentList.length" description="该用户暂无动态" :image-size="64" />
                </template>

                <template v-else-if="relationMode === 'emojis'">
                  <div
                    v-for="e in filteredEmojis"
                    :key="e.emojiId"
                    class="user-profile__relation-item"
                    :class="{ active: activeEmoji?.emojiId === e.emojiId }"
                    @click="selectEmoji(e)"
                  >
                    <div class="user-profile__relation-title">{{ e.title }}</div>
                    <div class="user-profile__relation-meta">{{ e.createTime }}</div>
                  </div>
                  <el-empty v-if="!sidebarLoading && !emojiList.length" description="该用户暂无表情" :image-size="64" />
                </template>
              </div>
            </aside>

            <ChatAuditPanel
              v-if="relationMode === 'private'"
              :conversation-id="activeConversationId"
              :title="activeConversationTitle"
              :participant-names="activeParticipantNames"
              @cleared="loadRelations"
            />
            <UserGroupPanel
              v-else-if="relationMode === 'groups' && activeGroupId"
              :group-id="activeGroupId"
              :conversation-id="activeConversationId || ''"
              @go-user="goUser"
              @changed="loadRelations"
            />
            <UserCirclePanel
              v-else-if="relationMode === 'circles'"
              :circle-id="activeCircleId"
              @go-user="goUser"
              @changed="onCircleChanged"
            />
            <UserMomentPanel
              v-else-if="relationMode === 'moments'"
              :moment-id="activeMomentId"
              @deleted="onMomentDeleted"
              @go-user="goUser"
            />
            <UserEmojiPanel
              v-else-if="relationMode === 'emojis'"
              :emoji="activeEmoji"
              @deleted="onEmojiDeleted"
            />
          </div>
        </el-tab-pane>

        <!-- 合规：举报 / 黑名单 / 好友申请 / 申诉，原先散在抽屉和弹窗 -->
        <el-tab-pane label="合规" name="compliance">
          <div class="user-profile__compliance">
            <section class="user-profile__card">
              <div class="user-profile__card-head">
                <h3 class="user-profile__card-title">举报记录（{{ data.reports.length }}）</h3>
              </div>
              <div v-for="r in data.reports" :key="r.id" class="user-profile__extra-item">
                <p>{{ targetTypeLabel(r.targetType) }} · {{ r.targetId }}</p>
                <div class="user-profile__extra-meta">
                  <span>{{ r.createdAt }}</span>
                </div>
              </div>
              <el-empty v-if="!data.reports.length" description="暂无举报" :image-size="60" />
            </section>

            <section class="user-profile__card">
              <div class="user-profile__card-head">
                <h3 class="user-profile__card-title">黑名单（{{ data.blocks.length }}）</h3>
              </div>
              <div v-for="b in data.blocks" :key="b.id" class="user-profile__extra-item">
                <p>{{ b.blockedUserName }} ({{ b.blockedUserId }})</p>
                <div class="user-profile__extra-meta">
                  <span>{{ b.createTime }}</span>
                  <el-button link type="primary" @click="goUser(b.blockedUserId)">用户360</el-button>
                </div>
              </div>
              <el-empty v-if="!data.blocks.length" description="暂无拉黑" :image-size="60" />
            </section>

            <section class="user-profile__card">
              <div class="user-profile__card-head">
                <h3 class="user-profile__card-title">好友申请</h3>
                <el-button type="primary" plain size="small" @click="goFriendRequests">查看好友申请</el-button>
              </div>
              <p class="user-profile__card-hint">该用户发出与收到的好友申请记录，可在弹窗中逐条审核。</p>
            </section>

            <section class="user-profile__card">
              <div class="user-profile__card-head">
                <h3 class="user-profile__card-title">申诉</h3>
                <el-button type="primary" plain size="small" @click="goAppeals">查看申诉记录</el-button>
              </div>
              <p class="user-profile__card-hint">跳转安全中心的申诉列表，按用户 ID 过滤该用户的申诉。</p>
            </section>
          </div>
        </el-tab-pane>
      </el-tabs>
    </template>

    <el-empty v-else-if="!loading" description="用户不存在或加载失败" />

    <UserFriendRequestsDialog v-model:visible="friendRequestsVisible" :user-id="userId" />
  </div>
</template>

<script lang="ts">
import type { CircleInfo } from "@/types/api/circle"
import type { IChatSessionInfo } from "@/types/api/chat"
import type { IEmojiInfo } from "@/types/api/emoji"
import type { IFriendInfo } from "@/types/api/friend"
import type { MomentInfo } from "@/types/api/moment"
import type { IGetUserOperationsProfileRes } from "@/types/api/operations"
import { ArrowDown, ArrowLeft } from "@element-plus/icons-vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { getUserOperationsProfileApi } from "@/api/operations"
import { executeUserControlApi } from "@/api/moderation"
import { getFriendListApi } from "@/api/friend"
import { getChatSessionListApi } from "@/api/chat"
import { getEmojiListApi } from "@/api/emoji"
import { getMomentListApi } from "@/api/moment"
import { getCircleListApi } from "@/api/circle"
import ChatAuditPanel from "./components/chatAuditPanel.vue"
import UserGroupPanel from "./components/userGroupPanel.vue"
import UserCirclePanel from "./components/userCirclePanel.vue"
import UserFriendRequestsDialog from "./components/userFriendRequestsDialog.vue"
import UserEmojiPanel from "./components/userEmojiPanel.vue"
import UserMomentPanel from "./components/userMomentPanel.vue"
import { buildGroupConversationCandidates, buildPrivateConversationId } from "@/utils/conversation"

type RelationMode = "private" | "groups" | "circles" | "moments" | "emojis"
type ProfileTab = "profile" | "relation" | "compliance"

const TAB_VALUES: ProfileTab[] = ["profile", "relation", "compliance"]
const RELATION_VALUES: RelationMode[] = ["private", "groups", "circles", "moments", "emojis"]

interface IRelationItem {
  key: string
  kind: "session" | "friend" | "group"
  title: string
  subtitle: string
  conversationId: string
  conversationType: number
  lastMessage?: string
  lastMessageTime?: string
  messageCount?: number
  peerUserId?: string
  groupId?: string
  participantNames?: string[]
}

const emptyData = (): IGetUserOperationsProfileRes => ({
  profile: { userId: "", nickName: "", email: "", avatar: "", abstract: "", status: 1, source: 1, createTime: "" },
  friendTotal: 0, groupTotal: 0, sessionTotal: 0, momentTotal: 0, circleTotal: 0, reportTotal: 0, blockTotal: 0,
  friends: [], groups: [], circles: [], sessions: [], moments: [], reports: [], blocks: []
})

export default defineComponent({
  name: "UserProfile",
  components: {
    ArrowDown,
    ArrowLeft,
    ChatAuditPanel,
    UserMomentPanel,
    UserEmojiPanel,
    UserGroupPanel,
    UserCirclePanel,
    UserFriendRequestsDialog
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const loading = ref(false)
    const sidebarLoading = ref(false)
    const controlLoading = ref(false)
    const data = ref<IGetUserOperationsProfileRes>(emptyData())

    // 页面唯一 query：?tab=profile|relation|compliance&id=<userId>；旧 query 仅在读取时映射
    const activeTab = ref<ProfileTab>("profile")
    const relationMode = ref<RelationMode>("private")
    const relationKeyword = ref("")
    const relationItems = ref<IRelationItem[]>([])
    const activeRelation = ref<IRelationItem | null>(null)

    const momentList = ref<MomentInfo[]>([])
    const activeMomentId = ref("")

    const circleList = ref<(CircleInfo & { role?: number })[]>([])
    const activeCircleId = ref("")

    const emojiList = ref<IEmojiInfo[]>([])
    const activeEmoji = ref<IEmojiInfo | null>(null)

    const friendRequestsVisible = ref(false)

    const userId = computed(() => (route.params.userId || route.query.id || "") as string)
    const profile = computed(() => data.value.profile?.userId ? data.value.profile : null)

    const activeConversationId = computed(() => activeRelation.value?.conversationId || null)
    const activeGroupId = computed(() => activeRelation.value?.groupId || "")
    const activeConversationTitle = computed(() => activeRelation.value?.title || "")
    const activeParticipantNames = computed(() => activeRelation.value?.participantNames || [])

    const emptyRelationHint = computed(() => {
      const map: Record<RelationMode, string> = {
        private: "该用户暂无私聊",
        groups: "该用户暂无群聊",
        circles: "该用户暂无圈子",
        moments: "该用户暂无动态",
        emojis: "该用户暂无表情"
      }
      return map[relationMode.value]
    })

    const filteredRelations = computed(() => {
      const kw = relationKeyword.value.trim().toLowerCase()
      let list = relationItems.value
      if (relationMode.value === "private") {
        list = list.filter(i => i.kind === "friend" || (i.kind === "session" && i.conversationType === 1))
      } else {
        list = list.filter(i => i.kind === "group" || (i.kind === "session" && i.conversationType === 2))
      }
      if (!kw) return list
      return list.filter(i =>
        i.title.toLowerCase().includes(kw) ||
        i.subtitle.toLowerCase().includes(kw) ||
        i.conversationId.toLowerCase().includes(kw) ||
        (i.peerUserId || "").toLowerCase().includes(kw) ||
        (i.groupId || "").toLowerCase().includes(kw)
      )
    })

    const filteredMoments = computed(() => {
      const kw = relationKeyword.value.trim().toLowerCase()
      if (!kw) return momentList.value
      return momentList.value.filter(m =>
        (m.content || "").toLowerCase().includes(kw) ||
        m.momentId.toLowerCase().includes(kw)
      )
    })

    const filteredCircles = computed(() => {
      const kw = relationKeyword.value.trim().toLowerCase()
      if (!kw) return circleList.value
      return circleList.value.filter(c =>
        (c.name || "").toLowerCase().includes(kw) ||
        c.circleId.toLowerCase().includes(kw)
      )
    })

    const filteredEmojis = computed(() => {
      const kw = relationKeyword.value.trim().toLowerCase()
      if (!kw) return emojiList.value
      return emojiList.value.filter(e =>
        (e.title || "").toLowerCase().includes(kw) ||
        e.emojiId.toLowerCase().includes(kw)
      )
    })

    const formatTime = (t: string) => {
      if (!t) return ""
      try {
        return new Date(t).toLocaleString()
      } catch {
        return t
      }
    }

    const sourceLabel = (source: number) => {
      const map: Record<number, string> = { 1: "注册", 2: "管理员创建", 3: "导入" }
      return map[source] || `来源${source}`
    }

    const targetTypeLabel = (t: number) => {
      const map: Record<number, string> = { 1: "用户", 2: "消息", 3: "动态", 4: "群组", 5: "圈子" }
      return map[t] || `类型${t}`
    }

    const roleLabel = (role: number) => {
      const map: Record<number, string> = { 1: "圈主", 2: "管理员", 3: "成员" }
      return map[role] || "成员"
    }

    const getPeerFromFriend = (f: IFriendInfo) => {
      if (f.sendUserId === userId.value) {
        return { peerUserId: f.revUserId, peerUserName: f.revUserName }
      }
      return { peerUserId: f.sendUserId, peerUserName: f.sendUserName }
    }

    const sessionToRelation = (s: IChatSessionInfo): IRelationItem => ({
      key: `session-${s.conversationId}`,
      kind: "session",
      title: s.title,
      subtitle: s.lastMessage || "暂无消息",
      conversationId: s.conversationId,
      conversationType: s.conversationType,
      lastMessage: s.lastMessage,
      lastMessageTime: s.lastMessageTime,
      messageCount: s.messageCount,
      peerUserId: s.conversationType === 1 ? s.peerUserId : undefined,
      groupId: s.conversationType === 2 ? s.peerUserId || s.conversationId.replace(/^group_/, "") : undefined,
      participantNames: s.participantNames
    })

    const buildRelations = (sessions: IChatSessionInfo[], friends: IFriendInfo[]) => {
      const items: IRelationItem[] = []
      const sessionMap = new Map<string, IChatSessionInfo>()
      for (const s of sessions) {
        sessionMap.set(s.conversationId, s)
        items.push(sessionToRelation(s))
      }

      for (const f of friends) {
        const { peerUserId, peerUserName } = getPeerFromFriend(f)
        const convId = buildPrivateConversationId(userId.value, peerUserId)
        if (sessionMap.has(convId)) continue
        items.push({
          key: `friend-${peerUserId}`,
          kind: "friend",
          title: peerUserName || peerUserId,
          subtitle: "点击查看与该好友的聊天记录",
          conversationId: convId,
          conversationType: 1,
          peerUserId,
          participantNames: [profile.value?.nickName || userId.value, peerUserName || peerUserId]
        })
      }

      const groupSeen = new Set<string>()
      for (const s of sessions) {
        if (s.conversationType !== 2) continue
        groupSeen.add(s.peerUserId || s.conversationId.replace(/^group_/, ""))
      }
      for (const g of data.value.groups || []) {
        if (groupSeen.has(g.groupId)) continue
        items.push({
          key: `group-${g.groupId}`,
          kind: "group",
          title: g.title || g.groupId,
          subtitle: "点击查看群聊记录",
          conversationId: buildGroupConversationCandidates(g.groupId)[0],
          conversationType: 2,
          groupId: g.groupId
        })
      }

      items.sort((a, b) => {
        const ta = a.lastMessageTime ? new Date(a.lastMessageTime).getTime() : 0
        const tb = b.lastMessageTime ? new Date(b.lastMessageTime).getTime() : 0
        return tb - ta
      })
      relationItems.value = items
    }

    const loadRelations = async () => {
      if (!userId.value) return
      sidebarLoading.value = true
      const [sessionRes, friendRes] = await Promise.all([
        getChatSessionListApi({ userId: userId.value, page: 1, pageSize: 200 }),
        getFriendListApi({ userId: userId.value, page: 1, pageSize: 500, isDeleted: false })
      ])
      sidebarLoading.value = false
      const sessions = sessionRes.code === 0 ? sessionRes.result.list || [] : []
      const friends = friendRes.code === 0 ? friendRes.result.list || [] : []
      buildRelations(sessions, friends)
    }

    const loadMoments = async () => {
      if (!userId.value) return
      sidebarLoading.value = true
      const res = await getMomentListApi({ page: 1, limit: 100, userId: userId.value })
      sidebarLoading.value = false
      if (res.code === 0) {
        momentList.value = res.result.list || []
        if (!activeMomentId.value && momentList.value.length) {
          activeMomentId.value = momentList.value[0].momentId
        }
      } else {
        momentList.value = []
        ElMessage.error(res.msg || "加载动态失败")
      }
    }

    const loadCircles = async () => {
      if (!userId.value) return
      sidebarLoading.value = true
      const res = await getCircleListApi({ page: 1, limit: 100, userId: userId.value })
      sidebarLoading.value = false
      if (res.code === 0) {
        circleList.value = (res.result.list || []).map(c => {
          const ops = data.value.circles?.find(o => o.circleId === c.circleId)
          return { ...c, role: ops?.role || 0 }
        })
        if (!activeCircleId.value && circleList.value.length) {
          activeCircleId.value = circleList.value[0].circleId
        }
      } else {
        circleList.value = []
        ElMessage.error(res.msg || "加载圈子失败")
      }
    }

    const loadEmojis = async () => {
      if (!userId.value) return
      sidebarLoading.value = true
      const res = await getEmojiListApi({ page: 1, pageSize: 100, authorId: userId.value })
      sidebarLoading.value = false
      if (res.code === 0) {
        emojiList.value = res.result.list || []
        if (!activeEmoji.value && emojiList.value.length) {
          activeEmoji.value = emojiList.value[0]
        }
      } else {
        emojiList.value = []
        ElMessage.error(res.msg || "加载表情失败")
      }
    }

    const onModeChange = () => {
      relationKeyword.value = ""
      if (relationMode.value === "moments") {
        loadMoments()
      } else if (relationMode.value === "circles") {
        loadCircles()
      } else if (relationMode.value === "emojis") {
        loadEmojis()
      }
    }

    const selectRelation = (item: IRelationItem) => {
      activeRelation.value = item
    }

    const selectMoment = (momentId: string) => {
      activeMomentId.value = momentId
    }

    const selectCircle = (circleId: string) => {
      activeCircleId.value = circleId
    }

    const selectEmoji = (emoji: IEmojiInfo) => {
      activeEmoji.value = emoji
    }

    const onMomentDeleted = async () => {
      activeMomentId.value = ""
      await loadMoments()
      if (momentList.value.length) {
        activeMomentId.value = momentList.value[0].momentId
      }
      loadProfile()
    }

    const onCircleChanged = async () => {
      await loadCircles()
      if (!circleList.value.find(c => c.circleId === activeCircleId.value)) {
        activeCircleId.value = circleList.value[0]?.circleId || ""
      }
      loadProfile()
    }

    const onEmojiDeleted = async () => {
      activeEmoji.value = null
      await loadEmojis()
      if (emojiList.value.length) {
        activeEmoji.value = emojiList.value[0]
      }
    }

    /** 旧 query 只在读取时映射到新结构，不再向外写兼容参数 */
    const applyRouteQuery = () => {
      const qTab = route.query.tab as string
      if (TAB_VALUES.includes(qTab as ProfileTab)) {
        activeTab.value = qTab as ProfileTab
      }

      const qRelation = route.query.relation as string
      if (RELATION_VALUES.includes(qRelation as RelationMode)) {
        relationMode.value = qRelation as RelationMode
        activeTab.value = "relation"
      }
      if (qRelation === "friends" || qRelation === "sessions") {
        relationMode.value = "private"
        activeTab.value = "relation"
      }

      const qMomentId = route.query.momentId as string
      if (qMomentId) {
        relationMode.value = "moments"
        activeMomentId.value = qMomentId
        activeTab.value = "relation"
      }

      const qExtra = route.query.extra as string
      if (qExtra === "blocks" || qExtra === "reports") {
        activeTab.value = "compliance"
      }

      const qCircleId = route.query.circleId as string
      if (qCircleId) {
        relationMode.value = "circles"
        activeCircleId.value = qCircleId
        activeTab.value = "relation"
      }

      const qGroupId = route.query.groupId as string
      if (qGroupId) {
        relationMode.value = "groups"
        activeTab.value = "relation"
        const found = relationItems.value.find(i => i.groupId === qGroupId)
        if (found) activeRelation.value = found
      }

      const qConvId = route.query.conversationId as string
      const qPeerId = route.query.peerUserId as string
      if (qConvId) {
        const found = relationItems.value.find(i => i.conversationId === qConvId)
        if (found) {
          activeRelation.value = found
          relationMode.value = found.conversationType === 1 ? "private" : "groups"
          activeTab.value = "relation"
        }
      } else if (qPeerId) {
        relationMode.value = "private"
        activeTab.value = "relation"
        const found = relationItems.value.find(i => i.peerUserId === qPeerId)
        if (found) activeRelation.value = found
      }
    }

    const loadProfile = async () => {
      if (!userId.value) return
      loading.value = true
      const res = await getUserOperationsProfileApi(userId.value)
      loading.value = false
      if (res.code === 0) {
        data.value = res.result
        await loadRelations()
        applyRouteQuery()
        if (relationMode.value === "moments") {
          await loadMoments()
          const qMomentId = route.query.momentId as string
          if (qMomentId) activeMomentId.value = qMomentId
        } else if (relationMode.value === "circles") {
          await loadCircles()
          const qCircleId = route.query.circleId as string
          if (qCircleId) activeCircleId.value = qCircleId
        } else if (relationMode.value === "emojis") {
          await loadEmojis()
        }
        if ((relationMode.value === "private" || relationMode.value === "groups") && !activeRelation.value) {
          const list = filteredRelations.value
          if (list.length) activeRelation.value = list[0]
        }
      } else {
        ElMessage.error(res.msg || "加载用户360失败")
        data.value = emptyData()
      }
    }

    const onTabChange = (name: string | number) => {
      activeTab.value = name as ProfileTab
      router.replace({ query: { ...route.query, tab: name } })
    }

    const onMoreCommand = (command: string) => {
      if (command === "appeals") goAppeals()
      else if (command === "friendRequests") goFriendRequests()
      else if (command === "compliance") onTabChange("compliance")
    }

    const doControl = async (action: string, label: string) => {
      await ElMessageBox.confirm(`确认${label}该用户？`, "账号管控", { type: "warning" })
      controlLoading.value = true
      const res = await executeUserControlApi({ userId: userId.value, action })
      controlLoading.value = false
      if (res.code === 0) {
        ElMessage.success(`${label}成功`)
        loadProfile()
      } else {
        ElMessage.error(res.msg || `${label}失败`)
      }
    }

    const handleBan = () => doControl("ban_user", "封禁")
    const handleUnban = () => doControl("unban_user", "解封")

    const goBack = () => {
      if (window.history.length > 1) router.back()
      else router.push("/user/list")
    }
    const goAppeals = () => router.push({ path: "/safety/appeals", query: { userId: userId.value } })
    const goFriendRequests = () => { friendRequestsVisible.value = true }
    const goUser = (id: string) => router.push(`/user/profile/${id}`)

    watch(userId, loadProfile, { immediate: true })
    watch(() => route.query.tab, (tab) => {
      const value = tab as ProfileTab
      if (TAB_VALUES.includes(value) && value !== activeTab.value) activeTab.value = value
    })

    return {
      loading, sidebarLoading, controlLoading, data, profile, userId,
      activeTab, relationMode, relationKeyword, filteredRelations, activeRelation,
      momentList, filteredMoments, activeMomentId,
      circleList, filteredCircles, activeCircleId,
      emojiList, filteredEmojis, activeEmoji,
      activeConversationId, activeGroupId, activeConversationTitle, activeParticipantNames,
      emptyRelationHint, friendRequestsVisible,
      formatTime, sourceLabel, targetTypeLabel, roleLabel,
      selectRelation, selectMoment, selectCircle, selectEmoji, loadRelations, onModeChange,
      onMomentDeleted, onCircleChanged, onEmojiDeleted,
      onTabChange, onMoreCommand, handleBan, handleUnban,
      goBack, goAppeals, goFriendRequests, goUser
    }
  }
})
</script>

<style lang="less" scoped>
.user-profile {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  box-sizing: border-box;

  &__header {
    position: relative;
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 16px 20px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 12px;
    flex-shrink: 0;
  }

  &__back {
    position: absolute;
    top: 6px;
    left: 12px;
    height: auto;
  }

  &__identity {
    flex: 1;
    min-width: 0;
  }

  &__title-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__title {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  &__meta {
    margin: 4px 0 8px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  &__stats {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
  }

  &__stat {
    font-size: 12px;
    color: var(--el-text-color-secondary);

    strong {
      font-size: 15px;
      color: var(--el-text-color-primary);
      margin-right: 2px;
    }
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  &__tabs {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;

    :deep(.el-tabs__content) {
      flex: 1;
      min-height: 0;
    }

    :deep(.el-tab-pane) {
      height: 100%;
    }
  }

  &__profile {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 12px 0;
  }

  &__card {
    padding: 16px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 12px;
  }

  &__card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
  }

  &__card-title {
    margin: 0 0 12px;
    font-size: 14px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  &__card-head &__card-title {
    margin-bottom: 0;
  }

  &__card-hint {
    margin: 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  &__tag-list {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  &__body {
    display: flex;
    gap: 12px;
    height: 100%;
    min-height: 0;
    padding-top: 8px;
  }

  &__relations {
    width: 300px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 12px;
    overflow: hidden;
  }

  &__relations-head {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  &__mode {
    width: 100%;
  }

  &__relation-list {
    flex: 1;
    overflow-y: auto;
    padding: 8px;
    min-height: 0;
  }

  &__relation-item {
    padding: 10px;
    border-radius: 8px;
    cursor: pointer;
    border: 1px solid transparent;
    margin-bottom: 6px;

    &:hover {
      background: var(--el-fill-color-light);
    }

    &.active {
      background: var(--el-color-primary-light-9);
      border-color: var(--el-color-primary-light-5);
    }
  }

  &__relation-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 4px;
  }

  &__relation-time {
    font-size: 11px;
    color: var(--el-text-color-placeholder);
  }

  &__relation-title {
    font-weight: 600;
    font-size: 14px;
    margin-bottom: 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__relation-preview {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__relation-meta {
    font-size: 11px;
    color: var(--el-text-color-placeholder);
    margin-top: 4px;
  }

  &__relation-actions {
    margin-top: 4px;
  }

  &__compliance {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 12px;
    align-content: start;
    padding: 12px 0;
  }

  &__extra-item {
    padding: 10px 0;
    border-bottom: 1px solid var(--el-border-color-lighter);

    p {
      margin: 0 0 6px;
      font-size: 14px;
    }
  }

  &__extra-meta {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    color: var(--el-text-color-placeholder);
  }
}

@media (max-width: 767px) {
  .user-profile {
    &__body {
      flex-direction: column;
    }

    &__relations {
      width: 100%;
      max-height: 280px;
    }
  }
}
</style>
