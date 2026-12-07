/**
 * io.js —— 训练类型库与计划的导入导出工具(纯字符串方式,不涉及文件)
 * 导出:将数据序列化为 JSON 字符串(供弹窗展示与复制)
 * 导入:将用户粘贴的 JSON 字符串解析并校验规范化
 */

/**
 * serializeExerciseTypes —— 将训练类型库序列化为 JSON 字符串
 * @param {Array} exerciseTypes
 * @returns {string} 格式化的 JSON 字符串
 */
export function serializeExerciseTypes(exerciseTypes) {
  const payload = {
    type: 'what-to-exercise-types',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: exerciseTypes
  }
  return JSON.stringify(payload, null, 2)
}

/**
 * serializePlan —— 将一周计划序列化为 JSON 字符串
 * @param {Array} plan
 * @returns {string} 格式化的 JSON 字符串
 */
export function serializePlan(plan) {
  const payload = {
    type: 'what-to-exercise-plan',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: plan
  }
  return JSON.stringify(payload, null, 2)
}

/**
 * normalizeExerciseTypes —— 规范化导入的训练类型数组,补全缺失字段并去重
 * @param {*} raw - 原始数据
 * @returns {Array} 规范化后的训练类型数组
 */
export function normalizeExerciseTypes(raw) {
  if (!Array.isArray(raw)) return []
  const validCats = ['力量', '有氧', '核心', '柔韧', '爆发', '其他']
  const seenIds = new Set()
  return raw
    .filter((t) => t && typeof t === 'object' && typeof t.name === 'string' && t.name.trim())
    .map((t, idx) => {
      // 去重:已存在的 id 重新生成
      let id = typeof t.id === 'string' && t.id ? t.id : `imp_e${Date.now()}_${idx}`
      while (seenIds.has(id)) id = `${id}_${idx}`
      seenIds.add(id)
      return {
        id,
        name: String(t.name).trim(),
        unit: typeof t.unit === 'string' && t.unit ? t.unit : '个',
        category: validCats.includes(t.category) ? t.category : '其他',
        defaultAmount: Number(t.defaultAmount) >= 0 ? Number(t.defaultAmount) : 10,
        caloriePerUnit: Number(t.caloriePerUnit) >= 0 ? Number(t.caloriePerUnit) : 0,
        url: typeof t.url === 'string' ? t.url.trim() : ''
      }
    })
}

/**
 * normalizePlan —— 规范化导入的计划数组,补全缺失字段并去重
 * @param {*} raw - 原始数据
 * @returns {Array} 规范化后的计划数组
 */
export function normalizePlan(raw) {
  if (!Array.isArray(raw)) return []
  const seenIds = new Set()
  return raw
    .filter((p) => p && typeof p === 'object')
    .map((p, idx) => {
      let id = typeof p.id === 'string' && p.id ? p.id : `imp_p${Date.now()}_${idx}`
      while (seenIds.has(id)) id = `${id}_${idx}`
      seenIds.add(id)
      const weekday = Number.isInteger(p.weekday) && p.weekday >= 0 && p.weekday <= 6 ? p.weekday : 0
      return {
        id,
        weekday,
        exerciseTypeId: typeof p.exerciseTypeId === 'string' ? p.exerciseTypeId : '',
        amount: Number(p.amount) >= 0 ? Number(p.amount) : 10,
        sets: Number(p.sets) >= 1 ? Math.floor(Number(p.sets)) : 1
      }
    })
    .filter((p) => p.exerciseTypeId) // 过滤掉无关联类型的项
}

/**
 * parseExerciseTypesText —— 解析用户粘贴的字符串为训练类型数组
 * @param {string} text - 用户粘贴的 JSON 文本
 * @returns {{ok: boolean, data?: Array, error?: string}}
 */
export function parseExerciseTypesText(text) {
  try {
    const parsed = JSON.parse(text)
    const raw = Array.isArray(parsed) ? parsed : parsed.data
    const data = normalizeExerciseTypes(raw)
    if (data.length === 0) return { ok: false, error: '未找到有效的训练类型' }
    return { ok: true, data }
  } catch (e) {
    return { ok: false, error: '解析失败:' + (e.message || '未知错误') }
  }
}

/**
 * parsePlanText —— 解析用户粘贴的字符串为一周计划数组
 * @param {string} text - 用户粘贴的 JSON 文本
 * @returns {{ok: boolean, data?: Array, error?: string}}
 */
export function parsePlanText(text) {
  try {
    const parsed = JSON.parse(text)
    const raw = Array.isArray(parsed) ? parsed : parsed.data
    const data = normalizePlan(raw)
    if (data.length === 0) return { ok: false, error: '未找到有效的计划项' }
    return { ok: true, data }
  } catch (e) {
    return { ok: false, error: '解析失败:' + (e.message || '未知错误') }
  }
}

/**
 * serializeFoods —— 将食物库序列化为 JSON 字符串
 * @param {Array} foods
 * @returns {string} 格式化的 JSON 字符串
 */
export function serializeFoods(foods) {
  const payload = {
    type: 'what-to-exercise-foods',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: foods
  }
  return JSON.stringify(payload, null, 2)
}

/**
 * normalizeFoods —— 规范化导入的食物数组,补全缺失字段并去重
 * @param {*} raw - 原始数据
 * @returns {Array} 规范化后的食物数组
 */
export function normalizeFoods(raw) {
  if (!Array.isArray(raw)) return []
  const validCats = ['主食', '肉蛋', '蔬菜', '水果', '奶豆', '零食', '饮料', '其他']
  const validSuit = ['适合', '中性', '不宜']
  const seenIds = new Set()
  return raw
    .filter((f) => f && typeof f === 'object' && typeof f.name === 'string' && f.name.trim())
    .map((f, idx) => {
      let id = typeof f.id === 'string' && f.id ? f.id : `imp_f${Date.now()}_${idx}`
      while (seenIds.has(id)) id = `${id}_${idx}`
      seenIds.add(id)
      return {
        id,
        name: String(f.name).trim(),
        category: validCats.includes(f.category) ? f.category : '其他',
        kcalPer100g: Number(f.kcalPer100g) >= 0 ? Number(f.kcalPer100g) : 0,
        suitable: validSuit.includes(f.suitable) ? f.suitable : '中性'
      }
    })
}

/**
 * parseFoodsText —— 解析用户粘贴的字符串为食物数组
 * @param {string} text - 用户粘贴的 JSON 文本
 * @returns {{ok: boolean, data?: Array, error?: string}}
 */
export function parseFoodsText(text) {
  try {
    const parsed = JSON.parse(text)
    const raw = Array.isArray(parsed) ? parsed : parsed.data
    const data = normalizeFoods(raw)
    if (data.length === 0) return { ok: false, error: '未找到有效的食物' }
    return { ok: true, data }
  } catch (e) {
    return { ok: false, error: '解析失败:' + (e.message || '未知错误') }
  }
}

/**
 * serializeFoodLog —— 将摄入记录(按日期存储)序列化为 JSON 字符串
 * @param {Object} foodLog - { 'YYYY-MM-DD': { 早餐:[], 午餐:[], 晚餐:[], 加餐:[] } }
 * @returns {string} 格式化的 JSON 字符串
 */
export function serializeFoodLog(foodLog) {
  const payload = {
    type: 'what-to-exercise-foodlog',
    version: 2,
    exportedAt: new Date().toISOString(),
    data: foodLog
  }
  return JSON.stringify(payload, null, 2)
}

/**
 * normalizeFoodLog —— 规范化导入的摄入记录对象,过滤无效项
 * 兼容新版按餐次分组结构,以及旧版 { date: [item] } 数组结构(归入加餐)
 * @param {*} raw - 原始数据
 * @returns {Object} { 'YYYY-MM-DD': { 早餐:[], 午餐:[], 晚餐:[], 加餐:[] } }
 */
export function normalizeFoodLog(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const mealKeys = ['早餐', '午餐', '晚餐', '加餐']

  /** 规范化单条摄入项,保留 id 供后续删除 */
  const normItem = (it, idx) => ({
    id: typeof it.id === 'string' && it.id ? it.id : `imp_fl${Date.now()}_${idx}`,
    foodId: it.foodId,
    grams: Number(it.grams) >= 0 ? Number(it.grams) : 0
  })

  const out = {}
  Object.keys(raw).forEach((date) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return
    const day = raw[date]
    let meals
    if (Array.isArray(day)) {
      // 旧版数组结构:全部归入「加餐」
      const items = day
        .filter((it) => it && typeof it === 'object' && typeof it.foodId === 'string')
        .map(normItem)
      meals = { 早餐: [], 午餐: [], 晚餐: [], 加餐: items }
    } else if (day && typeof day === 'object') {
      meals = { 早餐: [], 午餐: [], 晚餐: [], 加餐: [] }
      mealKeys.forEach((m) => {
        if (Array.isArray(day[m])) {
          meals[m] = day[m]
            .filter((it) => it && typeof it === 'object' && typeof it.foodId === 'string')
            .map(normItem)
        }
      })
    } else {
      return
    }
    // 仅当任一餐次有内容时保留该日
    if (mealKeys.some((m) => meals[m].length > 0)) {
      out[date] = meals
    }
  })
  return out
}

/**
 * parseFoodLogText —— 解析用户粘贴的字符串为摄入记录对象
 * @param {string} text - 用户粘贴的 JSON 文本
 * @returns {{ok: boolean, data?: Object, error?: string}}
 */
export function parseFoodLogText(text) {
  try {
    const parsed = JSON.parse(text)
    const raw = parsed && typeof parsed === 'object' ? (parsed.data || parsed) : {}
    const data = normalizeFoodLog(raw)
    if (Object.keys(data).length === 0) return { ok: false, error: '未找到有效的摄入记录' }
    return { ok: true, data }
  } catch (e) {
    return { ok: false, error: '解析失败:' + (e.message || '未知错误') }
  }
}

/**
 * serializeWeights —— 将体重记录序列化为 JSON 字符串(备份用)
 * @param {Array} weightRecords - [{ id, date, weight }]
 * @returns {string} 格式化的 JSON 字符串
 */
export function serializeWeights(weightRecords) {
  const payload = {
    type: 'what-to-exercise-weights',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: weightRecords
  }
  return JSON.stringify(payload, null, 2)
}

/**
 * normalizeWeights —— 规范化导入的体重记录数组
 * @param {*} raw - 原始数据
 * @returns {Array} 规范化后的体重记录数组
 */
export function normalizeWeights(raw) {
  if (!Array.isArray(raw)) return []
  const seenIds = new Set()
  return raw
    .filter((r) => r && typeof r === 'object')
    .map((r, idx) => {
      let id = typeof r.id === 'string' && r.id ? r.id : `imp_w${Date.now()}_${idx}`
      while (seenIds.has(id)) id = `${id}_${idx}`
      seenIds.add(id)
      return {
        id,
        date: /^\d{4}-\d{2}-\d{2}$/.test(r.date) ? r.date : '',
        weight: Number(r.weight) > 0 ? Number(r.weight) : 0
      }
    })
    .filter((r) => r.date && r.weight > 0)
}

/**
 * parseWeightsText —— 解析用户粘贴的字符串为体重记录数组
 * @param {string} text - 用户粘贴的 JSON 文本
 * @returns {{ok: boolean, data?: Array, error?: string}}
 */
export function parseWeightsText(text) {
  try {
    const parsed = JSON.parse(text)
    const raw = Array.isArray(parsed) ? parsed : parsed.data
    const data = normalizeWeights(raw)
    if (data.length === 0) return { ok: false, error: '未找到有效的体重记录' }
    return { ok: true, data }
  } catch (e) {
    return { ok: false, error: '解析失败:' + (e.message || '未知错误') }
  }
}
