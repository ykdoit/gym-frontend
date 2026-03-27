import { createRouter, createWebHistory } from 'vue-router'

import Home from '../views/login/index.vue'

import MemberLayout from '../views/layout/MemberLayout.vue'
import MemberHome from '../views/member/Home.vue'
import MemberProfile from '../views/member/Profile.vue'
import MemberCourse from '../views/member/Course.vue'
import MyCourse from '../views/member/MyCourse.vue'
import CoachList from '../views/member/Coach.vue'
import Equipment from '../views/member/Equipment.vue'
import Report from '../views/member/Report.vue'
import CoachLayout from '../views/layout/CoachLayout.vue'
import CoachHome from '../views/coach/Home.vue'
import CoachSchedule from '../views/coach/Schedule.vue'
import Students from '../views/coach/Students.vue'
import Evaluate from '../views/coach/Evaluate.vue'
import CoachProfile from '../views/coach/Profile.vue'
import AdminLayout from '../views/layout/AdminLayout.vue'
import AdminHome from '../views/admin/Home.vue'
import AdminMember from '../views/admin/Member.vue'
import AdminCoach from '../views/admin/Coach.vue'
import AdminCourse from '../views/admin/Course.vue'
import AdminEquipment from '../views/admin/Equipment.vue'
import AdminRental from '../views/admin/Rental.vue'
import AdminRepair from '../views/admin/Repair.vue'
import AdminProfile from '../views/admin/Profile.vue'
import Statistics from '../views/admin/Statistics.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Home,
    meta: { title: '登录' }
  },
  {
    path: '/member',
    component: MemberLayout,
    redirect: '/member/home',
    children: [
      { path: 'home', name: 'MemberHome', component: MemberHome, meta: { title: '首页' } },
      { path: 'profile', name: 'MemberProfile', component: MemberProfile, meta: { title: '个人信息' } },
      { path: 'course', name: 'MemberCourse', component: MemberCourse, meta: { title: '预约课程' } },
      { path: 'my-course', name: 'MyCourse', component: MyCourse, meta: { title: '我的课程' } },
      { path: 'coach', name: 'CoachList', component: CoachList, meta: { title: '教练列表' } },
      { path: 'equipment', name: 'Equipment', component: Equipment, meta: { title: '器材租借' } },
      { path: 'report', name: 'Report', component: Report, meta: { title: '报修申请' } }
    ]
  },
  {
    path: '/coach',
    component: CoachLayout,
    redirect: '/coach/home',
    children: [
      { path: 'home', name: 'CoachHome', component: CoachHome, meta: { title: '首页' } },
      { path: 'schedule', name: 'CoachSchedule', component: CoachSchedule, meta: { title: '我的课表' } },
      { path: 'students', name: 'Students', component: Students, meta: { title: '学员名单' } },
      { path: 'evaluate', name: 'Evaluate', component: Evaluate, meta: { title: '录入评价' } },
      { path: 'profile', name: 'CoachProfile', component: CoachProfile, meta: { title: '个人信息' } }
    ]
  },
  {
    path: '/admin',
    component: AdminLayout,
    redirect: '/admin/home',
    children: [
      { path: 'home', name: 'AdminHome', component: AdminHome, meta: { title: '首页' } },
      { path: 'member', name: 'AdminMember', component: AdminMember, meta: { title: '会员管理' } },
      { path: 'coach', name: 'AdminCoach', component: AdminCoach, meta: { title: '教练管理' } },
      { path: 'course', name: 'AdminCourse', component: AdminCourse, meta: { title: '课程管理' } },
      { path: 'equipment', name: 'AdminEquipment', component: AdminEquipment, meta: { title: '器材管理' } },
      { path: 'rental', name: 'AdminRental', component: AdminRental, meta: { title: '租借审批' } },
      { path: 'repair', name: 'AdminRepair', component: AdminRepair, meta: { title: '报修管理' } },
      { path: 'profile', name: 'AdminProfile', component: AdminProfile, meta: { title: '个人信息' } },
      { path: 'statistics', name: 'Statistics', component: Statistics, meta: { title: '数据统计' } }
    ]
  },
  {
    path: '/',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 角色路由映射
const rolePrefixMap = { 1: '/member', 2: '/coach', 3: '/admin' }

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.path === '/login' || to.path === '/') {
    next()
    return
  }
  if (!token) {
    next('/login')
    return
  }
  // 角色权限校验
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
  const role = userInfo.role
  if (!role) {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    next('/login')
    return
  }
  const allowedPrefix = rolePrefixMap[role]
  if (allowedPrefix && !to.path.startsWith(allowedPrefix)) {
    next(allowedPrefix + '/home')
    return
  }
  next()
})

export default router