<template>
  <div>
    <el-card>
      <template #header><span style="font-weight: bold;">🔧 报修申请</span></template>
      <el-form :model="form" label-width="100px" style="max-width: 500px;">
        <el-form-item label="选择器材" required>
          <el-select v-model="form.equipmentId" placeholder="请选择器材" style="width: 100%;">
            <el-option v-for="e in equipmentList" :key="e.id" :label="`${e.code} - ${e.name}`" :value="e.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="问题描述" required>
          <el-input v-model="form.description" type="textarea" :rows="4" placeholder="请描述器材问题" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmit">提交报修</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card style="margin-top: 20px;">
      <template #header><span style="font-weight: bold;">📋 我的报修记录</span></template>
      <el-table :data="myRepairs" stripe>
        <el-table-column prop="equipmentName" label="器材" />
        <el-table-column prop="reportDate" label="报修日期" width="120" />
        <el-table-column prop="description" label="问题描述" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]">{{ statusText[row.status] }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getEquipmentList, submitRepair, getRepairList, getUserInfo }  from '../../api/index.js'
import { ElMessage } from 'element-plus'

const equipmentList = ref([])
const myRepairs = ref([])
const userId = ref(null)
const form = reactive({ equipmentId: null, description: '' })

const statusMap = { 0: 'warning', 1: 'success' }
const statusText = { 0: '待处理', 1: '已处理' }

onMounted(async () => {
  const res = await getEquipmentList()
  if (res.code === 200) equipmentList.value = res.data.list || res.data

  const token = localStorage.getItem('token')
  const userRes = await getUserInfo(token)
  if (userRes.code === 200) {
    userId.value = userRes.data.id
    const rRes = await getRepairList()
    if (rRes.code === 200) {
      const list = rRes.data.list || rRes.data
      myRepairs.value = list.filter(r => r.reporterId === userId.value)
    }
  }
})

const handleSubmit = async () => {
  if (!form.equipmentId || !form.description) {
    ElMessage.warning('请填写完整信息')
    return
  }
  const res = await submitRepair(form.equipmentId, userId.value, form.description)
  if (res.code === 200) {
    ElMessage.success('报修已提交！')
    form.equipmentId = null
    form.description = ''
    const rRes = await getRepairList()
    if (rRes.code === 200) {
      const list = rRes.data.list || rRes.data
      myRepairs.value = list.filter(r => r.reporterId === userId.value)
    }
  }
}
</script>
