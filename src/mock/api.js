// 模拟 API 请求
import { users, courses, equipments, memberCourses, rentals, repairs, evaluations, statistics } from './data'

// 模拟延迟
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms))

// 登录
export const login = async (username, password) => {
  await delay()
  const user = users.find(u => u.username === username && u.password === password)
  if (user) {
    const { password, ...userInfo } = user
    return { code: 200, msg: '登录成功', data: { token: 'mock-token-' + user.id, userInfo } }
  }
  return { code: 401, msg: '账号或密码错误', data: null }
}

// 获取用户信息
export const getUserInfo = async (token) => {
  await delay()
  const userId = parseInt(token.replace('mock-token-', ''))
  const user = users.find(u => u.id === userId)
  if (user) {
    const { password, ...userInfo } = user
    return { code: 200, data: userInfo }
  }
  return { code: 401, msg: '用户不存在', data: null }
}

// ========== 课程相关 ==========
export const getCourseList = async (params = {}) => {
  await delay()
  let list = [...courses]
  if (params.status !== undefined) {
    list = list.filter(c => c.status === params.status)
  }
  return { code: 200, data: { list, total: list.length } }
}

export const getCourseById = async (id) => {
  await delay()
  const course = courses.find(c => c.id === id)
  return { code: 200, data: course }
}

// ========== 会员相关 ==========
export const getMemberList = async (params = {}) => {
  await delay()
  let list = users.filter(u => u.role === 1)
  return { code: 200, data: { list, total: list.length } }
}

export const getMemberCourses = async (memberId) => {
  await delay()
  let list = memberCourses.filter(m => m.memberId === memberId)
  return { code: 200, data: list }
}

export const enrollCourse = async (memberId, courseId) => {
  await delay()
  const course = courses.find(c => c.id === courseId)
  if (!course) return { code: 404, msg: '课程不存在' }
  if (course.enrolled >= course.capacity) return { code: 400, msg: '课程已满' }
  
  course.enrolled++
  const record = {
    id: memberCourses.length + 1,
    memberId,
    memberName: users.find(u => u.id === memberId).realName,
    courseId,
    courseName: course.name,
    date: course.date,
    time: course.time,
    status: 1,
    checkIn: false
  }
  memberCourses.push(record)
  return { code: 200, msg: '预约成功', data: record }
}

export const cancelCourse = async (recordId) => {
  await delay()
  const record = memberCourses.find(r => r.id === recordId)
  if (record) {
    record.status = 3
    const course = courses.find(c => c.id === record.courseId)
    if (course) course.enrolled--
    return { code: 200, msg: '取消成功' }
  }
  return { code: 404, msg: '记录不存在' }
}

// ========== 教练相关 ==========
export const getCoachList = async () => {
  await delay()
  const list = users.filter(u => u.role === 2).map(({ password, ...c }) => c)
  return { code: 200, data: list }
}

export const getCoachCourses = async (coachId) => {
  await delay()
  const list = courses.filter(c => c.coachId === coachId)
  return { code: 200, data: list }
}

export const getCoachStudents = async (coachId) => {
  await delay()
  const coachCourseIds = courses.filter(c => c.coachId === coachId).map(c => c.id)
  const list = memberCourses.filter(m => coachCourseIds.includes(m.courseId) && m.status !== 3)
  return { code: 200, data: list }
}

// ========== 器材相关 ==========
export const getEquipmentList = async () => {
  await delay()
  return { code: 200, data: equipments }
}

export const applyRental = async (memberId, equipmentId, reason) => {
  await delay()
  const equipment = equipments.find(e => e.id === equipmentId)
  const member = users.find(u => u.id === memberId)
  const record = {
    id: rentals.length + 1,
    memberId,
    memberName: member.realName,
    equipmentId,
    equipmentName: equipment.name,
    applyDate: new Date().toISOString().split('T')[0],
    status: 0,
    reason
  }
  rentals.push(record)
  return { code: 200, msg: '申请已提交', data: record }
}

export const getRentalList = async (status) => {
  await delay()
  let list = [...rentals]
  if (status !== undefined) list = list.filter(r => r.status === status)
  return { code: 200, data: list }
}

export const approveRental = async (id, approved) => {
  await delay()
  const rental = rentals.find(r => r.id === id)
  if (rental) {
    rental.status = approved ? 1 : 2
    return { code: 200, msg: approved ? '已通过' : '已拒绝' }
  }
  return { code: 404, msg: '记录不存在' }
}

// ========== 报修相关 ==========
export const submitRepair = async (equipmentId, reporterId, description) => {
  await delay()
  const equipment = equipments.find(e => e.id === equipmentId)
  const reporter = users.find(u => u.id === reporterId)
  const record = {
    id: repairs.length + 1,
    equipmentId,
    equipmentName: equipment.name,
    reporter: reporter.realName,
    reporterId,
    reportDate: new Date().toISOString().split('T')[0],
    status: 0,
    description
  }
  repairs.push(record)
  equipment.status = 3
  equipment.statusText = '待维修'
  return { code: 200, msg: '报修已提交', data: record }
}

export const getRepairList = async () => {
  await delay()
  return { code: 200, data: repairs }
}

// ========== 统计数据 ==========
export const getStatistics = async () => {
  await delay()
  return { code: 200, data: statistics }
}

// ========== 签到 ==========
export const checkIn = async (recordId) => {
  await delay()
  const record = memberCourses.find(r => r.id === recordId)
  if (record) {
    record.checkIn = true
    return { code: 200, msg: '签到成功' }
  }
  return { code: 404, msg: '记录不存在' }
}

// ========== 课程冲突检测 ==========
export const checkCourseConflict = async (courseData) => {
  await delay(200)
  const conflicts = []

  // 转换为日期对象便于比较
  const newDate = courseData.date
  const [newStart, newEnd] = courseData.time.split('-').map(t => {
    const [h, m] = t.trim().split(':')
    return parseInt(h) * 60 + parseInt(m)
  })

  // 检查教练时间冲突
  const coachCourses = courses.filter(c =>
    c.coachId === courseData.coachId &&
    c.date === newDate &&
    c.id !== courseData.id
  )

  for (const c of coachCourses) {
    const [start, end] = c.time.split('-').map(t => {
      const [h, m] = t.trim().split(':')
      return parseInt(h) * 60 + parseInt(m)
    })
    // 检查时间重叠
    if (!(newEnd <= start || newStart >= end)) {
      conflicts.push({
        type: 'coach',
        message: `教练「${c.coachName}」在 ${c.time} 已有「${c.name}」课程`,
        courseId: c.id
      })
    }
  }

  // 检查场地冲突
  const placeCourses = courses.filter(c =>
    c.place === courseData.place &&
    c.date === newDate &&
    c.id !== courseData.id
  )

  for (const c of placeCourses) {
    const [start, end] = c.time.split('-').map(t => {
      const [h, m] = t.trim().split(':')
      return parseInt(h) * 60 + parseInt(m)
    })
    if (!(newEnd <= start || newStart >= end)) {
      conflicts.push({
        type: 'place',
        message: `「${c.place}」在 ${c.time} 已被「${c.name}」使用`,
        courseId: c.id
      })
    }
  }

  return { code: 200, data: { hasConflict: conflicts.length > 0, conflicts } }
}

// ========== 课程调整通知 ==========
export const notifyCourseChange = async (courseId, changeType, newData) => {
  await delay()
  const course = courses.find(c => c.id === courseId)
  if (!course) return { code: 404, msg: '课程不存在' }

  // 获取预约该课程的会员
  const enrolledMembers = memberCourses.filter(m => m.courseId === courseId && m.status === 1)

  const notifications = enrolledMembers.map(m => ({
    memberId: m.memberId,
    memberName: m.memberName,
    courseName: course.name,
    changeType,
    message: changeType === 'time'
      ? `课程「${course.name}」时间已调整为 ${newData.date} ${newData.time}`
      : `课程「${course.name}」地点已调整为 ${newData.place}`,
    createTime: new Date().toISOString()
  }))

  return { code: 200, msg: `已通知 ${notifications.length} 位预约会员`, data: notifications }
}

// ========== 器材保养提醒 ==========
export const getMaintenanceReminders = async () => {
  await delay()
  const today = new Date()
  const reminders = []

  for (const eq of equipments) {
    const nextDate = new Date(eq.nextMaintenance)
    const daysUntil = Math.ceil((nextDate - today) / (1000 * 60 * 60 * 24))

    if (daysUntil <= 7 && daysUntil >= 0) {
      reminders.push({
        ...eq,
        daysUntil,
        isOverdue: daysUntil < 0,
        reminderType: daysUntil < 0 ? '已逾期' : daysUntil === 0 ? '今天' : `${daysUntil}天后`
      })
    }
  }

  return { code: 200, data: reminders }
}

// ========== 更新课程 ==========
export const updateCourse = async (courseId, courseData) => {
  await delay()
  const index = courses.findIndex(c => c.id === courseId)
  if (index === -1) return { code: 404, msg: '课程不存在' }

  const coach = users.find(u => u.id === courseData.coachId)
  courses[index] = {
    ...courses[index],
    ...courseData,
    coachName: coach?.realName || courses[index].coachName
  }

  return { code: 200, msg: '课程更新成功' }
}

// ========== 新增课程 ==========
export const addCourse = async (courseData) => {
  await delay()
  const coach = users.find(u => u.id === courseData.coachId)
  const newCourse = {
    id: courses.length + 1,
    ...courseData,
    coachName: coach?.realName || '',
    enrolled: 0,
    status: 1
  }
  courses.push(newCourse)
  return { code: 200, msg: '课程添加成功', data: newCourse }
}
