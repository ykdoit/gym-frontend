<template>
  <div class="admin-home">
    <!-- 📊 核心指标仪表盘 -->
    <div class="dashboard-grid">
      <div 
        v-for="(stat, index) in statsCards" 
        :key="stat.label"
        class="stat-card"
        :class="`stat-card-${index}`"
      >
        <div class="stat-icon">{{ stat.icon }}</div>
        <div class="stat-content">
          <div class="stat-value">
            <span class="counter" :data-target="stat.value">{{ stat.value }}</span>
            <span v-if="stat.suffix" class="stat-suffix">{{ stat.suffix }}</span>
          </div>
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-trend" :class="stat.trend > 0 ? 'trend-up' : 'trend-down'">
            <span class="trend-icon">{{ stat.trend > 0 ? '↑' : '↓' }}</span>
            <span>{{ Math.abs(stat.trend) }}%</span>
            <span class="trend-text">较上月</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 📈 图表区域 -->
    <div class="charts-section">
      <div class="chart-card">
        <div class="chart-header">
          <h3 class="chart-title">📈 会员增长曲线</h3>
          <div class="chart-actions">
            <el-radio-group v-model="chartPeriod" size="small">
              <el-radio-button label="week">近7天</el-radio-button>
              <el-radio-button label="month">近30天</el-radio-button>
              <el-radio-button label="year">近1年</el-radio-button>
            </el-radio-group>
          </div>
        </div>
        <div ref="memberChartRef" class="chart-container"></div>
      </div>

      <div class="chart-card">
        <div class="chart-header">
          <h3 class="chart-title">🎯 热门课程排行</h3>
        </div>
        <div ref="courseChartRef" class="chart-container"></div>
      </div>
    </div>

    <!-- ⚠️ 异常预警 & 运营建议 -->
    <div class="alerts-section">
      <div class="alert-card">
        <h3 class="section-title">⚠️ 异常预警</h3>
        <div class="alert-list">
          <div v-for="alert in alerts" :key="alert.id" class="alert-item" :class="`alert-${alert.level}`">
            <div class="alert-icon">{{ alert.icon }}</div>
            <div class="alert-content">
              <div class="alert-title">{{ alert.title }}</div>
              <div class="alert-desc">{{ alert.description }}</div>
            </div>
            <el-button size="small" text @click="handleAlert(alert)">查看详情</el-button>
          </div>
        </div>
      </div>

      <div class="recommend-card">
        <h3 class="section-title">💡 运营建议</h3>
        <div class="recommend-list">
          <div v-for="(rec, index) in recommendations" :key="index" class="recommend-item">
            <div class="recommend-badge">{{ index + 1 }}</div>
            <div class="recommend-text">{{ rec }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 💰 营收分布 -->
    <div class="revenue-section">
      <div class="revenue-card">
        <div class="chart-header">
          <h3 class="chart-title">💰 本月营收分布</h3>
          <div class="revenue-total">
            <span class="total-label">总营收</span>
            <span class="total-value">¥{{ totalRevenue.toLocaleString() }}</span>
          </div>
        </div>
        <div ref="revenueChartRef" class="chart-container"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { getStatistics } from '../../api/index.js'
import * as echarts from 'echarts'

const stats = ref({ 
  memberCount: 0, 
  coachCount: 0, 
  courseCount: 0, 
  todayCheckIn: 0, 
  monthRevenue: 0, 
  hotCourses: [], 
  memberTrend: [] 
})

const chartPeriod = ref('month')
const memberChartRef = ref(null)
const courseChartRef = ref(null)
const revenueChartRef = ref(null)
let memberChart = null
let courseChart = null
let revenueChart = null

const statsCards = ref([
  { icon: '👥', label: '会员总数', value: 0, trend: 12, suffix: '' },
  { icon: '💪', label: '教练数量', value: 0, trend: 2, suffix: '' },
  { icon: '✅', label: '今日签到', value: 0, trend: 5, suffix: '' },
  { icon: '📅', label: '本月课程', value: 0, trend: -3, suffix: '' },
  { icon: '💰', label: '本月营收', value: 0, trend: 8, suffix: '' }
])

const totalRevenue = ref(128500)

const alerts = ref([
  { id: 1, icon: '⚠️', title: '3人连续7天未签到', description: '建议发送激活提醒', level: 'warning' },
  { id: 2, icon: '🔴', title: '2节课程预约率低于30%', description: '动感单车(周二)、瑜伽(周五)', level: 'danger' },
  { id: 3, icon: '📅', title: '12位会员本周即将到期', description: '建议联系续费', level: 'info' }
])

const recommendations = ref([
  '建议新增"普拉提"课程，近期需求增长 45%',
  '考虑在周末增加 10:00-12:00 时段，该时段预约率高达 92%',
  '教练"李明"本月评分最高(4.9)，可安排更多精品小班课'
])

onMounted(async () => {
  const res = await getStatistics()
  if (res.code === 200) {
    stats.value = res.data
    statsCards.value[0].value = res.data.memberCount
    statsCards.value[1].value = res.data.coachCount
    statsCards.value[2].value = res.data.todayCheckIn
    statsCards.value[3].value = res.data.courseCount
    statsCards.value[4].value = res.data.monthRevenue
    
    // 数字跳动动画
    animateNumbers()
    
    // 初始化图表
    initMemberChart(res.data.memberTrend)
    initCourseChart(res.data.hotCourses)
    initRevenueChart()
  }
})

onUnmounted(() => {
  memberChart?.dispose()
  courseChart?.dispose()
  revenueChart?.dispose()
  window.removeEventListener('resize', handleResize)
})

const handleResize = () => {
  memberChart?.resize()
  courseChart?.resize()
  revenueChart?.resize()
}

// 数字跳动动画
const animateNumbers = () => {
  statsCards.value.forEach(stat => {
    const target = stat.value
    let current = 0
    const increment = target / 30
    const timer = setInterval(() => {
      current += increment
      if (current >= target) {
        current = target
        clearInterval(timer)
      }
      stat.value = Math.floor(current)
    }, 30)
  })
}

// 会员增长图表
const initMemberChart = (data) => {
  memberChart = echarts.init(memberChartRef.value)
  window.addEventListener('resize', handleResize)
  
  const option = {
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: data?.map(d => d.month) || ['1月', '2月', '3月', '4月', '5月', '6月'],
      axisLine: { lineStyle: { color: '#909399' } }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#909399' } }
    },
    series: [{
      data: data?.map(d => d.count) || [120, 200, 150, 80, 70, 110],
      type: 'line',
      smooth: true,
      lineStyle: {
        width: 3,
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#667eea' },
          { offset: 1, color: '#764ba2' }
        ])
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(102, 126, 234, 0.3)' },
          { offset: 1, color: 'rgba(102, 126, 234, 0.05)' }
        ])
      },
      itemStyle: { color: '#667eea' }
    }],
    tooltip: { trigger: 'axis' }
  }
  
  memberChart.setOption(option)
}

// 热门课程图表
const initCourseChart = (data) => {
  courseChart = echarts.init(courseChartRef.value)
  
  const sortedData = (data || [
    { name: '瑜伽课', count: 89 },
    { name: '动感单车', count: 67 },
    { name: '搏击操', count: 45 },
    { name: '普拉提', count: 38 },
    { name: '健身操', count: 32 }
  ]).sort((a, b) => b.count - a.count)
  
  const option = {
    grid: { left: '3%', right: '10%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value', show: false },
    yAxis: { 
      type: 'category', 
      data: sortedData.map(d => d.name),
      axisLine: { show: false },
      axisTick: { show: false }
    },
    series: [{
      data: sortedData.map(d => d.count),
      type: 'bar',
      barWidth: '60%',
      itemStyle: {
        borderRadius: [0, 4, 4, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#00f260' },
          { offset: 1, color: '#0575e6' }
        ])
      },
      label: {
        show: true,
        position: 'right',
        formatter: '{c}人',
        color: '#606266'
      }
    }],
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } }
  }
  
  courseChart.setOption(option)
}

// 营收分布图表
const initRevenueChart = () => {
  revenueChart = echarts.init(revenueChartRef.value)
  
  const option = {
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        show: true,
        formatter: '{b}\n{d}%',
        color: '#606266'
      },
      data: [
        { value: 77100, name: '会员卡', itemStyle: { color: '#667eea' } },
        { value: 38550, name: '私教课', itemStyle: { color: '#f093fb' } },
        { value: 12850, name: '器材租借', itemStyle: { color: '#4fd1c5' } }
      ]
    }],
    tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
    legend: { bottom: '5%', left: 'center' }
  }
  
  revenueChart.setOption(option)
}

const handleAlert = (alert) => {
  console.log('查看告警详情:', alert)
  // 这里可以跳转到对应的详情页面
}
</script>

<style scoped>
/* ========== 容器布局 ========== */
.admin-home {
  background: linear-gradient(180deg, #0f0c29 0%, #1a1a2e 100%);
  min-height: calc(100vh - 60px);
  padding: var(--space-lg);
  position: relative;
}

.admin-home::before {
  content: '';
  position: absolute;
  inset: 0;
  background: 
    linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px),
    linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px);
  background-size: 20px 20px;
  pointer-events: none;
}

/* ========== 📊 核心指标仪表盘 ========== */
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: var(--space-lg);
  margin-bottom: var(--space-xl);
  position: relative;
  z-index: 1;
}

.stat-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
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
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #00f260, #0575e6, #667eea, #f093fb, #f5576c);
  opacity: 0;
  transition: opacity var(--duration-fast);
}

.stat-card:hover::before {
  opacity: 1;
}

.stat-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.08);
  box-shadow: 0 8px 32px rgba(0, 242, 96, 0.2);
}

.stat-icon {
  font-size: 40px;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: white;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-suffix {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.7);
  margin-left: 4px;
}

.stat-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 8px;
}

.stat-trend {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.trend-up {
  color: #00f260;
}

.trend-down {
  color: #f5576c;
}

.trend-icon {
  font-weight: bold;
}

.trend-text {
  color: rgba(255, 255, 255, 0.5);
  margin-left: 4px;
}

/* ========== 📈 图表区域 ========== */
.charts-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-xl);
  margin-bottom: var(--space-xl);
  position: relative;
  z-index: 1;
}

.chart-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-lg);
}

.chart-title {
  font-size: 16px;
  font-weight: 700;
  color: white;
  margin: 0;
}

.chart-container {
  height: 300px;
}

/* ========== ⚠️ 异常预警 & 运营建议 ========== */
.alerts-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-xl);
  margin-bottom: var(--space-xl);
  position: relative;
  z-index: 1;
}

.alert-card,
.recommend-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
}

.section-title {
  font-size: 16px;
  font-weight: 700;
  color: white;
  margin: 0 0 var(--space-lg) 0;
}

.alert-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.alert-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md);
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.03);
  border-left: 3px solid;
  transition: all var(--duration-fast);
}

.alert-item:hover {
  background: rgba(255, 255, 255, 0.05);
}

.alert-warning {
  border-left-color: #ff9800;
}

.alert-danger {
  border-left-color: #f44336;
  animation: pulse-glow 2s ease-in-out infinite;
}

@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 0 0 rgba(244, 67, 54, 0.4); }
  50% { box-shadow: 0 0 0 4px rgba(244, 67, 54, 0.1); }
}

.alert-info {
  border-left-color: #2196f3;
}

.alert-icon {
  font-size: 20px;
}

.alert-content {
  flex: 1;
}

.alert-title {
  font-size: 14px;
  font-weight: 600;
  color: white;
  margin-bottom: 2px;
}

.alert-desc {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.recommend-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.recommend-item {
  display: flex;
  gap: var(--space-md);
  padding: var(--space-md);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-md);
  transition: all var(--duration-fast);
}

.recommend-item:hover {
  background: rgba(255, 255, 255, 0.05);
  transform: translateX(4px);
}

.recommend-badge {
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: white;
  flex-shrink: 0;
}

.recommend-text {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
}

/* ========== 💰 营收分布 ========== */
.revenue-section {
  position: relative;
  z-index: 1;
}

.revenue-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
}

.revenue-total {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.total-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 4px;
}

.total-value {
  font-size: 24px;
  font-weight: 700;
  color: #00f260;
}

/* ========== 响应式设计 ========== */
@media (max-width: 1400px) {
  .dashboard-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 1024px) {
  .dashboard-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .charts-section,
  .alerts-section {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
  
  .chart-header {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-sm);
  }
}
</style>
