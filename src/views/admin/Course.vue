<template>
  <div>
    <el-card>
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-weight: bold;">📅 课程管理</span>
          <el-button type="primary" size="small" @click="handleAdd">新增课程</el-button>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" style="margin-bottom: 15px;">
        <el-form-item label="课程名称">
          <el-input v-model="searchForm.keyword" placeholder="请输入课程名称" clearable style="width: 150px;" />
        </el-form-item>
        <el-form-item label="教练">
          <el-select v-model="searchForm.coachId" placeholder="全部教练" clearable style="width: 150px;">
            <el-option v-for="c in coachList" :key="c.id" :label="c.realName" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px;">
            <el-option :value="1" label="进行中" />
            <el-option :value="0" label="已结束" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="courseList" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="课程名称" min-width="120" show-overflow-tooltip />
        <el-table-column prop="coachName" label="教练" width="100" />
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="time" label="时间" width="150" />
        <el-table-column prop="place" label="地点" width="100" />
        <el-table-column label="预约情况" width="120">
          <template #default="{ row }">
            <el-tag :type="row.enrolled >= row.capacity ? 'danger' : 'success'">{{ row.enrolled }}/{{ row.capacity }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="warning" size="small" @click="handleNotify(row)">通知</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div style="margin-top: 15px; display: flex; justify-content: flex-end;">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadData"
          @current-change="loadData"
        />
      </div>
    </el-card>

    <!-- 新增/编辑课程弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑课程' : '新增课程'" width="600px" @closed="resetForm">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="课程名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入课程名称" />
        </el-form-item>
        <el-form-item label="教练" prop="coachId">
          <el-select v-model="form.coachId" placeholder="选择教练" style="width: 100%;">
            <el-option v-for="c in coachList" :key="c.id" :label="c.realName" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期" prop="date">
          <el-date-picker v-model="form.date" type="date" style="width: 100%;" placeholder="选择日期" />
        </el-form-item>
        <el-form-item label="时间" prop="time">
          <el-input v-model="form.time" placeholder="如: 18:00-19:00" />
        </el-form-item>
        <el-form-item label="地点" prop="place">
          <el-input v-model="form.place" placeholder="请输入上课地点" />
        </el-form-item>
        <el-form-item label="容量" prop="capacity">
          <el-input-number v-model="form.capacity" :min="1" :max="100" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="课程简介">
          <el-input v-model="form.intro" type="textarea" :rows="3" placeholder="请输入课程简介" />
        </el-form-item>

        <!-- 冲突警告 -->
        <el-alert v-if="conflicts.length > 0" title="检测到以下冲突" type="warning" :closable="false" style="margin-top: 10px;">
          <template #default>
            <div v-for="(conflict, index) in conflicts" :key="index" style="margin: 5px 0;">
              <el-icon><Warning /></el-icon> {{ conflict.message }}
            </div>
          </template>
        </el-alert>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button @click="handleCheckConflict" :loading="checking">检测冲突</el-button>
        <el-button type="primary" @click="handleSubmit" :disabled="conflicts.length > 0">确定{{ conflicts.length > 0 ? '(有冲突)' : '' }}</el-button>
      </template>
    </el-dialog>

    <!-- 课程调整通知弹窗 -->
    <el-dialog v-model="notifyDialogVisible" title="课程调整通知" width="500px">
      <el-form :model="notifyForm" label-width="100px">
        <el-form-item label="调整类型">
          <el-radio-group v-model="notifyForm.type">
            <el-radio value="time">时间调整</el-radio>
            <el-radio value="place">地点调整</el-radio>
          </el-radio-group>
        </el-form-item>
        <template v-if="notifyForm.type === 'time'">
          <el-form-item label="新日期">
            <el-date-picker v-model="notifyForm.date" type="date" style="width: 100%;" />
          </el-form-item>
          <el-form-item label="新时间">
            <el-input v-model="notifyForm.time" placeholder="如: 18:00-19:00" />
          </el-form-item>
        </template>
        <el-form-item v-else label="新地点">
          <el-input v-model="notifyForm.place" placeholder="请输入新地点" />
        </el-form-item>
        <el-alert v-if="notifyConflicts.length > 0" title="检测到冲突" type="warning" :closable="false" style="margin-top: 10px;">
          <template #default>
            <div v-for="(c, i) in notifyConflicts" :key="i">{{ c.message }}</div>
          </template>
        </el-alert>
      </el-form>
      <template #footer>
        <el-button @click="notifyDialogVisible = false">取消</el-button>
        <el-button @click="handleNotifyCheckConflict">检测冲突</el-button>
        <el-button type="primary" @click="handleNotifySubmit" :disabled="notifyConflicts.length > 0">发送通知</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getCourseList, getCoachList, checkCourseConflict, notifyCourseChange, updateCourse, addCourse, deleteCourse } from '../../api/index.js'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Warning } from '@element-plus/icons-vue'

const courseList = ref([])
const coachList = ref([])
const dialogVisible = ref(false)
const notifyDialogVisible = ref(false)
const isEdit = ref(false)
const checking = ref(false)
const conflicts = ref([])
const notifyConflicts = ref([])
const formRef = ref(null)

// 分页参数
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  coachId: null,
  status: null
})

const form = reactive({
  id: null,
  name: '',
  coachId: null,
  date: '',
  time: '',
  place: '',
  capacity: 20,
  intro: ''
})

const notifyForm = reactive({
  type: 'time',
  date: '',
  time: '',
  place: '',
  currentCourse: null
})

const rules = {
  name: [{ required: true, message: '请输入课程名称', trigger: 'blur' }],
  coachId: [{ required: true, message: '请选择教练', trigger: 'change' }],
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  time: [
    { required: true, message: '请输入时间', trigger: 'blur' },
    { pattern: /^\d{2}:\d{2}-\d{2}:\d{2}$/, message: '格式如: 18:00-19:00', trigger: 'blur' }
  ],
  place: [{ required: true, message: '请输入地点', trigger: 'blur' }],
  capacity: [{ required: true, message: '请输入容量', trigger: 'blur' }]
}

const loadData = async () => {
  const params = {
    page: pagination.page,
    size: pagination.size
  }
  if (searchForm.keyword) params.keyword = searchForm.keyword
  if (searchForm.coachId !== null) params.coachId = searchForm.coachId
  if (searchForm.status !== null) params.status = searchForm.status

  const res = await getCourseList(params)
  if (res.code === 200) {
    courseList.value = res.data.list
    pagination.total = res.data.total
  }

  const cRes = await getCoachList()
  if (cRes.code === 200) coachList.value = cRes.data
}

const handleSearch = () => {
  pagination.page = 1
  loadData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.coachId = null
  searchForm.status = null
  pagination.page = 1
  loadData()
}

onMounted(() => {
  loadData()
})

const handleAdd = () => {
  isEdit.value = false
  conflicts.value = []
  Object.assign(form, { id: null, name: '', coachId: null, date: '', time: '', place: '', capacity: 20, intro: '' })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  conflicts.value = []
  Object.assign(form, { ...row })
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该课程？', '提示', { type: 'warning' }).then(async () => {
    const res = await deleteCourse(row.id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      loadData()
    } else {
      ElMessage.error(res.msg || '删除失败')
    }
  }).catch(() => {})
}

// 检测冲突
const handleCheckConflict = async () => {
  if (!form.coachId || !form.date || !form.time) {
    ElMessage.warning('请填写教练、日期和时间后再检测')
    return
  }

  checking.value = true
  try {
    const res = await checkCourseConflict({
      id: form.id,
      coachId: form.coachId,
      date: form.date,
      time: form.time,
      place: form.place
    })

    if (res.code === 200) {
      conflicts.value = res.data.conflicts || []
      if (conflicts.value.length === 0) {
        ElMessage.success('暂无冲突，可以保存')
      }
    } else {
      ElMessage.error(res.msg || '检测失败')
    }
  } catch (error) {
    ElMessage.error('检测失败，请重试')
    console.error('冲突检测错误:', error)
  } finally {
    checking.value = false
  }
}

// 检测通知冲突
const handleNotifyCheckConflict = async () => {
  if (!notifyForm.type) return

  const course = notifyForm.currentCourse
  const res = await checkCourseConflict({
    id: course.id,
    coachId: course.coachId,
    date: notifyForm.type === 'time' ? notifyForm.date : course.date,
    time: notifyForm.type === 'time' ? notifyForm.time : course.time,
    place: notifyForm.type === 'place' ? notifyForm.place : course.place
  })

  if (res.code === 200) {
    notifyConflicts.value = res.data.conflicts
    if (notifyConflicts.value.length === 0) {
      ElMessage.success('暂无冲突')
    }
  }
}

// 打开通知弹窗
const handleNotify = (row) => {
  notifyForm.currentCourse = row
  notifyForm.type = 'time'
  notifyForm.date = row.date
  notifyForm.time = row.time
  notifyForm.place = row.place
  notifyConflicts.value = []
  notifyDialogVisible.value = true
}

// 发送通知
const handleNotifySubmit = async () => {
  if (notifyConflicts.value.length > 0) {
    ElMessage.warning('存在冲突，请先解决')
    return
  }

  const res = await notifyCourseChange(notifyForm.currentCourse.id, notifyForm.type, notifyForm)
  if (res.code === 200) {
    ElMessage.success(res.msg)
    notifyDialogVisible.value = false
  }
}

// 提交
const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  if (isEdit.value) {
    const res = await updateCourse(form.id, form)
    if (res.code === 200) {
      ElMessage.success('修改成功')
      dialogVisible.value = false
      loadData()
    }
  } else {
    const res = await addCourse(form)
    if (res.code === 200) {
      ElMessage.success('新增成功')
      dialogVisible.value = false
      loadData()
    }
  }
}

const resetForm = () => {
  formRef.value?.resetFields()
  conflicts.value = []
}
</script>