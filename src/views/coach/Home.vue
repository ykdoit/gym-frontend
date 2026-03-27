<template>
  <div>
    <el-card style="margin-bottom: 20px;">
      <div style="display: flex; align-items: center; gap: 15px;">
        <el-avatar :size="60" style="background: #E6A23C; font-size: 24px;">💪</el-avatar>
        <div>
          <h2>你好，{{ userInfo.realName }}</h2>
          <p style="color: #909399;">专长：{{ userInfo.specialty }}</p>
        </div>
      </div>
    </el-card>

    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="8">
        <el-card shadow="hover" style="text-align: center; cursor: pointer;" @click="router.push('/coach/schedule')">
          <div style="font-size: 32px;">📅</div>
          <div style="margin-top: 10px;">我的课表</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" style="text-align: center; cursor: pointer;" @click="router.push('/coach/students')">
          <div style="font-size: 32px;">👥</div>
          <div style="margin-top: 10px;">学员名单</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" style="text-align: center; cursor: pointer;" @click="router.push('/coach/evaluate')">
          <div style="font-size: 32px;">✍️</div>
          <div style="margin-top: 10px;">录入评价</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card>
      <template #header><span style="font-weight: bold;">📅 今日课程</span></template>
      <el-table :data="todayCourses" stripe>
        <el-table-column prop="name" label="课程" />
        <el-table-column prop="time" label="时间" width="150" />
        <el-table-column prop="place" label="地点" width="100" />
        <el-table-column label="预约人数" width="120">
          <template #default="{ row }">
            <el-tag type="primary">{{ row.enrolled }}/{{ row.capacity }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getUserInfo, getCoachCourses }  from '../../api/index.js'

const router = useRouter()
const userInfo = ref({})
const todayCourses = ref([])

onMounted(async () => {
  const token = localStorage.getItem('token')
  const res = await getUserInfo(token)
  if (res.code === 200) {
    userInfo.value = res.data
    const cRes = await getCoachCourses(res.data.id)
    if (cRes.code === 200) todayCourses.value = (cRes.data && cRes.data.list) ? cRes.data.list : (Array.isArray(cRes.data) ? cRes.data : [])
  }
})
</script>
