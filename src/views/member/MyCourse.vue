<template>
  <div>
    <el-card>
      <template #header><span style="font-weight: bold;">📋 我的课程</span></template>
      <!-- 查询条件 -->
      <el-form :inline="true" style="margin-bottom: 15px;">
        <el-form-item label="课程名称">
          <el-input v-model="queryParams.courseName" placeholder="请输入课程名称" clearable style="width: 200px;" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="全部" clearable style="width: 120px;">
            <el-option label="已预约" :value="1" />
            <el-option label="已完成" :value="2" />
            <el-option label="已取消" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="myCourses" stripe>
        <el-table-column prop="courseId" label="课程ID" width="80" />
        <el-table-column prop="courseName" label="课程" min-width="120" show-overflow-tooltip />
        <el-table-column label="教练" width="100">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleViewCoach(row.coachId)">{{ row.coachName }}</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="time" label="时间" width="150" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status].type">{{ statusMap[row.status].label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="签到" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.checkIn" type="success">已签到</el-tag>
            <el-tag v-else type="info">未签到</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === 1 && !row.checkIn" type="success" size="small" @click="handleCheckIn(row)">签到</el-button>
            <el-button v-if="row.status === 1" type="danger" size="small" @click="handleCancel(row)">取消</el-button>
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
import { getMemberCourseList, cancelCourse, checkIn, getUserInfo, getCoachList }  from '../../api/index.js'
import { ElMessage } from 'element-plus'

const myCourses = ref([])
const pagination = reactive({ page: 1, size: 10, total: 0 })
const queryParams = reactive({ courseName: '', status: null })
const coachList = ref([])
const coachDialogVisible = ref(false)
const selectedCoach = ref(null)

const statusMap = {
  1: { label: '已预约', type: 'primary' },
  2: { label: '已完成', type: 'success' },
  3: { label: '已取消', type: 'info' }
}

onMounted(async () => {
  loadCourses()
  const coachRes = await getCoachList()
  if (coachRes.code === 200) coachList.value = coachRes.data
})

const handleViewCoach = (coachId) => {
  selectedCoach.value = coachList.value.find(c => c.id === coachId) || null
  coachDialogVisible.value = true
}

const loadCourses = async () => {
  const params = { page: pagination.page, size: pagination.size }
  if (queryParams.courseName) params.courseName = queryParams.courseName
  if (queryParams.status) params.status = queryParams.status
  const res = await getMemberCourseList(params)
  if (res.code === 200) {
    myCourses.value = res.data.list || res.data
    pagination.total = res.data.total || 0
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadCourses()
}

const handleReset = () => {
  queryParams.courseName = ''
  queryParams.status = null
  pagination.page = 1
  loadCourses()
}

const handleCheckIn = async (row) => {
  const res = await checkIn(row.courseId)
  if (res.code === 200) {
    ElMessage.success('签到成功！')
    loadCourses()
  } else {
    ElMessage.error(res.msg || '签到失败')
  }
}

const handleCancel = async (row) => {
  const res = await cancelCourse(row.id)
  if (res.code === 200) {
    ElMessage.success('取消成功！')
    loadCourses()
  } else {
    ElMessage.error(res.msg || '取消失败')
  }
}
</script>
