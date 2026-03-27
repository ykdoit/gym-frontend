<template>
  <div>
    <el-card>
      <template #header><span style="font-weight: bold;">📅 预约课程</span></template>
      <!-- 搜索条件 -->
      <el-form :inline="true" style="margin-bottom: 16px;">
        <el-form-item label="课程名称">
          <el-input v-model="searchForm.keyword" placeholder="请输入课程名称" clearable @clear="loadCourses" style="width: 200px;" />
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 260px;"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="courseList" stripe>
        <el-table-column prop="id" label="课程ID" width="80" />
        <el-table-column prop="name" label="课程名称" min-width="120" show-overflow-tooltip />
        <el-table-column label="教练" width="100">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleViewCoach(row.coachId)">{{ row.coachName }}</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="time" label="时间" width="150" />
        <el-table-column prop="place" label="地点" width="100" />
        <el-table-column label="剩余名额" width="120">
          <template #default="{ row }">
            <el-tag :type="row.enrolled >= row.capacity ? 'danger' : 'success'">
              {{ row.enrolled }}/{{ row.capacity }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="intro" label="简介" show-overflow-tooltip />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" :disabled="row.enrolled >= row.capacity" @click="handleEnroll(row)">预约</el-button>
          </template>
        </el-table-column>
      </el-table>
    <!-- 教练详情弹窗 -->
    <el-dialog v-model="coachDialogVisible" title="教练信息" width="400px">
      <div v-if="selectedCoach" style="text-align: center; padding: 10px 0;">
        <el-avatar :size="80" style="background: #E6A23C; font-size: 32px;">{{ selectedCoach.realName?.charAt(0) }}</el-avatar>
        <h3 style="margin: 15px 0 5px;">{{ selectedCoach.realName }}</h3>
        <el-tag type="warning" style="margin-bottom: 15px;">{{ selectedCoach.specialty || '暂无专长' }}</el-tag>
        <p style="color: #606266; font-size: 14px; line-height: 1.6; text-align: left; padding: 0 20px;">{{ selectedCoach.intro || '暂无简介' }}</p>
      </div>
    </el-dialog>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :page-sizes="[10, 20, 50]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next"
        style="margin-top: 20px; justify-content: flex-end;"
        @size-change="loadCourses"
        @current-change="loadCourses"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getCourseList, enrollCourse, getUserInfo, getCoachList } from '../../api/index.js'
import { ElMessage } from 'element-plus'

const courseList = ref([])
const memberId = ref(null)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const coachList = ref([])
const coachDialogVisible = ref(false)
const selectedCoach = ref(null)

// 搜索条件
const searchForm = reactive({
  keyword: '',
  dateRange: null
})

onMounted(async () => {
  const token = localStorage.getItem('token')
  const [userRes, coachRes] = await Promise.all([getUserInfo(token), getCoachList()])
  if (userRes.code === 200) {
    memberId.value = userRes.data.id
    loadCourses()
  }
  if (coachRes.code === 200) coachList.value = coachRes.data
})

const handleViewCoach = (coachId) => {
  selectedCoach.value = coachList.value.find(c => c.id === coachId) || null
  coachDialogVisible.value = true
}

const loadCourses = async () => {
  const params = { page: pagination.page, size: pagination.size }
  if (searchForm.keyword) params.keyword = searchForm.keyword
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    params.dateStart = searchForm.dateRange[0]
    params.dateEnd = searchForm.dateRange[1]
  }
  const res = await getCourseList(params)
  if (res.code === 200) {
    courseList.value = res.data.list || res.data
    pagination.total = res.data.total || 0
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadCourses()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.dateRange = null
  pagination.page = 1
  loadCourses()
}

const handleEnroll = async (row) => {
  const res = await enrollCourse(memberId.value, row.id)
  if (res.code === 200) {
    ElMessage.success('预约成功！')
    loadCourses()
  } else {
    ElMessage.error(res.msg)
  }
}
</script>
