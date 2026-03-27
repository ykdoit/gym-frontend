<template>
  <div>
    <el-card>
      <template #header><span style="font-weight: bold;">👥 学员名单</span></template>
      <el-table :data="studentList" stripe>
        <el-table-column prop="memberName" label="学员姓名" width="120" />
        <el-table-column prop="courseName" label="课程" min-width="120" show-overflow-tooltip />
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="time" label="时间" width="150" />
        <el-table-column label="签到状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.checkIn ? 'success' : 'info'">{{ row.checkIn ? '已签到' : '未签到' }}</el-tag>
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
        @size-change="loadStudents"
        @current-change="loadStudents"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getCoachStudents, getUserInfo }  from '../../api/index.js'

const studentList = ref([])
const pagination = reactive({ page: 1, size: 10, total: 0 })

onMounted(async () => {
  loadStudents()
})

const loadStudents = async () => {
  const res = await getUserInfo()
  if (res.code === 200) {
    const sRes = await getCoachStudents(res.data.id, { page: pagination.page, size: pagination.size })
    if (sRes.code === 200) {
      studentList.value = sRes.data.list || sRes.data
      pagination.total = sRes.data.total || 0
    }
  }
}
</script>
