<template>
  <div>
    <el-card>
      <el-tabs v-model="activeTab">
        <!-- 录入教学评价 -->
        <el-tab-pane label="录入评价" name="input">
          <el-form :model="form" label-width="100px" style="max-width: 600px;">
            <el-form-item label="选择课程" required>
              <el-select v-model="form.courseId" placeholder="请选择课程" style="width: 100%;" @change="loadStudents">
                <el-option v-for="c in courseList" :key="c.id" :label="`${c.name} - ${c.date} ${c.time}`" :value="c.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="选择学员" required>
              <el-select v-model="form.memberId" placeholder="请选择学员" style="width: 100%;">
                <el-option v-for="s in studentsInCourse" :key="s.memberId" :label="s.memberName" :value="s.memberId" />
              </el-select>
            </el-form-item>
            <el-form-item label="评分" required>
              <el-rate v-model="form.score" />
            </el-form-item>
            <el-form-item label="评价内容" required>
              <el-input v-model="form.content" type="textarea" :rows="4" placeholder="请输入教学评价" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSubmit">提交评价</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 我录入的评价 -->
        <el-tab-pane name="my-input">
          <template #label>
            <span>我录入的评价 <el-tag size="small" type="info" style="margin-left: 4px;">{{ myEvaluations.length }}</el-tag></span>
          </template>
          <el-table :data="myEvaluations" stripe>
            <el-table-column prop="memberName" label="学员" width="100" />
            <el-table-column prop="courseName" label="课程" />
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column label="评分" width="150">
              <template #default="{ row }">
                <el-rate :model-value="row.score" disabled />
              </template>
            </el-table-column>
            <el-table-column prop="content" label="评价内容" show-overflow-tooltip />
          </el-table>
          <el-empty v-if="myEvaluations.length === 0" description="暂无录入记录" />
        </el-tab-pane>

        <!-- 收到的会员评价 -->
        <el-tab-pane name="received">
          <template #label>
            <span>收到的评价 <el-tag size="small" type="success" style="margin-left: 4px;">{{ receivedEvals.length }}</el-tag></span>
          </template>
          <div class="received-list">
            <div v-for="item in receivedEvals" :key="item.id" class="received-card">
              <div class="received-header">
                <span class="member-name">{{ item.memberName }}</span>
                <el-rate :model-value="item.score" disabled size="small" />
              </div>
              <div class="received-course">{{ item.courseName }} · {{ item.date }}</div>
              <div class="received-content">{{ item.content }}</div>
            </div>
          </div>
          <el-empty v-if="receivedEvals.length === 0" description="暂无会员评价" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getCoachCourses, getMemberCourseList, getUserInfo, getEvaluationsByCoach, submitEvaluation } from '../../api/index.js'
import { ElMessage } from 'element-plus'

const activeTab = ref('input')
const courseList = ref([])
const studentsInCourse = ref([])
const myEvaluations = ref([])
const receivedEvals = ref([])
const coachId = ref(null)
const form = reactive({ courseId: null, memberId: null, score: 5, content: '' })

onMounted(async () => {
  const res = await getUserInfo()
  if (res.code === 200) {
    coachId.value = res.data.id
    const cRes = await getCoachCourses(res.data.id, { page: 1, size: 100 })
    if (cRes.code === 200) courseList.value = cRes.data.list || cRes.data
    loadEvaluations()
  }
})

const loadStudents = async () => {
  if (!form.courseId) return
  const sRes = await getMemberCourseList({ courseId: form.courseId, page: 1, size: 100 })
  if (sRes.code === 200) {
    studentsInCourse.value = sRes.data.list || sRes.data
  }
}

const loadEvaluations = async () => {
  const eRes = await getEvaluationsByCoach(coachId.value, { page: 1, size: 100 })
  if (eRes.code === 200) {
    const list = eRes.data.list || eRes.data
    // 演示：按来源分开展示（实际应通过字段区分）
    myEvaluations.value = list
    // 收到的评价：模拟几条数据演示用
    receivedEvals.value = []
  }
}

const handleSubmit = async () => {
  if (!form.courseId || !form.memberId || !form.content) {
    ElMessage.warning('请填写完整信息')
    return
  }

  const selectedCourse = courseList.value.find(c => c.id === form.courseId)
  const selectedStudent = studentsInCourse.value.find(s => s.memberId === form.memberId)

  const res = await submitEvaluation({
    courseId: form.courseId,
    courseName: selectedCourse?.name,
    memberId: form.memberId,
    memberName: selectedStudent?.memberName,
    coachId: coachId.value,
    score: form.score,
    content: form.content,
    date: new Date().toISOString().split('T')[0]
  })

  if (res.code === 200) {
    ElMessage.success('评价已提交！')
    form.courseId = null
    form.memberId = null
    form.score = 5
    form.content = ''
    loadEvaluations()
  } else {
    ElMessage.error(res.msg || '提交失败')
  }
}
</script>

<style scoped>
.received-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.received-card {
  background: #fafbfc;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #ebeef5;
}

.received-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.member-name {
  font-weight: 600;
  color: #303133;
}

.received-course {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.received-content {
  color: #606266;
  line-height: 1.6;
}
</style>
