<template>
  <div class="profile-page">
    <!-- 顶部个人信息头部 -->
    <div class="profile-header">
      <div class="header-left">
        <div class="avatar-wrapper">
          <el-avatar :size="80" class="avatar coach-avatar">
            {{ userInfo.realName?.charAt(0) || 'C' }}
          </el-avatar>
        </div>
        <div class="user-info">
          <div class="user-name">{{ userInfo.realName || '教练' }}</div>
          <div class="user-meta">
            <el-tag type="warning" effect="dark" size="small">教练</el-tag>
            <span class="specialty" v-if="userInfo.specialty">{{ userInfo.specialty }}</span>
          </div>
        </div>
      </div>
      <div class="header-right">
        <el-button v-if="!isEdit" type="primary" @click="isEdit = true">
          <el-icon><Edit /></el-icon> 编辑信息
        </el-button>
        <template v-else>
          <el-button @click="cancelEdit">取消</el-button>
          <el-button type="primary" @click="handleSave">保存</el-button>
        </template>
      </div>
    </div>

    <!-- 主体内容 -->
    <div class="profile-body">
      <!-- 左侧：基本信息 -->
      <el-card class="info-card" shadow="never">
        <template #header>
          <span class="card-title">📝 基本信息</span>
        </template>
        <el-form :model="form" label-width="80px" label-position="left" :disabled="!isEdit">
          <el-form-item label="姓名">
            <el-input v-model="form.realName" placeholder="请输入姓名" />
          </el-form-item>
          <el-form-item label="手机号">
            <el-input v-model="form.phone" placeholder="请输入手机号" />
          </el-form-item>
          <el-form-item label="专长">
            <el-input v-model="form.specialty" placeholder="请输入专长" />
          </el-form-item>
          <el-form-item label="个人简介">
            <el-input v-model="form.intro" type="textarea" :rows="3" placeholder="介绍一下自己吧" />
          </el-form-item>
        </el-form>
      </el-card>

      <!-- 右侧：教练卡 + 账户安全 -->
      <div class="right-panel">
        <!-- 教练卡 -->
        <div class="coach-card">
          <div class="card-bg"></div>
          <div class="card-content">
            <div class="card-header">
              <span class="card-brand">🏋️ GYM FITNESS</span>
              <span class="card-type">专业教练</span>
            </div>
            <div class="card-name">{{ userInfo.realName || '教练' }}</div>
            <div class="card-specialty" v-if="userInfo.specialty">专长：{{ userInfo.specialty }}</div>
            <div class="card-footer">
              <div class="card-item">
                <span class="label">手机号</span>
                <span class="value">{{ userInfo.phone || '未设置' }}</span>
              </div>
              <div class="card-item">
                <span class="label">状态</span>
                <span class="value active">在职</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 账户安全 -->
        <el-card class="security-card" shadow="never">
          <template #header>
            <span class="card-title">🔐 账户安全</span>
          </template>
          <div class="security-item" @click="showPasswordDialog = true">
            <div class="security-left">
              <el-icon size="20"><Key /></el-icon>
              <span>登录密码</span>
            </div>
            <div class="security-right">
              <span class="security-status">已设置</span>
              <el-icon><ArrowRight /></el-icon>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 修改密码弹窗 -->
    <el-dialog v-model="showPasswordDialog" title="修改密码" width="400px" :close-on-click-modal="false">
      <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="80px">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入原密码" />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码" />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="请确认新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showPasswordDialog = false">取消</el-button>
        <el-button type="primary" @click="handleChangePassword">确认修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getUserInfo, updateCoach, changePassword as apiChangePassword } from '../../api/index.js'
import { ElMessage } from 'element-plus'

const userInfo = ref({})
const isEdit = ref(false)
const showPasswordDialog = ref(false)
const passwordFormRef = ref(null)

const form = reactive({ realName: '', phone: '', specialty: '', intro: '' })
const passwordForm = reactive({ oldPassword: '', newPassword: '', confirmPassword: '' })

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: (rule, value, callback) => {
      if (value !== passwordForm.newPassword) callback(new Error('两次输入的密码不一致'))
      else callback()
    }, trigger: 'blur' }
  ]
}

onMounted(async () => {
  const res = await getUserInfo()
  if (res.code === 200) {
    userInfo.value = res.data
    Object.assign(form, { realName: res.data.realName || '', phone: res.data.phone || '', specialty: res.data.specialty || '', intro: res.data.intro || '' })
  }
})

const cancelEdit = () => {
  isEdit.value = false
  Object.assign(form, { realName: userInfo.value.realName || '', phone: userInfo.value.phone || '', specialty: userInfo.value.specialty || '', intro: userInfo.value.intro || '' })
}

const handleSave = async () => {
  const res = await updateCoach(userInfo.value.id, { realName: form.realName, phone: form.phone, specialty: form.specialty, intro: form.intro })
  if (res.code === 200) {
    ElMessage.success('保存成功')
    isEdit.value = false
    userInfo.value = { ...userInfo.value, ...form }
  } else {
    ElMessage.error(res.msg || '保存失败')
  }
}

const handleChangePassword = async () => {
  const valid = await passwordFormRef.value.validate().catch(() => false)
  if (!valid) return
  const res = await apiChangePassword(userInfo.value.id, passwordForm.oldPassword, passwordForm.newPassword)
  if (res.code === 200) {
    ElMessage.success('密码修改成功，请重新登录')
    showPasswordDialog.value = false
    setTimeout(() => {
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      window.location.href = '/login'
    }, 1500)
  } else {
    ElMessage.error(res.msg || '修改失败')
  }
}
</script>

<style scoped>
.profile-page {
  max-width: 1000px;
  margin: 0 auto;
}

/* 头部 */
.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  border-radius: 12px;
  padding: 24px 32px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.avatar-wrapper {
  position: relative;
}

.avatar.coach-avatar {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  font-size: 32px;
  color: #fff;
}

.user-name {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.user-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 6px;
}

.specialty {
  color: #909399;
  font-size: 14px;
}

/* 主体 */
.profile-body {
  display: flex;
  gap: 20px;
}

.info-card {
  flex: 1;
  border-radius: 12px;
}

.card-title {
  font-weight: 600;
  color: #303133;
}

.right-panel {
  width: 360px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 教练卡 */
.coach-card {
  position: relative;
  border-radius: 16px;
  padding: 24px;
  color: #fff;
  overflow: hidden;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.card-bg {
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 60%);
  pointer-events: none;
}

.card-content {
  position: relative;
  z-index: 1;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.card-brand {
  font-size: 12px;
  letter-spacing: 2px;
  opacity: 0.8;
}

.card-type {
  background: rgba(255,255,255,0.2);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
}

.card-name {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 8px;
}

.card-specialty {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 20px;
}

.card-footer {
  display: flex;
  gap: 24px;
}

.card-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-item .label {
  font-size: 11px;
  opacity: 0.7;
}

.card-item .value {
  font-size: 14px;
  font-weight: 500;
}

.card-item .value.active {
  color: #90EE90;
}

/* 账户安全 */
.security-card {
  border-radius: 12px;
}

.security-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  cursor: pointer;
  transition: background 0.2s;
}

.security-item:hover {
  background: #f5f7fa;
  margin: 0 -16px;
  padding: 12px 16px;
  border-radius: 8px;
}

.security-left {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #606266;
}

.security-right {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #909399;
}

.security-status {
  font-size: 13px;
}
</style>
