<template>
  <el-container style="height: 100vh">
    <el-header style="background: #fff; border-bottom: 1px solid #e6e6e6; display: flex; align-items: center; justify-content: space-between; padding: 0 20px;">
      <div style="display: flex; align-items: center; gap: 10px;">
        <span style="font-size: 20px;">🏋️</span>
        <span style="font-size: 18px; font-weight: bold; color: #409EFF;">健身房管理系统</span>
        <el-tag size="small" type="danger">管理员端</el-tag>
      </div>
      <div style="display: flex; align-items: center; gap: 15px;">
        <NotificationBell />
        <span>{{ userInfo.realName }}</span>
        <el-dropdown @command="handleCommand">
          <el-avatar :size="32" style="cursor: pointer; background: #F56C6C;">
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
      <el-aside width="200px" style="background: #304156; overflow-y: auto;">
        <el-menu
          :default-active="route.path"
          router
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#F56C6C"
          style="border-right: none;"
        >
          <el-menu-item index="/admin/home">
            <el-icon><HomeFilled /></el-icon>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="/admin/member">
            <el-icon><User /></el-icon>
            <span>会员管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/coach">
            <el-icon><Avatar /></el-icon>
            <span>教练管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/course">
            <el-icon><Calendar /></el-icon>
            <span>课程管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/equipment">
            <el-icon><Box /></el-icon>
            <span>器材管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/rental">
            <el-icon><Tickets /></el-icon>
            <span>租借审批</span>
          </el-menu-item>
          <el-menu-item index="/admin/repair">
            <el-icon><SetUp /></el-icon>
            <span>报修管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/statistics">
            <el-icon><DataAnalysis /></el-icon>
            <span>数据统计</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <el-main style="background: #f0f2f5; padding: 20px;">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { getUserInfo } from '../../api/index.js'
import NotificationBell from '../../components/NotificationBell.vue'

const router = useRouter()
const route = useRoute()
const userInfo = ref({})

onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) { router.push('/login'); return }
  const res = await getUserInfo()
  if (res.code === 200) userInfo.value = res.data
})

const handleCommand = (command) => {
  if (command === 'profile') {
    router.push('/admin/profile')
  } else if (command === 'logout') {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    router.push('/login')
  }
}
</script>