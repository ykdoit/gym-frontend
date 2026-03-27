<template>
  <div>
    <el-card>
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-weight: bold;">👨‍🏫 教练管理</span>
          <el-button type="primary" size="small" @click="handleAdd">新增教练</el-button>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" style="margin-bottom: 15px;">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="姓名/手机号" clearable style="width: 150px;" />
        </el-form-item>
        <el-form-item label="专长">
          <el-input v-model="searchForm.specialty" placeholder="专长" clearable style="width: 120px;" />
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

      <el-table :data="coachList" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="realName" label="姓名" width="100" />
        <el-table-column prop="username" label="账号" width="120" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="specialty" label="专长" min-width="100" show-overflow-tooltip />
        <el-table-column prop="intro" label="简介" show-overflow-tooltip />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">{{ row.status === 1 ? '正常' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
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

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑教练' : '新增教练'" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="头像">
          <div style="display: flex; align-items: center; gap: 15px;">
            <el-avatar :size="64" :src="form.avatar" style="background: #E6A23C; font-size: 24px; flex-shrink: 0;">
              {{ form.realName?.charAt(0) || '教' }}
            </el-avatar>
            <el-button size="small" :loading="uploading" @click="avatarInputRef.click()">
              {{ uploading ? '上传中...' : '上传头像' }}
            </el-button>
            <input ref="avatarInputRef" type="file" accept="image/*" style="display: none;" @change="handleAvatarChange" />
          </div>
        </el-form-item>
        <el-form-item label="姓名"><el-input v-model="form.realName" /></el-form-item>
        <el-form-item label="账号"><el-input v-model="form.username" :disabled="isEdit" /></el-form-item>
        <el-form-item label="手机号"><el-input v-model="form.phone" /></el-form-item>
        <el-form-item label="专长"><el-input v-model="form.specialty" placeholder="如：瑜伽、普拉提" /></el-form-item>
        <el-form-item label="简介"><el-input v-model="form.intro" type="textarea" :rows="3" /></el-form-item>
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
import { getCoachPage, addCoach, updateCoach, deleteCoach, uploadAvatar } from '../../api/index.js'
import { ElMessage, ElMessageBox } from 'element-plus'

const coachList = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const uploading = ref(false)
const avatarInputRef = ref(null)

// 分页参数
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  specialty: '',
  status: null
})

const form = reactive({ id: null, realName: '', username: '', phone: '', specialty: '', intro: '', status: 1, avatar: '' })

const handleAvatarChange = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return
  if (!file.type.startsWith('image/')) { ElMessage.error('只能上传图片文件'); return }
  if (file.size > 5 * 1024 * 1024) { ElMessage.error('图片大小不能超过5MB'); return }
  uploading.value = true
  const res = await uploadAvatar(file)
  uploading.value = false
  if (res.code === 200) {
    form.avatar = res.data.url
  } else {
    ElMessage.error(res.msg || '上传失败')
  }
  event.target.value = ''
}

const loadData = async () => {
  const params = {
    page: pagination.page,
    size: pagination.size
  }
  if (searchForm.keyword) params.keyword = searchForm.keyword
  if (searchForm.specialty) params.specialty = searchForm.specialty
  if (searchForm.status !== null) params.status = searchForm.status

  const res = await getCoachPage(params)
  if (res.code === 200) {
    coachList.value = res.data.list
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
  searchForm.specialty = ''
  searchForm.status = null
  pagination.page = 1
  loadData()
}

onMounted(loadData)

const handleAdd = () => {
  isEdit.value = false
  Object.assign(form, { id: null, realName: '', username: '', phone: '', specialty: '', intro: '', status: 1, avatar: '' })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该教练？', '提示', { type: 'warning' }).then(async () => {
    const res = await deleteCoach(row.id)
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
    ? await updateCoach(form.id, form)
    : await addCoach({ ...form, password: '123456', role: 2 })
  if (res.code === 200) {
    ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
    dialogVisible.value = false
    loadData()
  } else {
    ElMessage.error(res.msg || '操作失败')
  }
}
</script>