<template>
  <div>
    <el-card>
      <template #header><span style="font-weight: bold;">👨‍🏫 教练列表</span></template>
      <el-row :gutter="20">
        <el-col :span="8" v-for="coach in coachList" :key="coach.id">
          <el-card shadow="hover" style="margin-bottom: 20px;">
            <div style="text-align: center;">
              <el-avatar :size="80" style="background: #E6A23C; font-size: 32px;">{{ coach.realName?.charAt(0) }}</el-avatar>
              <h3 style="margin: 15px 0 5px;">{{ coach.realName }}</h3>
              <p style="color: #909399; font-size: 13px;">{{ coach.specialty || '暂无专长' }}</p>
              <p style="color: #606266; font-size: 13px; margin-top: 10px;">{{ coach.intro || '暂无简介' }}</p>
              <el-button type="primary" size="small" style="margin-top: 15px;" @click="handleViewDetail(coach)">查看详情</el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>

    <!-- 教练详情弹窗 -->
    <el-dialog v-model="dialogVisible" :title="selectedCoach?.realName" width="450px">
      <div v-if="selectedCoach" style="padding: 10px 0;">
        <div style="text-align: center; margin-bottom: 20px;">
          <el-avatar :size="100" style="background: #E6A23C; font-size: 40px;">{{ selectedCoach.realName?.charAt(0) }}</el-avatar>
          <h2 style="margin: 15px 0 5px;">{{ selectedCoach.realName }}</h2>
          <el-tag type="warning" style="margin-top: 10px;">{{ selectedCoach.specialty || '综合健身' }}</el-tag>
        </div>
        <el-divider />
        <div style="line-height: 2;">
          <p><strong>📱 手机：</strong>{{ selectedCoach.phone || '暂无' }}</p>
          <p><strong>📝 简介：</strong>{{ selectedCoach.intro || '暂无简介' }}</p>
        </div>
        <el-divider />
        <div style="text-align: center;">
          <el-button type="primary" @click="goToCourse(selectedCoach)">查看该教练课程</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getCoachList } from '../../api/index.js'

const router = useRouter()
const coachList = ref([])
const dialogVisible = ref(false)
const selectedCoach = ref(null)

onMounted(async () => {
  const res = await getCoachList()
  if (res.code === 200) coachList.value = res.data
})

const handleViewDetail = (coach) => {
  selectedCoach.value = coach
  dialogVisible.value = true
}

const goToCourse = (coach) => {
  dialogVisible.value = false
  router.push({ path: '/member/course', query: { coachId: coach.id } })
}
</script>
