import { useState } from 'react'
import { CATEGORY_COLORS, EXERCISE_CATEGORIES, EXERCISE_UNITS } from '../data/defaults'
import './ExerciseTypeItem.css'

/**
 * ExerciseTypeItem —— 单条训练类型项,展示动作名称/默认量/单位/分类,可展开编辑与删除
 * @param {Object} props
 * @param {Object} props.type - 训练类型 { id, name, unit, category, defaultAmount }
 * @param {Function} props.onUpdate - 更新 (id, patch) => void
 * @param {Function} props.onDelete - 删除 (id) => void
 */
export default function ExerciseTypeItem({ type, onUpdate, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const [draft, setDraft] = useState({
    name: type.name,
    unit: type.unit,
    category: type.category,
    defaultAmount: type.defaultAmount,
    caloriePerUnit: type.caloriePerUnit,
    url: type.url || ''
  })
  const catColor = CATEGORY_COLORS[type.category] || '#9A9388'

  /** 应用编辑并收起 */
  const save = () => {
    const name = draft.name.trim()
    if (!name) return
    onUpdate(type.id, {
      name,
      unit: draft.unit,
      category: draft.category,
      defaultAmount: Math.max(0, Number(draft.defaultAmount) || 0),
      caloriePerUnit: Math.max(0, Number(draft.caloriePerUnit) || 0),
      url: (draft.url || '').trim()
    })
    setExpanded(false)
  }

  /** 进入编辑态时同步草稿 */
  const openEdit = () => {
    setDraft({
      name: type.name,
      unit: type.unit,
      category: type.category,
      defaultAmount: type.defaultAmount,
      caloriePerUnit: type.caloriePerUnit,
      url: type.url || ''
    })
    setExpanded(true)
  }

  return (
    <li className="etype-item" style={{ '--cat-color': catColor }}>
      <div className="etype-head" onClick={() => setExpanded((e) => !e)}>
        <div className="etype-head-info">
          <span className="etype-name">{type.name}</span>
          <span className="etype-cat" style={{ color: catColor, background: `${catColor}1a` }}>
            {type.category}
          </span>
        </div>
        <div className="etype-head-right">
          <span className="etype-default">
            默认 {type.defaultAmount} {type.unit}
            {type.caloriePerUnit > 0 && (
              <span className="etype-cal"> · {type.caloriePerUnit} kcal/{type.unit}</span>
            )}
          </span>
          <svg className={`etype-chevron ${expanded ? 'etype-chevron--open' : ''}`} viewBox="0 0 24 24" width="18" height="18">
            <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {expanded && (
        <div className="etype-edit">
          <label className="etype-field">
            <span className="etype-field-label">动作名称</span>
            <input
              className="etype-input"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="如:俯卧撑"
              autoFocus
            />
          </label>

          <div className="etype-field-row">
            <label className="etype-field etype-field--half">
              <span className="etype-field-label">分类</span>
              <div className="etype-tags">
                {EXERCISE_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    className={`etype-tag ${draft.category === c ? 'etype-tag--active' : ''}`}
                    style={draft.category === c ? { color: catColor, borderColor: catColor } : {}}
                    onClick={() => setDraft({ ...draft, category: c })}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </label>
          </div>

          <div className="etype-field-row">
            <label className="etype-field etype-field--half">
              <span className="etype-field-label">单位</span>
              <div className="etype-tags">
                {EXERCISE_UNITS.map((u) => (
                  <button
                    key={u}
                    className={`etype-tag ${draft.unit === u ? 'etype-tag--active' : ''}`}
                    style={draft.unit === u ? { color: catColor, borderColor: catColor } : {}}
                    onClick={() => setDraft({ ...draft, unit: u })}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </label>
          </div>

          <label className="etype-field">
            <span className="etype-field-label">默认训练量</span>
            <input
              type="number"
              min="0"
              step="0.5"
              className="etype-input"
              value={draft.defaultAmount}
              onChange={(e) => setDraft({ ...draft, defaultAmount: e.target.value })}
            />
          </label>

          <label className="etype-field">
            <span className="etype-field-label">每单位消耗卡路里(kcal/{draft.unit})</span>
            <input
              type="number"
              min="0"
              step="0.01"
              className="etype-input"
              value={draft.caloriePerUnit}
              onChange={(e) => setDraft({ ...draft, caloriePerUnit: e.target.value })}
              placeholder="以 60kg 体重参考,如跑步约 60"
            />
          </label>

          <label className="etype-field">
            <span className="etype-field-label">演示视频 URL(可选)</span>
            <input
              type="url"
              className="etype-input"
              value={draft.url}
              onChange={(e) => setDraft({ ...draft, url: e.target.value })}
              placeholder="如 https://www.bilibili.com/video/..."
              inputMode="url"
            />
          </label>

          <div className="etype-actions">
            <button className="etype-act etype-act--save" onClick={save}>
              保存
            </button>
            <button className="etype-act etype-act--del" onClick={() => onDelete(type.id)}>
              删除
            </button>
          </div>
        </div>
      )}
    </li>
  )
}
