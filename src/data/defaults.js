// 训练类型分类标签
export const EXERCISE_CATEGORIES = ['力量', '有氧', '核心', '柔韧', '爆发', '其他']

// 训练单位预设
export const EXERCISE_UNITS = ['个', 'km', '米', '分钟', '秒', '组']

// 一周星期定义:0=周一 ... 6=周日(内部统一使用此映射,与 JS getDay 转换)
export const WEEKDAYS = [
  { key: 0, label: '周一', short: '一' },
  { key: 1, label: '周二', short: '二' },
  { key: 2, label: '周三', short: '三' },
  { key: 3, label: '周四', short: '四' },
  { key: 4, label: '周五', short: '五' },
  { key: 5, label: '周六', short: '六' },
  { key: 6, label: '周日', short: '日' }
]

// 训练类型分类配色(用于左侧色条与标签)
export const CATEGORY_COLORS = {
  力量: '#C8643C',
  有氧: '#2D6A4F',
  核心: '#D4A040',
  柔韧: '#5C7A5A',
  爆发: '#B8442E',
  其他: '#9A9388'
}

// 默认训练类型库(首次使用时注入)
// 结构:{ id, name, unit, category, defaultAmount, url }
// url 为 B 站等训练演示视频地址,可为空字符串
export const DEFAULT_EXERCISE_TYPES = [
  { id: 'e1', name: '俯卧撑', unit: '个', category: '力量', defaultAmount: 20, url: '' },
  { id: 'e2', name: '深蹲', unit: '个', category: '力量', defaultAmount: 30, url: '' },
  { id: 'e3', name: '引体向上', unit: '个', category: '力量', defaultAmount: 8, url: '' },
  { id: 'e4', name: '弓步蹲', unit: '个', category: '力量', defaultAmount: 20, url: '' },
  { id: 'e5', name: '哑铃推举', unit: '个', category: '力量', defaultAmount: 15, url: '' },
  { id: 'e6', name: '跑步', unit: 'km', category: '有氧', defaultAmount: 5, url: '' },
  { id: 'e7', name: '跳绳', unit: '分钟', category: '有氧', defaultAmount: 10, url: '' },
  { id: 'e8', name: '开合跳', unit: '个', category: '有氧', defaultAmount: 50, url: '' },
  { id: 'e9', name: '平板支撑', unit: '秒', category: '核心', defaultAmount: 60, url: '' },
  { id: 'e10', name: '卷腹', unit: '个', category: '核心', defaultAmount: 30, url: '' },
  { id: 'e11', name: '俄罗斯转体', unit: '个', category: '核心', defaultAmount: 40, url: '' },
  { id: 'e12', name: '拉伸放松', unit: '分钟', category: '柔韧', defaultAmount: 15, url: '' },
  { id: 'e13', name: '高抬腿', unit: '秒', category: '爆发', defaultAmount: 30, url: '' },
  { id: 'e14', name: '波比跳', unit: '个', category: '爆发', defaultAmount: 15, url: '' }
]

// 默认一周训练计划(首次使用时注入)
// 结构:{ id, weekday(0-6 周一-周日), exerciseTypeId, amount, sets }
export const DEFAULT_PLAN = [
  // 周一:上肢力量
  { id: 'p1', weekday: 0, exerciseTypeId: 'e1', amount: 20, sets: 3 },
  { id: 'p2', weekday: 0, exerciseTypeId: 'e3', amount: 8, sets: 3 },
  { id: 'p3', weekday: 0, exerciseTypeId: 'e5', amount: 15, sets: 3 },
  // 周二:有氧
  { id: 'p4', weekday: 1, exerciseTypeId: 'e6', amount: 5, sets: 1 },
  { id: 'p5', weekday: 1, exerciseTypeId: 'e7', amount: 10, sets: 3 },
  // 周三:核心
  { id: 'p6', weekday: 2, exerciseTypeId: 'e9', amount: 60, sets: 3 },
  { id: 'p7', weekday: 2, exerciseTypeId: 'e10', amount: 30, sets: 3 },
  { id: 'p8', weekday: 2, exerciseTypeId: 'e11', amount: 40, sets: 3 },
  // 周四:下肢力量
  { id: 'p9', weekday: 3, exerciseTypeId: 'e2', amount: 30, sets: 3 },
  { id: 'p10', weekday: 3, exerciseTypeId: 'e4', amount: 20, sets: 3 },
  // 周五:全身爆发
  { id: 'p11', weekday: 4, exerciseTypeId: 'e13', amount: 30, sets: 4 },
  { id: 'p12', weekday: 4, exerciseTypeId: 'e14', amount: 15, sets: 3 },
  { id: 'p13', weekday: 4, exerciseTypeId: 'e8', amount: 50, sets: 3 },
  // 周六:有氧 + 拉伸
  { id: 'p14', weekday: 5, exerciseTypeId: 'e6', amount: 5, sets: 1 },
  { id: 'p15', weekday: 5, exerciseTypeId: 'e12', amount: 15, sets: 1 },
  // 周日:休息日(无计划项)
]

// 默认体重记录(空数组,首次称重后开始记录)
export const DEFAULT_WEIGHT_RECORDS = []
