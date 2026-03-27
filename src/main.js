import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import * as echarts from 'echarts'
import App from './App.vue'
import router from './router'
import './styles/design-tokens.css' // 引入设计令牌

const app = createApp(App)

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 全局注册echarts
app.config.globalProperties.$echarts = echarts

app.use(ElementPlus, { locale: zhCn })
app.use(router)
app.mount('#app')
