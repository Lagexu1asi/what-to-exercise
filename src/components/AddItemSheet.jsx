import { useState, useEffect } from 'react'
import {
  EXERCISE_CATEGORIES,
  EXERCISE_UNITS,
  WEEKDAYS,
} from '../data/defaults'
import { getTodayKey } from '../hooks/useLocalStorage'
import './AddItemSheet.css'

/**
 * AddItemSheet —— 底部滑出的添加面板,支持三种类型:训练计划 / 训练类型
 * @param {Object} props
 * @param {string} props.type - 'plan' | 'exercise' 添加类型
 * @param {Array} props.exerciseTypes - 训练类型库(plan 类型时选择关联)
 * @param {number} props.defaultWeekday - plan 类型时默认星期(0-6)
 * @param {Function} props.onAdd - 提交回调,参数随类型变化:
 *   - plan: (weekday, exerciseTypeId, amount, sets) => void
 *   - exercise: (name, category, unit, defaultAmount, caloriePerUnit, url) => void
 * @param {Function} props.onClose - 关闭回调
 */
export default function AddItemSheet({ type, exerciseTypes, defaultWeekday, onAdd, onClose }) {
  // plan 表单状态
  const [weekday, setWeekday] = useState(defaultWeekday ?? 0)
  const [selectedTypeId, setSelectedTypeId] = useState(exerciseTypes[0]?.id || '')
  const [amount, setAmount] = useState(exerciseTypes[0]?.defaultAmount || 10)
  const [sets, setSets] = useState(3)

  // exercise 表单状态
  const [name, setName] = useState('')
  const [category, setCategory] = useState(EXERCISE_CATEGORIES[0])
  const [unit, setUnit] = useState(EXERCISE_UNITS[0])
  const [defaultAmount, setDefaultAmount] = useState(10)
  const [caloriePerUnit, setCaloriePerUnit] = useState(0)
  const [url, setUrl] = useState('')

  /** 选中训练类型变化时,同步默认训练量 */
  useEffect(() => {
    const t = exerciseTypes.find((et) => et.id === selectedTypeId)
    if (t) setAmount(t.defaultAmount)
  }, [selectedTypeId, exerciseTypes])

  /** 提交训练计划 */
  const handleAddPlan = () => {
    if (!selectedTypeId) return
    onAdd(weekday, selectedTypeId, Number(amount) || 0, Math.max(1, Number(sets) || 1))
  }

  /** 提交训练类型 */
  const handleAddExercise = () => {
    const n = name.trim()
    if (!n) return
    onAdd(
      n,
      category,
      unit,
      Math.max(0, Number(defaultAmount) || 0),
      Math.max(0, Number(caloriePerUnit) || 0),
      (url || '').trim()
    )
  }

  const sheetTitle = type === 'plan' ? '添加训练到计划' : '添加训练类型'
  const canSubmit =
    type === 'plan'
      ? !!selectedTypeId && amount > 0 && sets > 0
      : name.trim().length > 0

  return (
    <>
      <div className="sheet-overlay" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-handle" />
        <h3 className="sheet-title">{sheetTitle}</h3>

        {type === 'plan' ? (
          <>
            {/* 选择星期 */}
            <div className="sheet-field">
              <span className="sheet-label">训练日</span>
              <div className="sheet-tags">
                {WEEKDAYS.map((d) => (
                  <button
                    key={d.key}
                    className={`sheet-tag ${weekday === d.key ? 'sheet-tag--active' : ''}`}
                    onClick={() => setWeekday(d.key)}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 选择训练类型 */}
            <label className="sheet-field">
              <span className="sheet-label">训练动作</span>
              <select
                className="sheet-select"
                value={selectedTypeId}
                onChange={(e) => setSelectedTypeId(e.target.value)}
              >
                {exerciseTypes.length === 0 && <option value="">请先在「类型」页签添加动作</option>}
                {exerciseTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}（{t.category} · 默认 {t.defaultAmount}{t.unit}）
                  </option>
                ))}
              </select>
            </label>

            {/* 训练量与组数 */}
            <div className="sheet-field-row">
              <label className="sheet-field sheet-field--half">
                <span className="sheet-label">训练量</span>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className="sheet-input"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </label>
              <label className="sheet-field sheet-field--half">
                <span className="sheet-label">组数</span>
                <input
                  type="number"
                  min="1"
                  max="20"
                  className="sheet-input"
                  value={sets}
                  onChange={(e) => setSets(e.target.value)}
                />
              </label>
            </div>
          </>
        ) : (
          <>
            {/* 动作名称 */}
            <label className="sheet-field">
              <span className="sheet-label">动作名称</span>
              <input
                className="sheet-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddExercise()}
                placeholder="如:俯卧撑、跑步"
                autoFocus
              />
            </label>

            {/* 分类 */}
            <div className="sheet-field">
              <span className="sheet-label">分类</span>
              <div className="sheet-tags">
                {EXERCISE_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    className={`sheet-tag ${category === c ? 'sheet-tag--active' : ''}`}
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* 单位 */}
            <div className="sheet-field">
              <span className="sheet-label">单位</span>
              <div className="sheet-tags">
                {EXERCISE_UNITS.map((u) => (
                  <button
                    key={u}
                    className={`sheet-tag ${unit === u ? 'sheet-tag--active' : ''}`}
                    onClick={() => setUnit(u)}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            {/* 默认训练量 */}
            <label className="sheet-field">
              <span className="sheet-label">默认训练量</span>
              <input
                type="number"
                min="0"
                step="0.5"
                className="sheet-input"
                value={defaultAmount}
                onChange={(e) => setDefaultAmount(e.target.value)}
                placeholder="如:20"
              />
            </label>

            {/* 每单位消耗卡路里 */}
            <label className="sheet-field">
              <span className="sheet-label">每单位消耗卡路里(kcal/{unit})</span>
              <input
                type="number"
                min="0"
                step="0.01"
                className="sheet-input"
                value={caloriePerUnit}
                onChange={(e) => setCaloriePerUnit(e.target.value)}
                placeholder="以 60kg 体重参考,如跑步约 60"
              />
            </label>

            {/* 演示视频 URL(可选) */}
            <label className="sheet-field">
              <span className="sheet-label">演示视频 URL(可选)</span>
              <input
                type="url"
                className="sheet-input"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="如 https://www.bilibili.com/video/..."
                inputMode="url"
              />
            </label>
          </>
        )}

        <div className="sheet-btns">
          <button className="sheet-btn sheet-btn--cancel" onClick={onClose}>取消</button>
          <button
            className="sheet-btn sheet-btn--ok"
            onClick={type === 'plan' ? handleAddPlan : handleAddExercise}
            disabled={!canSubmit}
          >
            确认添加
          </button>
        </div>
      </div>
    </>
  )
}
