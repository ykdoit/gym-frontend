// 假数据 - 用户表
export const users = [
  {
    id: 1,
    username: 'admin',
    password: '123456',
    realName: '管理员',
    phone: '13800138000',
    role: 3, // 管理员
    avatar: null,
    status: 1
  },
  {
    id: 2,
    username: 'coach01',
    password: '123456',
    realName: '李教练',
    phone: '13800138001',
    role: 2, // 教练
    avatar: null,
    status: 1,
    specialty: '瑜伽、普拉提',
    intro: '10年瑜伽教学经验，擅长减脂塑形'
  },
  {
    id: 3,
    username: 'coach02',
    password: '123456',
    realName: '王教练',
    phone: '13800138002',
    role: 2,
    avatar: null,
    status: 1,
    specialty: '动感单车、拳击',
    intro: '8年健身教学经验，体能训练专家'
  },
  {
    id: 4,
    username: 'member01',
    password: '123456',
    realName: '谢佳霖',
    phone: '13800138003',
    role: 1, // 会员
    avatar: null,
    status: 1,
    memberCard: 'VIP001',
    expireDate: '2026-12-31',
    courseCount: 20
  },
  {
    id: 5,
    username: 'member02',
    password: '123456',
    realName: '张三',
    phone: '13800138004',
    role: 1,
    avatar: null,
    status: 1,
    memberCard: 'VIP002',
    expireDate: '2026-06-30',
    courseCount: 15
  }
]

// 课程数据
export const courses = [
  {
    id: 1,
    name: '瑜伽课',
    coachId: 2,
    coachName: '李教练',
    date: '2026-03-23',
    time: '18:00-19:00',
    place: '1号教室',
    capacity: 20,
    enrolled: 8,
    status: 1,
    intro: '适合初学者的瑜伽入门课程，注重呼吸调节和基础体式'
  },
  {
    id: 2,
    name: '动感单车',
    coachId: 3,
    coachName: '王教练',
    date: '2026-03-23',
    time: '19:00-20:00',
    place: '单车房',
    capacity: 20,
    enrolled: 15,
    status: 1,
    intro: '高强度的有氧训练，快速燃烧脂肪'
  },
  {
    id: 3,
    name: '普拉提',
    coachId: 2,
    coachName: '李教练',
    date: '2026-03-24',
    time: '10:00-11:00',
    place: '2号教室',
    capacity: 15,
    enrolled: 5,
    status: 1,
    intro: '核心力量训练，改善体态'
  },
  {
    id: 4,
    name: '拳击训练',
    coachId: 3,
    coachName: '王教练',
    date: '2026-03-24',
    time: '14:00-15:00',
    place: '拳击室',
    capacity: 10,
    enrolled: 6,
    status: 1,
    intro: '释放压力，提升心肺功能'
  }
]

// 器材数据
export const equipments = [
  {
    id: 1,
    name: '跑步机',
    code: 'EQ001',
    status: 1, // 1-正常 2-待保养 3-待维修
    statusText: '正常',
    lastMaintenance: '2026-03-01',
    nextMaintenance: '2026-04-01',
    canRent: true
  },
  {
    id: 2,
    name: '哑铃套装',
    code: 'EQ002',
    status: 1,
    statusText: '正常',
    lastMaintenance: '2026-02-15',
    nextMaintenance: '2026-05-15',
    canRent: true
  },
  {
    id: 3,
    name: '动感单车',
    code: 'EQ003',
    status: 2,
    statusText: '待保养',
    lastMaintenance: '2026-01-20',
    nextMaintenance: '2026-03-20',
    canRent: false
  },
  {
    id: 4,
    name: '瑜伽垫',
    code: 'EQ004',
    status: 1,
    statusText: '正常',
    lastMaintenance: '2026-03-10',
    nextMaintenance: '2026-06-10',
    canRent: true
  },
  {
    id: 5,
    name: '卧推架',
    code: 'EQ005',
    status: 3,
    statusText: '待维修',
    lastMaintenance: '2026-02-01',
    nextMaintenance: '2026-05-01',
    canRent: false
  }
]

// 会员课程预约记录
export const memberCourses = [
  {
    id: 1,
    memberId: 4,
    memberName: '谢佳霖',
    courseId: 1,
    courseName: '瑜伽课',
    date: '2026-03-23',
    time: '18:00-19:00',
    status: 1, // 1-已预约 2-已完成 3-已取消
    checkIn: false
  },
  {
    id: 2,
    memberId: 4,
    memberName: '谢佳霖',
    courseId: 2,
    courseName: '动感单车',
    date: '2026-03-23',
    time: '19:00-20:00',
    status: 1,
    checkIn: false
  },
  {
    id: 3,
    memberId: 5,
    memberName: '张三',
    courseId: 1,
    courseName: '瑜伽课',
    date: '2026-03-23',
    time: '18:00-19:00',
    status: 1,
    checkIn: false
  }
]

// 租借记录
export const rentals = [
  {
    id: 1,
    memberId: 4,
    memberName: '谢佳霖',
    equipmentId: 2,
    equipmentName: '哑铃套装',
    applyDate: '2026-03-22',
    status: 0, // 0-待审批 1-已通过 2-已拒绝
    reason: '家中锻炼使用'
  }
]

// 报修记录
export const repairs = [
  {
    id: 1,
    equipmentId: 5,
    equipmentName: '卧推架',
    reporter: '王教练',
    reporterId: 3,
    reportDate: '2026-03-21',
    status: 0, // 0-待处理 1-维修中 2-已完成
    description: '支架螺丝松动，存在安全隐患'
  }
]

// 教学评价
export const evaluations = [
  {
    id: 1,
    courseId: 1,
    courseName: '瑜伽课',
    memberId: 4,
    memberName: '谢佳霖',
    coachId: 2,
    coachName: '李教练',
    date: '2026-03-20',
    content: '学员进步很快，体式掌握良好',
    score: 5
  }
]

// 统计数据
export const statistics = {
  memberCount: 256,
  coachCount: 12,
  courseCount: 48,
  todayCheckIn: 38,
  monthRevenue: 58600,
  hotCourses: [
    { name: '瑜伽课', count: 156 },
    { name: '动感单车', count: 142 },
    { name: '普拉提', count: 98 }
  ],
  memberTrend: [
    { month: '1月', count: 180 },
    { month: '2月', count: 195 },
    { month: '3月', count: 220 },
    { month: '4月', count: 245 },
    { month: '5月', count: 256 }
  ]
}
