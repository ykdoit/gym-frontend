<template>
  <el-popover placement="bottom-end" :width="350" trigger="click" @show="loadNotifications">
    <template #reference>
      <el-badge :value="unreadCount > 0 ? unreadCount : ''" :hidden="unreadCount === 0" type="danger">
        <el-button circle size="small">
          <el-icon><Bell /></el-icon>
        </el-button>
      </el-badge>
    </template>
    <div class="notification-panel">
      <div class="notification-header">
        <span style="font-weight: bold;">通知</span>
        <el-button size="small" text @click="handleMarkAllRead">全部已读</el-button>
      </div>
      <el-scrollbar max-height="300px">
        <div v-if="notifications.length === 0" class="notification-empty">暂无通知</div>
        <div
          v-for="n in notifications"
          :key="n.id"
          class="notification-item"
          :class="{ unread: !n.isRead }"
          @click="handleReadNotification(n)"
        >
          <div class="notification-title">{{ n.title }}</div>
          <div class="notification-content">{{ n.content }}</div>
          <div class="notification-time">{{ n.createTime }}</div>
        </div>
      </el-scrollbar>
    </div>
  </el-popover>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getNotifications, getUnreadCount, markNotificationRead, markAllRead } from '../api/index.js'

const unreadCount = ref(0)
const notifications = ref([])

onMounted(async () => {
  const res = await getUnreadCount()
  if (res.code === 200) unreadCount.value = res.data
})

const loadNotifications = async () => {
  const res = await getNotifications()
  if (res.code === 200) notifications.value = res.data
}

const handleReadNotification = async (n) => {
  if (!n.isRead) {
    await markNotificationRead(n.id)
    n.isRead = 1
    unreadCount.value = Math.max(0, unreadCount.value - 1)
  }
}

const handleMarkAllRead = async () => {
  await markAllRead()
  notifications.value.forEach(n => n.isRead = 1)
  unreadCount.value = 0
}
</script>

<style scoped>
.notification-panel {
  margin: -12px;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 12px 10px;
  border-bottom: 1px solid #eee;
}

.notification-empty {
  text-align: center;
  color: #909399;
  padding: 40px 20px;
}

.notification-item {
  padding: 12px;
  cursor: pointer;
  border-bottom: 1px solid #eee;
  transition: background 0.2s;
}

.notification-item:hover {
  background: #f5f7fa;
}

.notification-item.unread {
  background: #f0f9ff;
}

.notification-title {
  font-weight: bold;
  font-size: 13px;
  color: #303133;
}

.notification-content {
  color: #606266;
  font-size: 12px;
  margin-top: 4px;
  line-height: 1.5;
}

.notification-time {
  color: #909399;
  font-size: 11px;
  margin-top: 6px;
}
</style>
