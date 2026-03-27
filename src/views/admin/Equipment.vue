<template>
  <div>
    <el-card>
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-weight: bold;">🏋️ 器材管理</span>
          <div>
            <el-button type="warning" size="small" @click="handleShowReminders" style="margin-right: 10px;">
              🔔 保养提醒 ({{ reminders.length }})
            </el-button>
            <el-button type="primary" size="small" @click="handleAdd">新增器材</el-button>
          </div>
        </div>
      </template>

      <!-- 保养提醒提示 -->
      <el-alert v-if="reminders.length > 0" type="warning" :closable="false" style="margin-bottom: 15px;">
        <template #title>
          <span>⚠️ 有 {{ reminders.length }} 台器材需要保养</span>
        </template>
        <template #default>
          <div style="margin-top: 8px;">
            <el-tag v-for="r in reminders.slice(0, 3)" :key="r.id" type="warning" style="margin-right: 8px; margin-bottom: 4px;">
              {{ r.name }} - {{ r.reminderType }}
            </el-tag>
            <span v-if="reminders.length > 3">等...</span>
          </div>
        </template>
      </el-alert>

      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" style="margin-bottom: 15px;">
        <el-form-item label="器材名称">
          <el-input v-model="searchForm.name" placeholder="请输入器材名称" clearable style="width: 150px;" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px;">
            <el-option :value="1" label="正常" />
            <el-option :value="2" label="待保养" />
            <el-option :value="3" label="待维修" />
          </el-select>
        </el-form-item>
        <el-form-item label="可租借">
          <el-select v-model="searchForm.canRent" placeholder="全部" clearable style="width: 120px;">
            <el-option :value="1" label="是" />
            <el-option :value="0" label="否" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="equipmentList" stripe>
        <el-table-column prop="code" label="编号" width="100" />
        <el-table-column prop="name" label="器材名称" min-width="120" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]">{{ row.statusText }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastMaintenance" label="上次保养" width="120" />
        <el-table-column label="下次保养" width="140">
          <template #default="{ row }">
            <span :style="{ color: getMaintenanceColor(row) }">{{ row.nextMaintenance }}</span>
            <el-tag v-if="getMaintenanceTag(row)" :type="getMaintenanceTag(row).type" size="small" style="margin-left: 5px;">
              {{ getMaintenanceTag(row).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="可租借" width="80">
          <template #default="{ row }">
            <el-tag :type="row.canRent ? 'success' : 'danger'">{{ row.canRent ? '是' : '否' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="success" size="small" @click="handleDoMaintenance(row)">保养</el-button>
            <el-button type="warning" size="small" @click="handleRepair(row)">报修</el-button>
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

    <!-- 新增/编辑器材弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑器材' : '新增器材'" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="编号"><el-input v-model="form.code" placeholder="请输入器材编号" /></el-form-item>
        <el-form-item label="名称"><el-input v-model="form.name" placeholder="请输入器材名称" /></el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 100%;">
            <el-option :value="1" label="正常" />
            <el-option :value="2" label="待保养" />
            <el-option :value="3" label="待维修" />
          </el-select>
        </el-form-item>
        <el-form-item label="可租借">
          <el-switch v-model="form.canRent" />
        </el-form-item>
        <el-form-item label="保养周期">
          <el-input-number v-model="form.maintenanceCycle" :min="1" :max="365" style="width: 100%;" />
          <span style="margin-left: 10px; color: #909399;">天</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 保养记录弹窗 -->
    <el-dialog v-model="maintenanceDialogVisible" title="保养记录" width="500px">
      <el-form :model="maintenanceForm" label-width="100px">
        <el-form-item label="器材">
          <span>{{ currentEquipment?.name }}</span>
        </el-form-item>
        <el-form-item label="保养日期">
          <el-date-picker v-model="maintenanceForm.date" type="date" style="width: 100%;" placeholder="选择日期" />
        </el-form-item>
        <el-form-item label="保养周期">
          <el-input-number v-model="maintenanceForm.cycle" :min="1" :max="365" style="width: 80%;" />
          <span style="margin-left: 10px;">天后</span>
        </el-form-item>
        <el-form-item label="保养内容">
          <el-input v-model="maintenanceForm.content" type="textarea" :rows="3" placeholder="请输入保养内容" />
        </el-form-item>
        <el-form-item label="保养人员">
          <el-input v-model="maintenanceForm.operator" placeholder="请输入保养人员" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="maintenanceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleMaintenanceSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 报修弹窗 -->
    <el-dialog v-model="repairDialogVisible" title="报修申请" width="500px">
      <el-form :model="repairForm" label-width="100px">
        <el-form-item label="器材">
          <span>{{ currentEquipment?.name }}</span>
        </el-form-item>
        <el-form-item label="问题描述">
          <el-input v-model="repairForm.description" type="textarea" :rows="4" placeholder="请详细描述器材问题..." />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="repairDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleRepairSubmit">提交报修</el-button>
      </template>
    </el-dialog>

    <!-- 保养提醒弹窗 -->
    <el-dialog v-model="reminderDialogVisible" title="保养提醒列表" width="600px">
      <el-table :data="reminders" stripe>
        <el-table-column prop="name" label="器材名称" min-width="120" show-overflow-tooltip />
        <el-table-column prop="code" label="编号" width="100" />
        <el-table-column label="提醒状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.isOverdue ? 'danger' : row.daysUntil === 0 ? 'warning' : 'info'">
              {{ row.isOverdue ? '已逾期' : row.reminderType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="nextMaintenance" label="应保养日期" width="120" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button type="success" size="small" @click="handleQuickMaintenance(row)">立即保养</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getEquipmentList, getMaintenanceReminders, addEquipment, updateEquipment, recordMaintenance, submitRepair } from '../../api/index.js'
import { ElMessage, ElMessageBox } from 'element-plus'

const equipmentList = ref([])
const reminders = ref([])
const dialogVisible = ref(false)
const maintenanceDialogVisible = ref(false)
const repairDialogVisible = ref(false)
const reminderDialogVisible = ref(false)
const isEdit = ref(false)
const currentEquipment = ref(null)

// 分页参数
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 搜索表单
const searchForm = reactive({
  name: '',
  status: null,
  canRent: null
})

const form = reactive({
  id: null,
  code: '',
  name: '',
  status: 1,
  canRent: true,
  maintenanceCycle: 30
})

const maintenanceForm = reactive({
  date: new Date().toISOString().split('T')[0],
  cycle: 30,
  content: '',
  operator: ''
})

const repairForm = reactive({
  description: ''
})

const statusMap = { 1: 'success', 2: 'warning', 3: 'danger' }

const loadData = async () => {
  const params = {
    page: pagination.page,
    size: pagination.size
  }
  if (searchForm.name) params.name = searchForm.name
  if (searchForm.status !== null) params.status = searchForm.status
  if (searchForm.canRent !== null) params.canRent = searchForm.canRent

  const res = await getEquipmentList(params)
  if (res.code === 200) {
    equipmentList.value = res.data.list
    pagination.total = res.data.total
  }

  // 加载保养提醒
  const rRes = await getMaintenanceReminders()
  if (rRes.code === 200) {
    reminders.value = rRes.data
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadData()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.status = null
  searchForm.canRent = null
  pagination.page = 1
  loadData()
}

onMounted(() => {
  loadData()
})

// 获取保养提示颜色
const getMaintenanceColor = (row) => {
  if (!row.nextMaintenance) return '#909399'
  const today = new Date()
  const nextDate = new Date(row.nextMaintenance)
  const daysUntil = Math.ceil((nextDate - today) / (1000 * 60 * 60 * 24))

  if (daysUntil < 0) return '#F56C6C' // 已逾期
  if (daysUntil <= 3) return '#E6A23C' // 即将到期
  if (daysUntil <= 7) return '#409EFF' // 本周到期
  return '#67C23A' // 正常
}

// 获取保养提示标签
const getMaintenanceTag = (row) => {
  if (!row.nextMaintenance) return null
  const today = new Date()
  const nextDate = new Date(row.nextMaintenance)
  const daysUntil = Math.ceil((nextDate - today) / (1000 * 60 * 60 * 24))

  if (daysUntil < 0) return { type: 'danger', text: '已逾期' }
  if (daysUntil === 0) return { type: 'warning', text: '今天' }
  if (daysUntil <= 3) return { type: 'warning', text: `${daysUntil}天后` }
  if (daysUntil <= 7) return { type: 'info', text: `${daysUntil}天后` }
  return null
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(form, { id: null, code: '', name: '', status: 1, canRent: true, maintenanceCycle: 30 })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleShowReminders = () => {
  reminderDialogVisible.value = true
}

const handleDoMaintenance = (row) => {
  currentEquipment.value = row
  maintenanceForm.date = new Date().toISOString().split('T')[0]
  maintenanceForm.cycle = 30
  maintenanceForm.content = ''
  maintenanceForm.operator = ''
  maintenanceDialogVisible.value = true
}

const handleQuickMaintenance = (row) => {
  currentEquipment.value = row
  handleDoMaintenance(row)
  reminderDialogVisible.value = false
}

const handleMaintenanceSubmit = async () => {
  const nextDate = new Date(maintenanceForm.date)
  nextDate.setDate(nextDate.getDate() + maintenanceForm.cycle)

  const res = await recordMaintenance(currentEquipment.value.id, {
    date: maintenanceForm.date,
    nextDate: nextDate.toISOString().split('T')[0],
    content: maintenanceForm.content,
    operator: maintenanceForm.operator
  })

  if (res.code === 200) {
    ElMessage.success('保养记录已保存')
    maintenanceDialogVisible.value = false
    loadData()
  } else {
    ElMessage.error(res.msg || '保存失败')
  }
}

const handleRepair = (row) => {
  currentEquipment.value = row
  repairForm.description = ''
  repairDialogVisible.value = true
}

const handleRepairSubmit = async () => {
  if (!repairForm.description) {
    ElMessage.warning('请输入问题描述')
    return
  }

  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
  const reporterId = userInfo.id || 0
  const res = await submitRepair(currentEquipment.value.id, reporterId, repairForm.description)

  if (res.code === 200) {
    ElMessage.success('报修申请已提交')
    repairDialogVisible.value = false
    loadData()
  } else {
    ElMessage.error(res.msg || '提交失败')
  }
}

const handleSubmit = async () => {
  if (!form.code || !form.name) {
    ElMessage.warning('请填写完整信息')
    return
  }

  const today = new Date().toISOString().split('T')[0]
  const nextDate = new Date()
  nextDate.setDate(nextDate.getDate() + (form.maintenanceCycle || 30))
  const nextDateStr = nextDate.toISOString().split('T')[0]

  let res
  if (isEdit.value) {
    res = await updateEquipment(form.id, { code: form.code, name: form.name, status: form.status, canRent: form.canRent })
  } else {
    res = await addEquipment({
      code: form.code,
      name: form.name,
      status: form.status,
      canRent: form.canRent,
      lastMaintenance: today,
      nextMaintenance: nextDateStr
    })
  }

  if (res.code === 200) {
    ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
    dialogVisible.value = false
    loadData()
  } else {
    ElMessage.error(res.msg || '操作失败')
  }
}
</script>