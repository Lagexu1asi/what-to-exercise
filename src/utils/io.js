/**
 * io.js —— 训练类型库与计划的导入导出工具
 * 导出:将数据序列化为 JSON 文件下载
 * 导入:读取用户上传的 JSON 文件并校验解析
 */

/**
 * downloadJson —— 将数据对象序列化为 JSON 并触发浏览器下载
 * @param {*} data - 任意可序列化数据
 * @param {string} filename - 下载文件名
 */
export function downloadJson(data, filename) {
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  // 释放对象 URL,避免内存泄漏
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * pickFile —— 触发文件选择器,返回用户选择的 File 对象(仅接受 .json)
 * @returns {Promise<File|null>} 用户取消时返回 null
 */
export function pickFile() {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,application/json'
    input.onchange = () => {
      resolve(input.files && input.files.length > 0 ? input.files[0] : null)
    }
    // 某些浏览器在取消选择时不触发 change,这里不做处理,保持 Promise pending
    input.click()
  })
}

/**
 * readFileAsText —— 将 File 对象读取为文本字符串
 * @param {File} file
 * @returns {Promise<string>}
 */
export function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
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
 * exportExerciseTypes —— 导出训练类型库为 JSON 文件
 * @param {Array} exerciseTypes
 */
export function exportExerciseTypes(exerciseTypes) {
  const payload = {
    type: 'what-to-exercise-types',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: exerciseTypes
  }
  const date = new Date().toISOString().slice(0, 10)
  downloadJson(payload, `exercise-types-${date}.json`)
}

/**
 * exportPlan —— 导出一周计划为 JSON 文件
 * @param {Array} plan
 */
export function exportPlan(plan) {
  const payload = {
    type: 'what-to-exercise-plan',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: plan
  }
  const date = new Date().toISOString().slice(0, 10)
  downloadJson(payload, `plan-${date}.json`)
}

/**
 * importExerciseTypes —— 从用户选择的文件导入训练类型库
 * @returns {Promise<{ok: boolean, data?: Array, error?: string}>}
 */
export async function importExerciseTypes() {
  try {
    const file = await pickFile()
    if (!file) return { ok: false, error: '未选择文件' }
    const text = await readFileAsText(file)
    const parsed = JSON.parse(text)
    const raw = Array.isArray(parsed) ? parsed : parsed.data
    const data = normalizeExerciseTypes(raw)
    if (data.length === 0) return { ok: false, error: '文件中未找到有效的训练类型' }
    return { ok: true, data }
  } catch (e) {
    return { ok: false, error: '文件解析失败:' + (e.message || '未知错误') }
  }
}

/**
 * importPlan —— 从用户选择的文件导入一周计划
 * @returns {Promise<{ok: boolean, data?: Array, error?: string}>}
 */
export async function importPlan() {
  try {
    const file = await pickFile()
    if (!file) return { ok: false, error: '未选择文件' }
    const text = await readFileAsText(file)
    const parsed = JSON.parse(text)
    const raw = Array.isArray(parsed) ? parsed : parsed.data
    const data = normalizePlan(raw)
    if (data.length === 0) return { ok: false, error: '文件中未找到有效的计划项' }
    return { ok: true, data }
  } catch (e) {
    return { ok: false, error: '文件解析失败:' + (e.message || '未知错误') }
  }
}
