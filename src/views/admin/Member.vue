<template>
  <div>
    <el-card>
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-weight: bold;">👥 会员管理</span>
          <el-button type="primary" size="small" @click="handleAdd">新增会员</el-button>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" style="margin-bottom: 15px;">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="姓名/手机号/会员卡号" clearable style="width: 180px;" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px;">
            <el-option :value="1" label="正常" />
            <el-option :value="0" label="禁用" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="memberList" stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="realName" label="姓名" min-width="100" />
        <el-table-column prop="username" label="账号" min-width="120" />
        <el-table-column prop="phone" label="手机号" min-width="130" />
        <el-table-column prop="memberCard" label="会员卡号" min-width="120" />
        <el-table-column prop="expireDate" label="到期日期" min-width="120" />
        <el-table-column prop="courseCount" label="剩余课程" min-width="100" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">{{ row.status === 1 ? '正常' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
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

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑会员' : '新增会员'" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="姓名"><el-input v-model="form.realName" /></el-form-item>
        <el-form-item label="账号"><el-input v-model="form.username" :disabled="isEdit" /></el-form-item>
        <el-form-item label="手机号"><el-input v-model="form.phone" /></el-form-item>
        <el-form-item label="会员卡号"><el-input v-model="form.memberCard" /></el-form-item>
        <el-form-item label="到期日期"><el-date-picker v-model="form.expireDate" type="date" style="width: 100%;" /></el-form-item>
        <el-form-item label="剩余课程"><el-input-number v-model="form.courseCount" :min="0" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">正常</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getMemberList, getMemberById, addMember, updateMember, deleteMember } from '../../api/index.js'
import { ElMessage, ElMessageBox } from 'element-plus'

const memberList = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)

// 分页参数
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: null
})

const form = reactive({ id: null, realName: '', username: '', phone: '', memberCard: '', expireDate: '', courseCount: 0, status: 1 })

const loadData = async () => {
  const params = {
    page: pagination.page,
    size: pagination.size
  }
  if (searchForm.keyword) params.keyword = searchForm.keyword
  if (searchForm.status !== null) params.status = searchForm.status

  const res = await getMemberList(params)
  if (res.code === 200) {
    memberList.value = res.data.list
    pagination.total = res.data.total
  } else {
    ElMessage.error(res.msg || '加载失败')
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = null
  pagination.page = 1
  loadData()
}

onMounted(loadData)

const handleAdd = () => {
  isEdit.value = false
  Object.assign(form, { id: null, realName: '', username: '', phone: '', memberCard: '', expireDate: '', courseCount: 0, status: 1 })
  dialogVisible.value = true
}

const handleEdit = async (row) => {
  isEdit.value = true
  const res = await getMemberById(row.id)
  if (res.code === 200) {
    Object.assign(form, { id: row.id, ...res.data })
  }
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该会员？', '提示', { type: 'warning' }).then(async () => {
    const res = await deleteMember(row.id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      loadData()
    } else {
      ElMessage.error(res.msg || '删除失败')
    }
  }).catch(() => {})
}

const handleSubmit = async () => {
  if (!form.realName || !form.username) { ElMessage.warning('请填写完整信息'); return }
  const res = isEdit.value
    ? await updateMember(form.id, form)
    : await addMember({ ...form, password: '123456' })
  if (res.code === 200) {
    ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
    dialogVisible.value = false
    loadData()
  } else {
    ElMessage.error(res.msg || '操作失败')
  }
}
</script>