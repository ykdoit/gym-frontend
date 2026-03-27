// 真实 API 请求 - 连接后端
const BASE_URL = 'http://localhost:8080/api'

// 通用请求方法（含全局错误处理）
const request = async (url, options = {}) => {
  const token = localStorage.getItem('token')
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  try {
    const response = await fetch(`${BASE_URL}${url}`, {
      ...options,
      headers
    })

    const data = await response.json()

    // 处理 401 未授权
    if (data.code === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      window.location.href = '/login'
      return data
    }

    // 处理其他业务错误（非200）—— 由调用方决定是否显示，这里只返回
    return data
  } catch (e) {
    // 网络异常
    return { code: 500, msg: '网络错误，请检查后端服务是否启动', data: null }
  }
}

// ========== 认证相关 ==========
export const login = async (username, password) => {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  })
}

export const getUserInfo = async () => {
  return request('/auth/info')
}

// ========== 课程相关 ==========
export const getCourseList = async (params = {}) => {
  const query = new URLSearchParams(params).toString()
  return request(`/courses${query ? '?' + query : ''}`)
}

export const getCourseById = async (id) => {
  return request(`/courses/${id}`)
}

export const addCourse = async (courseData) => {
  return request('/courses', {
    method: 'POST',
    body: JSON.stringify(courseData)
  })
}

export const updateCourse = async (courseId, courseData) => {
  return request(`/courses/${courseId}`, {
    method: 'PUT',
    body: JSON.stringify(courseData)
  })
}

export const deleteCourse = async (id) => {
  return request(`/courses/${id}`, { method: 'DELETE' })
}

export const checkCourseConflict = async (courseData) => {
  return request('/courses/check-conflict', {
    method: 'POST',
    body: JSON.stringify(courseData)
  })
}

// ========== 会员相关 ==========
export const getMemberList = async (params = {}) => {
  const query = new URLSearchParams(params).toString()
  return request(`/members${query ? '?' + query : ''}`)
}

export const getMemberById = async (id) => {
  return request(`/members/${id}`)
}

export const addMember = async (data) => {
  return request('/members', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export const updateMember = async (id, data) => {
  return request(`/members/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
}

export const deleteMember = async (id) => {
  return request(`/members/${id}`, { method: 'DELETE' })
}

export const changePassword = async (id, oldPassword, newPassword) => {
  return request(`/members/${id}/password`, {
    method: 'PUT',
    body: JSON.stringify({ oldPassword, newPassword })
  })
}

export const getMemberCourses = async (memberId) => {
  return request(`/member-courses/member/${memberId}`)
}

export const getMemberCourseList = async (params = {}) => {
  const query = new URLSearchParams(params).toString()
  return request(`/member-courses${query ? '?' + query : ''}`)
}

export const enrollCourse = async (memberId, courseId) => {
  return request('/member-courses/enroll', {
    method: 'POST',
    body: JSON.stringify({ memberId, courseId })
  })
}

export const cancelCourse = async (recordId) => {
  return request(`/member-courses/cancel/${recordId}`, { method: 'POST' })
}

// ========== 教练相关 ==========
export const getCoachList = async () => {
  return request('/coaches')
}

export const getCoachPage = async (params = {}) => {
  const query = new URLSearchParams(params).toString()
  return request(`/coaches/page${query ? '?' + query : ''}`)
}

export const addCoach = async (data) => {
  return request('/coaches', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export const updateCoach = async (id, data) => {
  return request(`/coaches/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
}

export const deleteCoach = async (id) => {
  return request(`/coaches/${id}`, { method: 'DELETE' })
}

export const getCoachCourses = async (coachId, params = {}) => {
  const query = new URLSearchParams(params).toString()
  return request(`/courses/coach/${coachId}${query ? '?' + query : ''}`)
}

export const getCoachStudents = async (coachId, params = {}) => {
  const query = new URLSearchParams(params).toString()
  return request(`/statistics/coach/${coachId}/students${query ? '?' + query : ''}`)
}

// ========== 器材相关 ==========
export const getEquipmentList = async (params = {}) => {
  const query = new URLSearchParams(params).toString()
  return request(`/equipment${query ? '?' + query : ''}`)
}

export const addEquipment = async (data) => {
  return request('/equipment', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export const updateEquipment = async (id, data) => {
  return request(`/equipment/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
}

export const deleteEquipment = async (id) => {
  return request(`/equipment/${id}`, { method: 'DELETE' })
}

export const recordMaintenance = async (id, data) => {
  return request(`/equipment/${id}/maintenance`, {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export const applyRental = async (memberId, equipmentId, reason) => {
  return request('/rentals/apply', {
    method: 'POST',
    body: JSON.stringify({ memberId, equipmentId, reason })
  })
}

export const getRentalList = async (params = {}) => {
  const query = new URLSearchParams(params).toString()
  return request(`/rentals${query ? '?' + query : ''}`)
}

export const approveRental = async (id, approved) => {
  return request(`/rentals/approve/${id}`, {
    method: 'POST',
    body: JSON.stringify({ approved })
  })
}

// ========== 报修相关 ==========
export const submitRepair = async (equipmentId, reporterId, description) => {
  return request('/repairs/submit', {
    method: 'POST',
    body: JSON.stringify({ equipmentId, reporterId, description })
  })
}

export const getRepairList = async (params = {}) => {
  const query = new URLSearchParams(params).toString()
  return request(`/repairs${query ? '?' + query : ''}`)
}

export const processRepair = async (id) => {
  return request(`/repairs/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ status: 1 })
  })
}

export const getMaintenanceReminders = async () => {
  return request('/equipment/maintenance-reminders')
}

// ========== 签到 ==========
export const checkIn = async (courseId = null) => {
  return request('/check-ins', {
    method: 'POST',
    body: JSON.stringify({ courseId })
  })
}

// ========== 教学评价 ==========
export const getEvaluationsByCoach = async (coachId, params = {}) => {
  const query = new URLSearchParams(params).toString()
  return request(`/evaluations/coach/${coachId}${query ? '?' + query : ''}`)
}

export const submitEvaluation = async (data) => {
  return request('/evaluations', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

// ========== 通知相关 ==========
export const getNotifications = async () => {
  return request('/notifications')
}

export const getUnreadCount = async () => {
  return request('/notifications/unread-count')
}

export const markNotificationRead = async (id) => {
  return request(`/notifications/${id}/read`, { method: 'PUT' })
}

export const markAllRead = async () => {
  return request('/notifications/read-all', { method: 'PUT' })
}

export const notifyCourseChange = async (courseId, changeType, newData) => {
  return request('/notifications/course-change', {
    method: 'POST',
    body: JSON.stringify({ courseId, changeType, newData })
  })
}

// ========== 统计数据 ==========
export const getStatistics = async () => {
  return request('/statistics')
}

// ========== 文件上传 ==========
export const uploadAvatar = async (file) => {
  const token = localStorage.getItem('token')
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${BASE_URL}/upload/avatar`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  })
  return response.json()
}

export const updateAvatar = async (id, avatar) => {
  return request(`/members/${id}/avatar`, {
    method: 'PUT',
    body: JSON.stringify({ avatar })
  })
}