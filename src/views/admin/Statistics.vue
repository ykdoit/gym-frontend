<template>
  <div>
    <!-- 数据概览卡片 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="4">
        <el-card shadow="hover" style="text-align: center;">
          <div style="font-size: 28px; color: #409EFF; font-weight: bold;">{{ stats.memberCount }}</div>
          <div style="color: #909399; margin-top: 5px;">会员总数</div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover" style="text-align: center;">
          <div style="font-size: 28px; color: #67C23A; font-weight: bold;">{{ stats.coachCount }}</div>
          <div style="color: #909399; margin-top: 5px;">教练数量</div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover" style="text-align: center;">
          <div style="font-size: 28px; color: #E6A23C; font-weight: bold;">{{ stats.courseCount }}</div>
          <div style="color: #909399; margin-top: 5px;">课程总数</div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="hover" style="text-align: center;">
          <div style="font-size: 28px; color: #909399; font-weight: bold;">{{ stats.todayCheckIn }}</div>
          <div style="color: #909399; margin-top: 5px;">今日签到</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" style="text-align: center;">
          <div style="font-size: 28px; color: #F56C6C; font-weight: bold;">¥{{ stats.monthRevenue?.toLocaleString() }}</div>
          <div style="color: #909399; margin-top: 5px;">本月营收</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-weight: bold;">📈 会员增长趋势</span>
              <el-radio-group v-model="trendType" size="small">
                <el-radio-button value="line">折线图</el-radio-button>
                <el-radio-button value="bar">柱状图</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header><span style="font-weight: bold;">🔥 热门课程分布</span></template>
          <div ref="hotChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 收入统计 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="24">
        <el-card>
          <template #header><span style="font-weight: bold;">💰 月度营收统计</span></template>
          <div ref="revenueChartRef" style="height: 250px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 排行榜 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card>
          <template #header><span style="font-weight: bold;">🏆 热门课程排行</span></template>
          <el-table :data="stats.hotCourses" stripe size="small">
            <el-table-column type="index" label="排名" width="60" align="center">
              <template #default="{ $index }">
                <el-tag :type="$index === 0 ? 'danger' : $index === 1 ? 'warning' : 'info'" size="small">
                  {{ $index + 1 }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="课程名称" />
            <el-table-column prop="count" label="预约人数" width="100" align="center" />
            <el-table-column label="占比" width="150" align="center">
              <template #default="{ row }">
                <el-progress :percentage="getPercentage(row.count)" :stroke-width="10" />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header><span style="font-weight: bold;">📊 会员增长趋势表</span></template>
          <el-table :data="stats.memberTrend" stripe size="small">
            <el-table-column prop="month" label="月份" width="80" />
            <el-table-column prop="count" label="会员数" align="center" />
            <el-table-column label="增长" width="100" align="center">
              <template #default="{ row, $index }">
                <span v-if="$index > 0" style="color: #67C23A;">
                  +{{ row.count - stats.memberTrend[$index - 1].count }}
                </span>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="趋势" width="150">
              <template #default="{ row }">
                <el-progress :percentage="getTrendPercentage(row.count)" :stroke-width="8" />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, getCurrentInstance, nextTick } from 'vue'
import { getStatistics }  from '../../api/index.js'

const stats = ref({
  memberCount: 0,
  coachCount: 0,
  courseCount: 0,
  todayCheckIn: 0,
  monthRevenue: 0,
  hotCourses: [],
  memberTrend: [],
  revenueTrend: []
})
const trendType = ref('line')
const trendChartRef = ref(null)
const hotChartRef = ref(null)
const revenueChartRef = ref(null)

// 在顶层获取 echarts 实例
const { appContext } = getCurrentInstance()
const echarts = appContext.config.globalProperties.$echarts

const loadData = async () => {
  const res = await getStatistics()
  if (res.code === 200) {
    stats.value = res.data
    await nextTick()
    renderCharts()
  }
}

// 计算百分比
const getPercentage = (count) => {
  if (!stats.value.hotCourses?.length) return 0
  const total = stats.value.hotCourses.reduce((sum, c) => sum + c.count, 0)
  return Math.round((count / total) * 100)
}

// 计算会员趋势进度条百分比
const getTrendPercentage = (count) => {
  if (!stats.value.memberTrend?.length) return 0
  const maxCount = Math.max(...stats.value.memberTrend.map(item => item.count))
  return Math.round((count / maxCount) * 100)
}

// 渲染图表
const renderCharts = () => {
  // 会员增长趋势图
  if (trendChartRef.value && stats.value.memberTrend?.length) {
    const trendChart = echarts.init(trendChartRef.value)
    const option = {
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        data: stats.value.memberTrend.map(item => item.month),
        boundaryGap: trendType.value === 'bar'
      },
      yAxis: { type: 'value' },
      series: [{
        name: '会员数量',
        data: stats.value.memberTrend.map(item => item.count),
        type: trendType.value,
        smooth: trendType.value === 'line',
        areaStyle: trendType.value === 'line' ? { color: 'rgba(64, 158, 255, 0.2)' } : undefined,
        lineStyle: { color: '#409EFF', width: 2 },
        itemStyle: { color: '#409EFF' },
        barWidth: '50%'
      }]
    }
    trendChart.setOption(option)
  }

  // 热门课程饼图
  if (hotChartRef.value && stats.value.hotCourses?.length) {
    const hotChart = echarts.init(hotChartRef.value)
    hotChart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c}人 ({d}%)' },
      legend: { orient: 'vertical', left: 'left' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
        label: { show: true, formatter: '{b}: {c}' },
        data: stats.value.hotCourses.map((item, index) => ({
          name: item.name,
          value: item.count,
          itemStyle: {
            color: ['#F56C6C', '#E6A23C', '#409EFF', '#67C23A', '#909399'][index % 5]
          }
        }))
      }]
    })
  }

  // 月度营收柱状图
  if (revenueChartRef.value && stats.value.revenueTrend?.length) {
    const months = stats.value.revenueTrend.map(item => item.month)
    const revenues = stats.value.revenueTrend.map(item => item.revenue)
    const revenueChart = echarts.init(revenueChartRef.value)
    revenueChart.setOption({
      tooltip: { trigger: 'axis', formatter: '{b}: ¥{c}' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: months },
      yAxis: { type: 'value', axisLabel: { formatter: '¥{value}' } },
      series: [{
        name: '营收',
        data: revenues,
        type: 'bar',
        barWidth: '50%',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#67C23A' },
            { offset: 1, color: '#95D475' }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      }]
    })
  }
}

// 监听图表类型变化
watch(trendType, () => {
  renderCharts()
})

onMounted(() => {
  loadData()
})
</script>
