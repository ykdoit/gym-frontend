<template>
  <div class="equipment-page">
    <!-- 顶部统计卡片 -->
    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #667eea, #764ba2);">🏋️</div>
        <div class="stat-info">
          <div class="stat-value">{{ equipmentList.length }}</div>
          <div class="stat-label">可租借器材</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb, #f5576c);">📋</div>
        <div class="stat-info">
          <div class="stat-value">{{ pendingCount }}</div>
          <div class="stat-label">待审批</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe, #00f2fe);">✅</div>
        <div class="stat-info">
          <div class="stat-value">{{ usingCount }}</div>
          <div class="stat-label">使用中</div>
        </div>
      </div>
    </div>

    <!-- Tab 切换 -->
    <el-card class="main-card" shadow="never">
      <el-tabs v-model="activeTab" class="equipment-tabs">
        <!-- 可租借器材 -->
        <el-tab-pane label="可租借器材" name="equipment">
          <div class="search-bar">
            <el-input v-model="searchForm.keyword" placeholder="搜索器材..." clearable @clear="loadEquipment" @keyup.enter="handleSearch" style="width: 240px;">
              <template #prefix><el-icon><Search /></el-icon></template>
            </el-input>
            <el-select v-model="searchForm.status" placeholder="状态" clearable @clear="loadEquipment" style="width: 120px;">
              <el-option label="正常" :value="1" />
              <el-option label="维护中" :value="2" />
            </el-select>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
          </div>

          <div class="equipment-grid">
            <div v-for="item in equipmentList" :key="item.id" class="equipment-card" :class="{ disabled: !item.canRent || item.status !== 1 }">
              <div class="eq-header">
                <div class="eq-code">{{ item.code }}</div>
                <el-tag :type="eqStatusMap[item.status]" size="small">{{ eqStatusText[item.status] }}</el-tag>
              </div>
              <div class="eq-name">{{ item.name }}</div>
              <div class="eq-meta">
                <span v-if="item.lastMaintenance">上次保养: {{ item.lastMaintenance }}</span>
                <span v-else>暂无保养记录</span>
              </div>
              <div class="eq-footer">
                <el-tag v-if="item.canRent && item.status === 1" type="success" effect="plain" size="small">可租借</el-tag>
                <el-tag v-else type="info" effect="plain" size="small">不可租借</el-tag>
                <el-button type="primary" size="small" round :disabled="!item.canRent || item.status !== 1" @click="handleRent(item)">
                  申请租借
                </el-button>
              </div>
            </div>
          </div>

          <div v-if="equipmentList.length === 0" class="empty-state">
            <div class="empty-icon">🏋️</div>
            <div>暂无可租借器材</div>
          </div>

          <el-pagination
            v-if="pagination.total > pagination.size"
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.size"
            :total="pagination.total"
            layout="prev, pager, next"
            style="margin-top: 20px; justify-content: center;"
            @current-change="loadEquipment"
          />
        </el-tab-pane>

        <!-- 我的租借 -->
        <el-tab-pane name="rentals">
          <template #label>
            <span>我的租借 <el-badge v-if="pendingCount > 0" :value="pendingCount" type="warning" style="margin-left: 6px;" /></span>
          </template>

          <div class="rental-list">
            <div v-for="item in myRentals" :key="item.id" class="rental-card" :class="'status-' + item.status">
              <div class="rental-left">
                <div class="rental-icon">{{ rentalStatusMap[item.status]?.icon || '📋' }}</div>
              </div>
              <div class="rental-main">
                <div class="rental-eq">{{ item.equipmentName }}</div>
                <div class="rental-reason">{{ item.reason }}</div>
                <div class="rental-date">{{ (item.applyDate || item.createTime || '').substring(0, 10) }}</div>
              </div>
              <div class="rental-right">
                <el-tag :type="rentalStatusMap[item.status]?.type" effect="dark">
                  {{ rentalStatusMap[item.status]?.label }}
                </el-tag>
                <el-button v-if="item.status === 1" type="warning" size="small" round style="margin-top: 8px;" @click="handleReturn(item)">
                  归还
                </el-button>
              </div>
            </div>
          </div>

          <div v-if="myRentals.length === 0" class="empty-state">
            <div class="empty-icon">📭</div>
            <div>暂无租借记录</div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 申请弹窗 -->
    <el-dialog v-model="dialogVisible" title="器材租借申请" width="420px" :close-on-click-modal="false">
      <div class="dialog-eq-info">
        <div class="dialog-eq-icon">🏋️</div>
        <div class="dialog-eq-name">{{ currentEquipment?.name }}</div>
        <div class="dialog-eq-code">编号: {{ currentEquipment?.code }}</div>
      </div>
      <el-form :model="form" label-position="top">
        <el-form-item label="租借原因" required>
          <el-input v-model="form.reason" type="textarea" :rows="3" placeholder="请简要说明租借用途..." />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitRent">提交申请</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { getEquipmentList, applyRental, getUserInfo, getRentalList } from '../../api/index.js'
import { ElMessage, ElMessageBox } from 'element-plus'

const BASE_URL = 'http://localhost:8080/api'

const activeTab = ref('equipment')
const equipmentList = ref([])
const myRentals = ref([])
const dialogVisible = ref(false)
const currentEquipment = ref(null)
const memberId = ref(null)
const form = reactive({ reason: '' })
const pagination = reactive({ page: 1, size: 10, total: 0 })
const searchForm = reactive({ keyword: '', status: null })

const eqStatusMap = { 1: 'success', 2: 'warning', 3: 'danger' }
const eqStatusText = { 1: '正常', 2: '维护中', 3: '已损坏' }
const rentalStatusMap = {
  0: { label: '待审批', type: 'warning', icon: '⏳' },
  1: { label: '使用中', type: 'success', icon: '✅' },
  2: { label: '已拒绝', type: 'danger', icon: '❌' },
  3: { label: '已归还', type: 'info', icon: '📦' }
}

const pendingCount = computed(() => myRentals.value.filter(r => r.status === 0).length)
const usingCount = computed(() => myRentals.value.filter(r => r.status === 1).length)

onMounted(async () => {
  const userRes = await getUserInfo()
  if (userRes.code === 200) memberId.value = userRes.data.id
  loadEquipment()
  loadRentals()
})

const loadEquipment = async () => {
  const params = { page: pagination.page, size: pagination.size }
  if (searchForm.keyword) params.keyword = searchForm.keyword
  if (searchForm.status != null) params.status = searchForm.status
  const res = await getEquipmentList(params)
  if (res.code === 200) {
    const list = res.data.list || res.data
    equipmentList.value = Array.isArray(list) ? list : []
    pagination.total = res.data.total || 0
  }
}

const loadRentals = async () => {
  const res = await getRentalList()
  if (res.code === 200) {
    const list = res.data.list || res.data
    myRentals.value = Array.isArray(list) ? list : []
  }
}

const handleSearch = () => { pagination.page = 1; loadEquipment() }
const handleReset = () => { searchForm.keyword = ''; searchForm.status = null; pagination.page = 1; loadEquipment() }

const handleRent = (row) => {
  currentEquipment.value = row
  form.reason = ''
  dialogVisible.value = true
}

const submitRent = async () => {
  if (!form.reason) { ElMessage.warning('请输入租借原因'); return }
  const res = await applyRental(memberId.value, currentEquipment.value.id, form.reason)
  if (res.code === 200) {
    ElMessage.success('申请已提交！')
    dialogVisible.value = false
    loadRentals()
  }
}

const handleReturn = async (row) => {
  try {
    await ElMessageBox.confirm('确定归还该器材？', '归还确认', { type: 'warning', confirmButtonText: '确认归还', cancelButtonText: '取消' })
    const token = localStorage.getItem('token')
    const response = await fetch(`${BASE_URL}/rentals/return/${row.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
    })
    const res = await response.json()
    if (res.code === 200) {
      ElMessage.success('归还成功')
      loadRentals()
      loadEquipment()
    } else {
      ElMessage.error(res.msg || '归还失败')
    }
  } catch { /* 用户取消 */ }
}
</script>

<style scoped>
.equipment-page {
  padding: 0;
}

.stats-row {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  flex: 1;
  background: #fff;
  border-radius: 12px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 2px;
}

.main-card {
  border-radius: 12px;
  border: none;
}

.equipment-tabs :deep(.el-tabs__header) {
  margin-bottom: 20px;
}

.equipment-tabs :deep(.el-tabs__item) {
  font-size: 15px;
  font-weight: 500;
}

.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.equipment-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.equipment-card {
  background: #fafbfc;
  border-radius: 12px;
  padding: 16px;
  border: 1px solid #ebeef5;
  transition: all 0.2s;
}

.equipment-card:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  border-color: #409eff;
}

.equipment-card.disabled {
  opacity: 0.6;
}

.eq-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.eq-code {
  font-size: 12px;
  color: #909399;
  font-family: monospace;
}

.eq-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}

.eq-meta {
  font-size: 12px;
  color: #909399;
  margin-bottom: 12px;
}

.eq-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}

/* 租借记录列表 */
.rental-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rental-card {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  border: 1px solid #ebeef5;
  gap: 16px;
}

.rental-card.status-0 {
  border-left: 3px solid #e6a23c;
}

.rental-card.status-1 {
  border-left: 3px solid #67c23a;
}

.rental-card.status-2 {
  border-left: 3px solid #f56c6c;
}

.rental-card.status-3 {
  border-left: 3px solid #909399;
}

.rental-icon {
  font-size: 28px;
}

.rental-main {
  flex: 1;
}

.rental-eq {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.rental-reason {
  font-size: 13px;
  color: #606266;
  margin-top: 4px;
}

.rental-date {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.rental-right {
  text-align: center;
  min-width: 80px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

/* 弹窗 */
.dialog-eq-info {
  text-align: center;
  padding: 20px 0;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 20px;
}

.dialog-eq-icon {
  font-size: 40px;
  margin-bottom: 8px;
}

.dialog-eq-name {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.dialog-eq-code {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}
</style>
