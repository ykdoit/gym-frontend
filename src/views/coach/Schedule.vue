<template>
  <div>
    <el-card>
      <template #header><span style="font-weight: bold;">📅 我的课表</span></template>
      <el-form :inline="true" style="margin-bottom: 15px;">
        <el-form-item label="课程名称">
          <el-input v-model="searchForm.keyword" placeholder="请输入课程名称" clearable style="width: 160px;" />
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px;"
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
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="time" label="时间" width="150" />
        <el-table-column prop="place" label="地点" width="100" />
        <el-table-column label="预约人数" width="120">
          <template #default="{ row }">
            <el-tag type="primary">{{ row.enrolled }}/{{ row.capacity }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="intro" label="简介" show-overflow-tooltip />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="warning" size="small" @click="handleAdjust(row)">调整</el-button>
          </template>
        </el-table-column>
      </el-table>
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

    <!-- 调整课程弹窗 -->
    <el-dialog v-model="dialogVisible" title="调整课程" width="400px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="课程"><el-input :value="currentCourse?.name" disabled /></el-form-item>
        <el-form-item label="日期">
          <el-date-picker v-model="form.date" type="date" placeholder="选择日期" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="时间">
          <el-input v-model="form.time" placeholder="如: 18:00-19:00" />
        </el-form-item>
        <el-form-item label="地点">
          <el-input v-model="form.place" placeholder="如: 1号教室" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAdjust">确认调整</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getCoachCourses, getUserInfo, updateCourse, notifyCourseChange } from '../../api/index.js'
import { ElMessage } from 'element-plus'

const courseList = ref([])
const dialogVisible = ref(false)
const currentCourse = ref(null)
const form = reactive({ date: '', time: '', place: '' })
const pagination = reactive({ page: 1, size: 10, total: 0 })
const searchForm = reactive({ keyword: '', dateRange: null })

onMounted(async () => {
  loadCourses()
})

const loadCourses = async () => {
  const res = await getUserInfo()
  if (res.code === 200) {
    const params = { page: pagination.page, size: pagination.size }
    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.dateRange?.length === 2) {
      params.dateStart = searchForm.dateRange[0]
      params.dateEnd = searchForm.dateRange[1]
    }
    const cRes = await getCoachCourses(res.data.id, params)
    if (cRes.code === 200) {
      courseList.value = cRes.data.list || cRes.data
      pagination.total = cRes.data.total || 0
    }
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

const handleAdjust = (row) => {
  currentCourse.value = row
  form.date = row.date
  form.time = row.time
  form.place = row.place
  dialogVisible.value = true
}

const submitAdjust = async () => {
  if (!form.date || !form.time || !form.place) {
    ElMessage.warning('请填写完整信息')
    return
  }

  const changeType = form.date !== currentCourse.value.date || form.time !== currentCourse.value.time
    ? 'time' : 'place'

  const updateRes = await updateCourse(currentCourse.value.id, {
    ...currentCourse.value,
    date: form.date,
    time: form.time,
    place: form.place
  })

  if (updateRes.code !== 200) {
    ElMessage.error(updateRes.msg || '课程更新失败')
    return
  }

  await notifyCourseChange(currentCourse.value.id, changeType, { date: form.date, time: form.time, place: form.place })

  ElMessage.success('课程已调整，已通知所有预约会员！')
  dialogVisible.value = false
  loadCourses()
}
</script>
