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
