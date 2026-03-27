<template>
  <div>
    <el-card>
      <template #header>
        <span style="font-weight: bold;">📋 租借审批</span>
      </template>

      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" style="margin-bottom: 15px;">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px;">
            <el-option :value="0" label="待审批" />
            <el-option :value="1" label="已通过" />
            <el-option :value="2" label="已拒绝" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="rentalList" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="memberName" label="会员" width="100" />
        <el-table-column prop="equipmentName" label="器材" min-width="120" show-overflow-tooltip />
        <el-table-column prop="applyDate" label="申请日期" width="120" />
        <el-table-column prop="reason" label="租借原因" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]">{{ statusText[row.status] }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <template v-if="row.status === 0">
              <el-button type="success" size="small" @click="handleApprove(row, true)">通过</el-button>
              <el-button type="danger" size="small" @click="handleApprove(row, false)">拒绝</el-button>
            </template>
            <span v-else style="color: #909399;">已处理</span>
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getRentalList, approveRental } from '../../api/index.js'
import { ElMessage } from 'element-plus'

const rentalList = ref([])
const statusMap = { 0: 'warning', 1: 'success', 2: 'danger' }
const statusText = { 0: '待审批', 1: '已通过', 2: '已拒绝' }

// 分页参数
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 搜索表单
const searchForm = reactive({
  status: null
})

const loadData = async () => {
  const params = {
    page: pagination.page,
    size: pagination.size
  }
  if (searchForm.status !== null) params.status = searchForm.status

  const res = await getRentalList(params)
  if (res.code === 200) {
    rentalList.value = res.data.list
    pagination.total = res.data.total
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadData()
}

const handleReset = () => {
  searchForm.status = null
  pagination.page = 1
  loadData()
}

onMounted(() => {
  loadData()
})

const handleApprove = async (row, approved) => {
  const res = await approveRental(row.id, approved)
  if (res.code === 200) {
    ElMessage.success(res.msg)
    loadData()
  }
}
</script>