<template>
  <div class="member-home">
    <!-- 🌅 欢迎横幅 - 渐变背景 -->
    <div class="welcome-banner">
      <div class="welcome-content">
        <el-avatar :size="64" class="avatar-glow">
          {{ userInfo.realName?.charAt(0) || 'U' }}
        </el-avatar>
        <div class="welcome-text">
          <h1 class="greeting">
            {{ getGreeting() }}，{{ userInfo.realName }}！继续加油 💪
          </h1>
          <div class="member-info">
            <span class="info-tag">VIP会员</span>
            <span class="info-divider">|</span>
            <span>卡号：{{ userInfo.memberCard || '暂无' }}</span>
            <span class="info-divider">|</span>
            <span>到期：{{ userInfo.expireDate || '暂无' }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 📊 核心数据卡片 -->
    <div class="stats-grid">
      <div class="stat-card check-in">
        <div class="stat-icon">🔥</div>
        <div class="stat-content">
          <div class="stat-value">{{ weekCheckIns }}<span class="stat-unit">/7</span></div>
          <div class="stat-label">本周打卡</div>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: (weekCheckIns / 7 * 100) + '%' }"></div>
          </div>
        </div>
      </div>

      <div class="stat-card courses">
        <div class="stat-icon">💎</div>
        <div class="stat-content">
          <div class="stat-value">{{ userInfo.courseCount || 0 }}</div>
          <div class="stat-label">剩余课时</div>
          <div class="stat-subtext">继续保持训练节奏</div>
        </div>
      </div>

      <div class="stat-card streak">
        <div class="stat-icon">🏆</div>
        <div class="stat-content">
          <div class="stat-value">{{ streakDays }}</div>
          <div class="stat-label">连续签到</div>
          <div class="badge-stars">
            <span v-for="n in Math.min(streakDays, 5)" :key="n" class="star">⭐</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 🎯 快速操作 & 📅 今日课程 -->
    <div class="main-content">
      <div class="quick-actions">
        <h3 class="section-title">🎯 快速操作</h3>
        <div class="actions-grid">
          <div 
            v-for="item in shortcuts" 
            :key="item.path"
            class="action-card"
            @click="router.push(item.path)"
          >
            <div class="action-icon">{{ item.icon }}</div>
            <div class="action-label">{{ item.label }}</div>
          </div>
        </div>
      </div>

      <div class="today-courses">
        <h3 class="section-title">📅 今日课程推荐</h3>
        <div class="course-list">
          <div 
            v-for="course in todayCourses" 
            :key="course.id"
            class="course-card"
          >
            <div class="course-header">
              <div class="course-name">{{ course.name }}</div>
              <el-tag 
                :type="course.enrolled >= course.capacity ? 'danger' : 'success'" 
                size="small"
              >
                {{ course.enrolled }}/{{ course.capacity }}
              </el-tag>
            </div>
            <div class="course-details">
              <div class="detail-item">
                <span class="detail-icon">🕐</span>
                <span>{{ course.time }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-icon">📍</span>
                <span>{{ course.place }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-icon">👨‍🏫</span>
                <span>{{ course.coachName }}</span>
              </div>
            </div>
            <el-button 
              type="primary" 
              size="small" 
              class="book-btn"
              @click="router.push('/member/course')"
            >
              立即预约
            </el-button>
          </div>

          <div v-if="todayCourses.length === 0" class="empty-state">
            <div class="empty-icon">📭</div>
            <div>暂无今日课程</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 📊 健身趋势（可选，后续集成 ECharts） -->
    <div class="trend-section">
      <h3 class="section-title">📊 我的健身趋势（最近 7 天）</h3>
      <div class="trend-chart">
        <div class="chart-placeholder">
          <div class="chart-tip">💡 集成 ECharts 后显示详细数据</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getUserInfo, getCourseList } from '../../api/index.js'

const router = useRouter()
const userInfo = ref({})
const todayCourses = ref([])
const weekCheckIns = ref(5) // 模拟数据，实际应从 API 获取
const streakDays = ref(15) // 模拟数据

const shortcuts = [
  { icon: '📅', label: '预约课程', path: '/member/course' },
  { icon: '📋', label: '我的课程', path: '/member/my-course' },
  { icon: '✅', label: '签到', path: '/member/checkin' },
  { icon: '🏋️', label: '器材租借', path: '/member/equipment' }
]

const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 9) return '早上好'
  if (hour < 12) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  if (hour < 22) return '晚上好'
  return '夜深了'
}

onMounted(async () => {
  const token = localStorage.getItem('token')
  const res = await getUserInfo(token)
  if (res.code === 200) userInfo.value = res.data

  const courseRes = await getCourseList()
  if (courseRes.code === 200) todayCourses.value = courseRes.data.list.slice(0, 3)
})
</script>

<style scoped>
/* ========== 容器布局 ========== */
.member-home {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--space-lg);
}

/* ========== 🌅 欢迎横幅 ========== */
.welcome-banner {
  background: var(--member-gradient);
  border-radius: var(--radius-2xl);
  padding: var(--space-2xl);
  margin-bottom: var(--space-xl);
  box-shadow: var(--member-glow);
  position: relative;
  overflow: hidden;
}

.welcome-banner::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
  animation: pulse 8s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.3; }
  50% { transform: scale(1.1); opacity: 0.6; }
}

.welcome-content {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  position: relative;
  z-index: 1;
}

.avatar-glow {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border: 3px solid rgba(255, 255, 255, 0.3);
  font-size: 28px;
  color: white;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.welcome-text {
  flex: 1;
}

.greeting {
  color: white;
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 var(--space-sm) 0;
  text-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.member-info {
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.info-tag {
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 12px;
  border-radius: var(--radius-full);
  font-weight: 600;
  backdrop-filter: blur(10px);
}

.info-divider {
  opacity: 0.5;
}

/* ========== 📊 核心数据卡片 ========== */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-lg);
  margin-bottom: var(--space-xl);
}

.stat-card {
  background: white;
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
  box-shadow: var(--shadow-md);
  display: flex;
  align-items: center;
  gap: var(--space-md);
  transition: all var(--duration-normal) var(--ease-smooth);
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
}

.stat-card.check-in::before { background: var(--accent-energy); }
.stat-card.courses::before { background: var(--accent-info); }
.stat-card.streak::before { background: var(--accent-gold); }

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-xl);
}

.stat-icon {
  font-size: 48px;
  opacity: 0.9;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--neutral-800);
  line-height: 1;
  margin-bottom: var(--space-xs);
}

.stat-unit {
  font-size: 18px;
  color: var(--neutral-500);
  margin-left: 4px;
}

.stat-label {
  font-size: 14px;
  color: var(--neutral-500);
  margin-bottom: var(--space-sm);
}

.stat-subtext {
  font-size: 12px;
  color: var(--neutral-400);
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: var(--neutral-200);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--accent-energy);
  border-radius: var(--radius-full);
  transition: width var(--duration-slow) var(--ease-smooth);
  animation: shimmer 2s ease-in-out infinite;
}

@keyframes shimmer {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.badge-stars {
  display: flex;
  gap: 4px;
  margin-top: var(--space-xs);
}

.star {
  font-size: 14px;
  animation: twinkle 1.5s ease-in-out infinite;
}

.star:nth-child(2) { animation-delay: 0.1s; }
.star:nth-child(3) { animation-delay: 0.2s; }
.star:nth-child(4) { animation-delay: 0.3s; }
.star:nth-child(5) { animation-delay: 0.4s; }

@keyframes twinkle {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

/* ========== 🎯 主内容区域 ========== */
.main-content {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: var(--space-xl);
  margin-bottom: var(--space-xl);
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--neutral-800);
  margin: 0 0 var(--space-lg) 0;
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

/* 快速操作 */
.actions-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-md);
}

.action-card {
  background: white;
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  text-align: center;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  transition: all var(--duration-fast) var(--ease-smooth);
  border: 2px solid transparent;
}

.action-card:hover {
  transform: translateY(-4px) scale(1.05);
  box-shadow: var(--shadow-lg);
  border-color: var(--accent-energy);
}

.action-icon {
  font-size: 36px;
  margin-bottom: var(--space-sm);
  transition: transform var(--duration-fast) var(--ease-bounce);
}

.action-card:hover .action-icon {
  transform: scale(1.2) rotate(5deg);
}

.action-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--neutral-700);
}

/* 今日课程 */
.course-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.course-card {
  background: white;
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  box-shadow: var(--shadow-sm);
  transition: all var(--duration-fast) var(--ease-smooth);
  border-left: 4px solid var(--accent-energy);
}

.course-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateX(4px);
}

.course-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-md);
}

.course-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--neutral-800);
}

.course-details {
  display: flex;
  gap: var(--space-lg);
  margin-bottom: var(--space-md);
  font-size: 13px;
  color: var(--neutral-600);
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.detail-icon {
  font-size: 14px;
}

.book-btn {
  width: 100%;
}

.empty-state {
  text-align: center;
  padding: var(--space-3xl);
  color: var(--neutral-400);
}

.empty-icon {
  font-size: 48px;
  margin-bottom: var(--space-md);
  opacity: 0.5;
}

/* ========== 📊 健身趋势 ========== */
.trend-section {
  background: white;
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
  box-shadow: var(--shadow-sm);
}

.trend-chart {
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-placeholder {
  text-align: center;
  color: var(--neutral-400);
}

.chart-tip {
  font-size: 14px;
}

/* ========== 响应式设计 ========== */
@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stat-card:last-child {
    grid-column: span 2;
  }
}

@media (max-width: 768px) {
  .main-content {
    grid-template-columns: 1fr;
  }
  
  .welcome-content {
    flex-direction: column;
    text-align: center;
  }
  
  .member-info {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .stat-card:last-child {
    grid-column: auto;
  }
  
  .course-details {
    flex-direction: column;
    gap: var(--space-sm);
  }
}
</style>
