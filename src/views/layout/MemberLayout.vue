<template>
  <el-container style="height: 100vh">
    <!-- 顶部栏 -->
    <el-header style="background: #fff; border-bottom: 1px solid #e6e6e6; display: flex; align-items: center; justify-content: space-between; padding: 0 20px;">
      <div style="display: flex; align-items: center; gap: 10px;">
        <span style="font-size: 20px;">🏋️</span>
        <span style="font-size: 18px; font-weight: bold; color: #409EFF;">健身房管理系统</span>
        <el-tag size="small" type="success">会员端</el-tag>
      </div>
      <div style="display: flex; align-items: center; gap: 15px;">
        <NotificationBell />
        <span>{{ userInfo.realName }}</span>
        <el-dropdown @command="handleCommand">
          <el-avatar :size="32" :src="userInfo.avatar" style="cursor: pointer; background: #409EFF;">
            {{ userInfo.realName?.charAt(0) }}
          </el-avatar>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">👤 个人信息</el-dropdown-item>
              <el-dropdown-item command="logout">🚪 退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <el-container>
      <!-- 左侧菜单 -->
      <el-aside width="200px" style="background: #304156; overflow-y: auto;">
        <el-menu
          :default-active="route.path"
          router
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409EFF"
          style="border-right: none;"
        >
          <el-menu-item index="/member/home">
            <el-icon><HomeFilled /></el-icon>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="/member/course">
            <el-icon><Calendar /></el-icon>
            <span>预约课程</span>
          </el-menu-item>
          <el-menu-item index="/member/my-course">
            <el-icon><Document /></el-icon>
            <span>我的课程</span>
          </el-menu-item>
          <el-menu-item index="/member/coach">
            <el-icon><User /></el-icon>
            <span>教练列表</span>
          </el-menu-item>
          <el-menu-item index="/member/equipment">
            <el-icon><Box /></el-icon>
            <span>器材租借</span>
          </el-menu-item>
          <el-menu-item index="/member/report">
            <el-icon><Tools /></el-icon>
            <span>报修申请</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 右侧内容 -->
      <el-main style="background: #f0f2f5; padding: 20px;">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { getUserInfo } from '../../api/index.js'
import NotificationBell from '../../components/NotificationBell.vue'

const router = useRouter()
const route = useRoute()
const userInfo = ref({})

const onAvatarUpdated = (e) => { userInfo.value.avatar = e.detail.avatar }

onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) { router.push('/login'); return }
  const res = await getUserInfo()
  if (res.code === 200) userInfo.value = res.data
  window.addEventListener('avatar-updated', onAvatarUpdated)
})

onUnmounted(() => {
  window.removeEventListener('avatar-updated', onAvatarUpdated)
})

const handleCommand = (command) => {
  if (command === 'profile') {
    router.push('/member/profile')
  } else if (command === 'logout') {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    router.push('/login')
  }
}
</script>
