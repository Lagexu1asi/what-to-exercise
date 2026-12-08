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

// 食物分类(用于食物库与摄入记录筛选)
export const FOOD_CATEGORIES = ['主食', '肉蛋', '蔬菜', '水果', '奶豆', '零食', '饮料', '其他']

// 食物红绿灯分级:suitable 字段取值
export const SUITABLE_TYPES = ['适合', '中性', '不宜']

// 餐次类型(摄入记录按餐次分组)
export const MEAL_TYPES = ['早餐', '午餐', '晚餐', '加餐']

// 训练强度三档(作用于当天训练量与消耗,因子为训练量倍数)
export const INTENSITY = [
  { key: 'low', label: '低', factor: 0.5 },
  { key: 'mid', label: '中', factor: 1 },
  { key: 'high', label: '高', factor: 1.5 }
]

// 摄入页「常用」食物(置顶显示,id 引用食物库)
export const FAVORITE_FOOD_IDS = ['f68', 'f21', 'f7']

// 默认训练类型库(首次使用时注入)
// 结构:{ id, name, unit, category, defaultAmount, caloriePerUnit, url }
// caloriePerUnit 为每单位消耗卡路里(kcal),以 60kg 参考体重按 MET 值折算:
//   消耗(kcal)=MET × 体重(kg) × 时间(h),计数类再除以每分钟完成次数
// url 为 B 站等训练演示视频地址,可为空字符串
export const DEFAULT_EXERCISE_TYPES = [
  { id: 'e1', name: '俯卧撑', unit: '个', category: '力量', defaultAmount: 20, caloriePerUnit: 0.13, url: '' },
  { id: 'e2', name: '深蹲', unit: '个', category: '力量', defaultAmount: 30, caloriePerUnit: 0.25, url: '' },
  { id: 'e3', name: '引体向上', unit: '个', category: '力量', defaultAmount: 8, caloriePerUnit: 0.8, url: '' },
  { id: 'e4', name: '弓步蹲', unit: '个', category: '力量', defaultAmount: 20, caloriePerUnit: 0.25, url: '' },
  { id: 'e5', name: '哑铃推举', unit: '个', category: '力量', defaultAmount: 15, caloriePerUnit: 0.3, url: '' },
  { id: 'e6', name: '跑步', unit: 'km', category: '有氧', defaultAmount: 5, caloriePerUnit: 60, url: '' },
  { id: 'e7', name: '跳绳', unit: '分钟', category: '有氧', defaultAmount: 10, caloriePerUnit: 12, url: '' },
  { id: 'e8', name: '开合跳', unit: '个', category: '有氧', defaultAmount: 50, caloriePerUnit: 0.13, url: '' },
  { id: 'e9', name: '平板支撑', unit: '秒', category: '核心', defaultAmount: 60, caloriePerUnit: 0.07, url: '' },
  { id: 'e10', name: '卷腹', unit: '个', category: '核心', defaultAmount: 30, caloriePerUnit: 0.13, url: '' },
  { id: 'e11', name: '俄罗斯转体', unit: '个', category: '核心', defaultAmount: 40, caloriePerUnit: 0.13, url: '' },
  { id: 'e12', name: '拉伸放松', unit: '分钟', category: '柔韧', defaultAmount: 15, caloriePerUnit: 3, url: '' },
  { id: 'e13', name: '高抬腿', unit: '秒', category: '爆发', defaultAmount: 30, caloriePerUnit: 0.13, url: '' },
  { id: 'e14', name: '波比跳', unit: '个', category: '爆发', defaultAmount: 15, caloriePerUnit: 0.5, url: '' }
]

// 默认一周训练计划(首次使用时注入)
// 结构:{ id, weekday(0-6 周一-周日), exerciseTypeId, amount, sets }
// 减脂为主 + 腹肌为辅,全部无器械,周日休息
export const DEFAULT_PLAN = [
  // 周一:有氧 + 核心
  { id: 'p1', weekday: 0, exerciseTypeId: 'e7', amount: 10, sets: 3 },
  { id: 'p2', weekday: 0, exerciseTypeId: 'e14', amount: 15, sets: 3 },
  { id: 'p3', weekday: 0, exerciseTypeId: 'e9', amount: 60, sets: 3 },
  { id: 'p4', weekday: 0, exerciseTypeId: 'e10', amount: 30, sets: 3 },
  // 周二:有氧 + 上肢 + 核心
  { id: 'p5', weekday: 1, exerciseTypeId: 'e6', amount: 5, sets: 1 },
  { id: 'p6', weekday: 1, exerciseTypeId: 'e1', amount: 20, sets: 3 },
  { id: 'p7', weekday: 1, exerciseTypeId: 'e11', amount: 40, sets: 3 },
  // 周三:有氧 + 核心
  { id: 'p8', weekday: 2, exerciseTypeId: 'e8', amount: 50, sets: 3 },
  { id: 'p9', weekday: 2, exerciseTypeId: 'e13', amount: 30, sets: 4 },
  { id: 'p10', weekday: 2, exerciseTypeId: 'e9', amount: 60, sets: 3 },
  { id: 'p11', weekday: 2, exerciseTypeId: 'e10', amount: 30, sets: 3 },
  // 周四:有氧 + 下肢 + 核心
  { id: 'p12', weekday: 3, exerciseTypeId: 'e7', amount: 10, sets: 3 },
  { id: 'p13', weekday: 3, exerciseTypeId: 'e14', amount: 15, sets: 3 },
  { id: 'p14', weekday: 3, exerciseTypeId: 'e2', amount: 30, sets: 3 },
  { id: 'p15', weekday: 3, exerciseTypeId: 'e11', amount: 40, sets: 3 },
  // 周五:有氧 + 上肢 + 核心
  { id: 'p16', weekday: 4, exerciseTypeId: 'e6', amount: 5, sets: 1 },
  { id: 'p17', weekday: 4, exerciseTypeId: 'e1', amount: 20, sets: 3 },
  { id: 'p18', weekday: 4, exerciseTypeId: 'e9', amount: 60, sets: 3 },
  { id: 'p19', weekday: 4, exerciseTypeId: 'e10', amount: 30, sets: 3 },
  // 周六:有氧 + 拉伸 + 核心
  { id: 'p20', weekday: 5, exerciseTypeId: 'e8', amount: 50, sets: 3 },
  { id: 'p21', weekday: 5, exerciseTypeId: 'e7', amount: 10, sets: 3 },
  { id: 'p22', weekday: 5, exerciseTypeId: 'e12', amount: 15, sets: 1 },
  { id: 'p23', weekday: 5, exerciseTypeId: 'e10', amount: 30, sets: 3 }
  // 周日:休息日(无计划项)
]

// 默认体重记录(空数组,首次称重后开始记录)
export const DEFAULT_WEIGHT_RECORDS = []

// 默认食物库(首次使用时注入)
// 结构:{ id, name, category, kcalPer100g, suitable }
//   category: FOOD_CATEGORIES 之一
//   suitable: '适合' | '中性' | '不宜'(红绿灯分级)
// kcalPer100g 为每 100 克可食部分的热量(kcal),取常见营养数据近似值
export const DEFAULT_FOODS = [
  // ===== 主食 =====
  { id: 'f1', name: '米饭', category: '主食', kcalPer100g: 116, suitable: '中性' },
  { id: 'f77', name: '小米粥', category: '主食', kcalPer100g: 46, suitable: '适合' },
  { id: 'f78', name: '小米燕麦粥', category: '主食', kcalPer100g: 55, suitable: '适合' },
  { id: 'f6', name: '红薯', category: '主食', kcalPer100g: 86, suitable: '适合' },
  { id: 'f8', name: '面条', category: '主食', kcalPer100g: 110, suitable: '中性' },
  { id: 'f7', name: '土豆', category: '主食', kcalPer100g: 77, suitable: '中性' },
  { id: 'f76', name: '麻辣牛肉包', category: '主食', kcalPer100g: 260, suitable: '中性' },
  { id: 'f75', name: '酸菜粉丝包', category: '主食', kcalPer100g: 230, suitable: '中性' },
  { id: 'f79', name: '红糖馒头', category: '主食', kcalPer100g: 240, suitable: '中性' },
  { id: 'f10', name: '白馒头', category: '主食', kcalPer100g: 223, suitable: '中性' },
  { id: 'f69', name: '抄手', category: '主食', kcalPer100g: 250, suitable: '中性' },
  { id: 'f70', name: '蛋炒饭', category: '主食', kcalPer100g: 190, suitable: '中性' },
  { id: 'f4', name: '全麦面包', category: '主食', kcalPer100g: 246, suitable: '适合' },
  { id: 'f3', name: '燕麦片', category: '主食', kcalPer100g: 367, suitable: '适合' },

  // ===== 肉蛋 =====
  { id: 'f11', name: '鸡胸肉', category: '肉蛋', kcalPer100g: 118, suitable: '适合' },
  { id: 'f12', name: '鸡蛋', category: '肉蛋', kcalPer100g: 139, suitable: '适合' },
  { id: 'f68', name: '煎蛋', category: '肉蛋', kcalPer100g: 144, suitable: '适合' },
  { id: 'f13', name: '鸡腿肉', category: '肉蛋', kcalPer100g: 181, suitable: '中性' },
  { id: 'f14', name: '瘦牛肉', category: '肉蛋', kcalPer100g: 106, suitable: '适合' },
  { id: 'f15', name: '五花肉', category: '肉蛋', kcalPer100g: 568, suitable: '不宜' },
  { id: 'f16', name: '猪里脊', category: '肉蛋', kcalPer100g: 155, suitable: '中性' },
  { id: 'f17', name: '三文鱼', category: '肉蛋', kcalPer100g: 139, suitable: '适合' },
  { id: 'f18', name: '虾', category: '肉蛋', kcalPer100g: 93, suitable: '适合' },
  { id: 'f19', name: '培根', category: '肉蛋', kcalPer100g: 541, suitable: '不宜' },
  { id: 'f20', name: '火腿肠', category: '肉蛋', kcalPer100g: 212, suitable: '不宜' },
  { id: 'f71', name: '糖醋排骨', category: '肉蛋', kcalPer100g: 330, suitable: '不宜' },
  { id: 'f73', name: '水煮虾', category: '肉蛋', kcalPer100g: 93, suitable: '适合' },

  // ===== 蔬菜 =====
  { id: 'f21', name: '西兰花', category: '蔬菜', kcalPer100g: 36, suitable: '适合' },
  { id: 'f22', name: '黄瓜', category: '蔬菜', kcalPer100g: 16, suitable: '适合' },
  { id: 'f23', name: '生菜', category: '蔬菜', kcalPer100g: 15, suitable: '适合' },
  { id: 'f24', name: '番茄', category: '蔬菜', kcalPer100g: 18, suitable: '适合' },
  { id: 'f25', name: '菠菜', category: '蔬菜', kcalPer100g: 24, suitable: '适合' },
  { id: 'f26', name: '胡萝卜', category: '蔬菜', kcalPer100g: 39, suitable: '适合' },
  { id: 'f27', name: '冬瓜', category: '蔬菜', kcalPer100g: 12, suitable: '适合' },
  { id: 'f28', name: '芹菜', category: '蔬菜', kcalPer100g: 16, suitable: '适合' },
  { id: 'f72', name: '白菜鸡蛋豆腐汤', category: '蔬菜', kcalPer100g: 45, suitable: '适合' },
  { id: 'f74', name: '水煮南瓜', category: '蔬菜', kcalPer100g: 23, suitable: '适合' },

  // ===== 水果 =====
  { id: 'f29', name: '苹果', category: '水果', kcalPer100g: 53, suitable: '适合' },
  { id: 'f30', name: '蓝莓', category: '水果', kcalPer100g: 57, suitable: '适合' },
  { id: 'f31', name: '香蕉', category: '水果', kcalPer100g: 93, suitable: '中性' },
  { id: 'f32', name: '橙子', category: '水果', kcalPer100g: 47, suitable: '适合' },
  { id: 'f33', name: '草莓', category: '水果', kcalPer100g: 32, suitable: '适合' },
  { id: 'f34', name: '西瓜', category: '水果', kcalPer100g: 31, suitable: '适合' },
  { id: 'f35', name: '榴莲', category: '水果', kcalPer100g: 147, suitable: '不宜' },
  { id: 'f36', name: '葡萄', category: '水果', kcalPer100g: 45, suitable: '中性' },
  { id: 'f37', name: '芒果', category: '水果', kcalPer100g: 60, suitable: '中性' },

  // ===== 奶豆 =====
  { id: 'f38', name: '无糖酸奶', category: '奶豆', kcalPer100g: 60, suitable: '适合' },
  { id: 'f39', name: '纯牛奶', category: '奶豆', kcalPer100g: 54, suitable: '适合' },
  { id: 'f40', name: '脱脂牛奶', category: '奶豆', kcalPer100g: 34, suitable: '适合' },
  { id: 'f41', name: '豆腐', category: '奶豆', kcalPer100g: 84, suitable: '适合' },
  { id: 'f42', name: '无糖豆浆', category: '奶豆', kcalPer100g: 30, suitable: '适合' },
  { id: 'f43', name: '希腊酸奶', category: '奶豆', kcalPer100g: 59, suitable: '适合' },
  { id: 'f44', name: '全脂炼乳', category: '奶豆', kcalPer100g: 332, suitable: '不宜' },
  { id: 'f45', name: '奶酪', category: '奶豆', kcalPer100g: 328, suitable: '中性' },

  // ===== 零食 =====
  { id: 'f46', name: '混合坚果', category: '零食', kcalPer100g: 600, suitable: '中性' },
  { id: 'f47', name: '核桃', category: '零食', kcalPer100g: 646, suitable: '中性' },
  { id: 'f48', name: '海苔', category: '零食', kcalPer100g: 180, suitable: '适合' },
  { id: 'f49', name: '牛肉干', category: '零食', kcalPer100g: 550, suitable: '中性' },
  { id: 'f50', name: '原味爆米花', category: '零食', kcalPer100g: 387, suitable: '中性' },
  { id: 'f51', name: '薯片', category: '零食', kcalPer100g: 550, suitable: '不宜' },
  { id: 'f52', name: '巧克力', category: '零食', kcalPer100g: 546, suitable: '不宜' },
  { id: 'f53', name: '饼干', category: '零食', kcalPer100g: 435, suitable: '不宜' },
  { id: 'f54', name: '辣条', category: '零食', kcalPer100g: 400, suitable: '不宜' },

  // ===== 饮料 =====
  { id: 'f55', name: '白开水', category: '饮料', kcalPer100g: 0, suitable: '适合' },
  { id: 'f56', name: '无糖茶', category: '饮料', kcalPer100g: 0, suitable: '适合' },
  { id: 'f57', name: '黑咖啡', category: '饮料', kcalPer100g: 2, suitable: '适合' },
  { id: 'f58', name: '运动饮料', category: '饮料', kcalPer100g: 24, suitable: '中性' },
  { id: 'f59', name: '可乐', category: '饮料', kcalPer100g: 43, suitable: '不宜' },
  { id: 'f60', name: '奶茶', category: '饮料', kcalPer100g: 70, suitable: '不宜' },
  { id: 'f61', name: '果汁', category: '饮料', kcalPer100g: 46, suitable: '不宜' },
  { id: 'f62', name: '啤酒', category: '饮料', kcalPer100g: 43, suitable: '不宜' },

  // ===== 其他 =====
  { id: 'f63', name: '花生酱', category: '其他', kcalPer100g: 588, suitable: '中性' },
  { id: 'f64', name: '蜂蜜', category: '其他', kcalPer100g: 321, suitable: '中性' },
  { id: 'f65', name: '食用油', category: '其他', kcalPer100g: 899, suitable: '不宜' },
  { id: 'f66', name: '白糖', category: '其他', kcalPer100g: 400, suitable: '不宜' },
  { id: 'f67', name: '沙拉酱', category: '其他', kcalPer100g: 680, suitable: '不宜' }
]

// 默认减脂套餐(首次使用时注入)
// 结构:{ id, name, mealType, items:[{ foodId, grams }] }
//   mealType: MEAL_TYPES 之一;items 引用食物库 foodId,克重可改
export const DEFAULT_MEAL_SETS = [
  {
    id: 'ms1',
    name: '全麦蛋奶早餐',
    mealType: '早餐',
    items: [
      { foodId: 'f4', grams: 50 },
      { foodId: 'f12', grams: 50 },
      { foodId: 'f40', grams: 250 },
      { foodId: 'f22', grams: 100 }
    ]
  },
  {
    id: 'ms2',
    name: '燕麦牛奶早餐',
    mealType: '早餐',
    items: [
      { foodId: 'f3', grams: 40 },
      { foodId: 'f40', grams: 250 },
      { foodId: 'f12', grams: 50 },
      { foodId: 'f29', grams: 100 }
    ]
  },
  {
    id: 'ms3',
    name: '鸡胸西兰花午餐',
    mealType: '午餐',
    items: [
      { foodId: 'f1', grams: 150 },
      { foodId: 'f11', grams: 100 },
      { foodId: 'f21', grams: 150 }
    ]
  },
  {
    id: 'ms4',
    name: '虾仁土豆午餐',
    mealType: '午餐',
    items: [
      { foodId: 'f1', grams: 150 },
      { foodId: 'f18', grams: 100 },
      { foodId: 'f7', grams: 100 },
      { foodId: 'f21', grams: 100 }
    ]
  },
  {
    id: 'ms5',
    name: '高蛋白晚餐',
    mealType: '晚餐',
    items: [
      { foodId: 'f6', grams: 100 },
      { foodId: 'f18', grams: 100 },
      { foodId: 'f11', grams: 80 },
      { foodId: 'f22', grams: 100 }
    ]
  },
  {
    id: 'ms6',
    name: '蛋白加餐',
    mealType: '加餐',
    items: [
      { foodId: 'f38', grams: 100 },
      { foodId: 'f29', grams: 100 },
      { foodId: 'f12', grams: 50 }
    ]
  }
]
