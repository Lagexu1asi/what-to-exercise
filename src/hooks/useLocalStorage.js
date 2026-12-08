import { useState, useEffect } from 'react'

/**
 * useLocalStorage —— 将状态同步持久化到 localStorage 的自定义 Hook
 * @param {string} key - 存储键名
 * @param {*} initialValue - 初始值(无缓存数据时使用)
 * @returns {[any, Function]} [当前值, 设置函数]
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored ? JSON.parse(stored) : initialValue
    } catch {
      return initialValue
    }
  })

  // 值变化时写回 localStorage
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* 存储满或隐私模式下静默忽略 */
    }
  }, [key, value])

  return [value, setValue]
}

/**
 * getTodayKey —— 返回当天日期字符串(YYYY-MM-DD),用于每日重置判断与记录关联
 * @returns {string}
 */
export function getTodayKey() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

/**
 * formatDateZh —— 将日期格式化为中文显示(7月6日 周一)
 * @returns {string}
 */
export function formatDateZh() {
  const d = new Date()
  const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${d.getMonth() + 1}月${d.getDate()}日 ${week[d.getDay()]}`
}

/**
 * getWeekdayToday —— 获取今日对应的星期索引(0=周一 ... 6=周日)
 * 内部统一使用此映射,与 JS Date.getDay()(0=周日)进行转换
 * @returns {number} 0-6
 */
export function getWeekdayToday() {
  const jsDay = new Date().getDay()
  return (jsDay + 6) % 7
}

/**
 * formatDateShort —— 将 'YYYY-MM-DD' 格式为 'M月D日' 中文显示
 * @param {string|null} dateStr
 * @returns {string}
 */
export function formatDateShort(dateStr) {
  if (!dateStr) return '未记录'
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

/**
 * daysBetween —— 计算两个日期字符串(YYYY-MM-DD)之间的整天天数差
 * @param {string} dateStr - 起始日期
 * @returns {number} 距今天数(今天减去该日期)
 */
function daysBetween(dateStr) {
  if (!dateStr) return Infinity
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const past = new Date(dateStr)
  past.setHours(0, 0, 0, 0)
  return Math.round((today - past) / (1000 * 60 * 60 * 24))
}

/**
 * getWeightStats —— 计算体重统计指标(当前/上次/一周变化/最高/最低)
 * @param {Array} records - 体重记录数组 [{ id, date, weight }]
 * @returns {Object} { current, lastTime, weekAgo, weekChange, highest, lowest, count }
 *   - current: 当前体重(最新一条)
 *   - lastTime: 上次称重(倒数第二条)
 *   - weekAgo: 一周前(7天内最接近7天前的那条)
 *   - weekChange: 一周变化(current - weekAgo)
 *   - highest/lowest: 历史最高/最低
 *   - count: 记录总数
 */
export function getWeightStats(records) {
  if (!records || records.length === 0) {
    return {
      current: null,
      lastTime: null,
      weekAgo: null,
      weekChange: null,
      highest: null,
      lowest: null,
      count: 0
    }
  }
  // 按日期升序排序
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))
  const current = sorted[sorted.length - 1]
  const lastTime = sorted.length >= 2 ? sorted[sorted.length - 2] : null

  // 查找一周前的记录:7天前(含)之前最近的一条
  const todayKey = getTodayKey()
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const sevenDaysAgoKey = `${sevenDaysAgo.getFullYear()}-${String(sevenDaysAgo.getMonth() + 1).padStart(2, '0')}-${String(sevenDaysAgo.getDate()).padStart(2, '0')}`

  // 在 7天前及更早的记录中找最近的一条
  const weekAgoCandidates = sorted.filter((r) => r.date <= sevenDaysAgoKey)
  const weekAgo = weekAgoCandidates.length > 0 ? weekAgoCandidates[weekAgoCandidates.length - 1] : null

  const weights = sorted.map((r) => r.weight)
  return {
    current: current.weight,
    currentDate: current.date,
    lastTime: lastTime ? lastTime.weight : null,
    lastTimeDate: lastTime ? lastTime.date : null,
    weekAgo: weekAgo ? weekAgo.weight : null,
    weekAgoDate: weekAgo ? weekAgo.date : null,
    weekChange: weekAgo ? Number((current.weight - weekAgo.weight).toFixed(1)) : null,
    highest: Math.max(...weights),
    lowest: Math.min(...weights),
    count: sorted.length
  }
}

/**
 * getRecentWeightRecords —— 获取最近 N 天内的体重记录(按日期升序),用于趋势图
 * @param {Array} records - 全部体重记录
 * @param {number} days - 最近天数(默认7)
 * @returns {Array} 过滤后的记录数组
 */
export function getRecentWeightRecords(records, days = 7) {
  if (!records || records.length === 0) return []
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - (days - 1))
  const cutoffKey = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`
  return records
    .filter((r) => r.date >= cutoffKey)
    .sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * getTodayLogKey —— 生成今日完成记录的 localStorage 键名
 * 格式:we_log_YYYY-MM-DD,每日独立记录完成情况
 * @returns {string}
 */
export function getTodayLogKey() {
  return `we_log_${getTodayKey()}`
}

/**
 * foodKcal —— 计算某食物的摄入热量
 * 按每 100g 热量折算:kcal = kcalPer100g × 克数 / 100
 * @param {Object} food - 食物 { kcalPer100g }
 * @param {number} grams - 摄入克数
 * @returns {number} 热量(kcal),四舍五入取整
 */
export function foodKcal(food, grams) {
  if (!food) return 0
  const g = Number(grams)
  if (!isFinite(g) || g <= 0) return 0
  return Math.round((Number(food.kcalPer100g) || 0) * g / 100)
}

/**
 * sumFoodLogKcal —— 计算某日摄入记录的总热量
 * @param {Array} dayItems - 当日摄入记录 [{ foodId, grams }]
 * @param {Array} foods - 食物库
 * @returns {number} 总热量(kcal)
 */
export function sumFoodLogKcal(dayItems, foods) {
  if (!Array.isArray(dayItems)) return 0
  return dayItems.reduce((sum, item) => {
    const food = foods.find((f) => f.id === item.foodId)
    return sum + foodKcal(food, item.grams)
  }, 0)
}

/**
 * emptyDayMeals —— 生成空白的按餐次分组的当日摄入结构
 * @returns {Object} { 早餐:[], 午餐:[], 晚餐:[], 加餐:[] }
 */
export function emptyDayMeals() {
  return { 早餐: [], 午餐: [], 晚餐: [], 加餐: [] }
}

/**
 * normalizeDayMeals —— 将某日摄入数据规范化为按餐次分组结构
 * 兼容旧版数组结构:旧 [{ id, foodId, grams }] 全部归入「加餐」
 * @param {*} dayValue - 某日原始数据(数组/对象/undefined)
 * @returns {Object} { 早餐:[], 午餐:[], 晚餐:[], 加餐:[] }
 */
export function normalizeDayMeals(dayValue) {
  const base = emptyDayMeals()
  if (Array.isArray(dayValue)) {
    base['加餐'] = dayValue
    return base
  }
  if (dayValue && typeof dayValue === 'object') {
    base['早餐'] = Array.isArray(dayValue['早餐']) ? dayValue['早餐'] : []
    base['午餐'] = Array.isArray(dayValue['午餐']) ? dayValue['午餐'] : []
    base['晚餐'] = Array.isArray(dayValue['晚餐']) ? dayValue['晚餐'] : []
    base['加餐'] = Array.isArray(dayValue['加餐']) ? dayValue['加餐'] : []
  }
  return base
}

/**
 * sumDayMealsKcal —— 计算按餐次分组的某日摄入总热量
 * @param {Object} dayMeals - 当日摄入 { 早餐:[], 午餐:[], 晚餐:[], 加餐:[] }
 * @param {Array} foods - 食物库
 * @returns {number} 总热量(kcal)
 */
export function sumDayMealsKcal(dayMeals, foods) {
  if (!dayMeals || typeof dayMeals !== 'object' || Array.isArray(dayMeals)) return 0
  let total = 0
  Object.keys(dayMeals).forEach((meal) => {
    const items = dayMeals[meal]
    if (!Array.isArray(items)) return
    items.forEach((item) => {
      const food = foods.find((f) => f.id === item.foodId)
      total += foodKcal(food, item.grams)
    })
  })
  return total
}

/**
 * computeExerciseBurn —— 计算某日运动消耗的总热量
 * 运动消耗 = Σ(计划项训练量 × 已完成组数 × 每单位卡路里) × 强度因子
 * @param {Array} plan - 一周计划 [{ id, weekday, exerciseTypeId, amount, sets }]
 * @param {Array} exerciseTypes - 训练类型库(含 caloriePerUnit)
 * @param {Object} todayProgress - 某日完成进度 { planItemId: setsDone }
 * @param {number} weekday - 星期索引(0=周一)
 * @param {number} factor - 训练强度因子(低0.5/中1/高1.5),默认1
 * @returns {number} 当日运动消耗(kcal),四舍五入取整
 */
export function computeExerciseBurn(plan, exerciseTypes, todayProgress, weekday, factor = 1) {
  const dayPlan = plan.filter((p) => p.weekday === weekday)
  let total = 0
  dayPlan.forEach((p) => {
    const type = exerciseTypes.find((t) => t.id === p.exerciseTypeId)
    if (!type) return
    const setsDone = Math.min(Number(todayProgress[p.id]) || 0, Number(p.sets) || 0)
    const calPerUnit = Number(type.caloriePerUnit) || 0
    total += (Number(p.amount) || 0) * setsDone * calPerUnit
  })
  return Math.round(total * factor)
}

/**
 * computeBmr —— 计算基础代谢率(BMR,Mifflin-St Jeor 公式)
 * 男:10×体重kg + 6.25×身高cm − 5×年龄 + 5
 * 女:10×体重kg + 6.25×身高cm − 5×年龄 − 161
 * @param {number} weightKg - 体重(kg)
 * @param {number} heightCm - 身高(cm)
 * @param {number} age - 年龄(岁)
 * @param {string} sex - 性别 'male'|'female'
 * @returns {number} 基础代谢(kcal),四舍五入取整
 */
export function computeBmr(weightKg, heightCm, age, sex) {
  const w = Number(weightKg)
  const h = Number(heightCm)
  const a = Number(age)
  if (!isFinite(w) || !isFinite(h) || !isFinite(a) || w <= 0 || h <= 0 || a <= 0) return 0
  const base = 10 * w + 6.25 * h - 5 * a
  return Math.round(sex === 'female' ? base - 161 : base + 5)
}

/**
 * computeActivityFactor —— 计算活动系数(基于日均步数与久坐时长)
 * 步数:<4000→1.20;4000–7000→1.375;7000–10000→1.55;10000–13000→1.725;≥13000→1.90
 * 久坐:≥8h→−0.05;<4h→+0.05;其余不变
 * @param {number} steps - 日均步数
 * @param {number} sedentaryHours - 每日常坐时间(小时)
 * @returns {number} 活动系数
 */
export function computeActivityFactor(steps, sedentaryHours) {
  const s = Number(steps) || 0
  const h = Number(sedentaryHours) || 0
  let factor
  if (s < 4000) factor = 1.20
  else if (s < 7000) factor = 1.375
  else if (s < 10000) factor = 1.55
  else if (s < 13000) factor = 1.725
  else factor = 1.90
  if (h >= 8) factor -= 0.05
  else if (h < 4) factor += 0.05
  return factor
}

/**
 * computeTdee —— 计算每日代谢消耗(TDEE = BMR × 活动系数)
 * @param {number} bmr - 基础代谢(kcal)
 * @param {number} factor - 活动系数
 * @returns {number} 代谢消耗(kcal),四舍五入取整
 */
export function computeTdee(bmr, factor) {
  return Math.round((Number(bmr) || 0) * (Number(factor) || 0))
}
