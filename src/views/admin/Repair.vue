<template>
  <div>
    <el-card>
      <template #header>
        <span style="font-weight: bold;">🔧 报修管理</span></template>
      <!-- 搜索条件 -->
      <el-form :inline="true" style="margin-bottom: 16px;">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px;">
            <el-option label="待处理" :value="0" />
            <el-option label="已处理" :value="1" />
          </el-select>
        </el-form-item>
      </el-form>
      <!-- 表格 -->
      <el-table :data="repairList" stripe>
        <el-table-column prop="equipmentName" label="器材名称" min-width="120" show-overflow-tooltip />
        <el-table-column prop="reporterName" label="报修人" width="100" />
        <el-table-column prop="reportDate" label="报修日期" width="120" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'warning' : 'success'">
              {{ row.status === 0 ? '待处理' : '已处理' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="问题描述" show-overflow-tooltip />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" :disabled="row.status !== 0" @click="handleProcess(row)">标记已处理</el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :page-sizes="[10, 20, 50]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next"
        style="margin-top: 20px; justify-content: flex-end;"
        @size-change="loadData"
        @current-change="loadData"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getRepairList, processRepair } from '../../api/index.js'
import { ElMessage } from 'element-plus'

const repairList = ref([])
const pagination = reactive({ page: 1, size: 10, total: 0 })

const searchForm = reactive({ status: null })

onMounted(() => {
  loadData()
})

const loadData = async () => {
  const params = { page: pagination.page, size: pagination.size }
  if (searchForm.status !== null) params.status = searchForm.status
  const res = await getRepairList(params)
  if (res.code === 200) {
    repairList.value = res.data.list
    pagination.total = res.data.total
  }
}

const handleProcess = async (row) => {
  const res = await processRepair(row.id)
  if (res.code === 200) {
    ElMessage.success('已标记为已处理')
    loadData()
  } else {
    ElMessage.error(res.msg || '操作失败')
  }
}
</script>
