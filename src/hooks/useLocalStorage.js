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
