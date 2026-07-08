import { useState } from 'react'
import { CATEGORY_COLORS } from '../data/defaults'
import './PlanItem.css'

/**
 * PlanItem —— 单条计划项,可展开编辑训练量(amount)与组数(sets)
 * @param {Object} props
 * @param {Object} props.item - 计划项(含关联 type 训练类型)
 * @param {Function} props.onAmountChange - 修改训练量 (id, amount) => void
 * @param {Function} props.onSetsChange - 修改组数 (id, sets) => void
 * @param {Function} props.onDelete - 删除 (id) => void
 */
export default function PlanItem({ item, onAmountChange, onSetsChange, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const { type, amount, sets } = item
  const catColor = CATEGORY_COLORS[type.category] || '#9A9388'

  /** 增减训练量,步长根据单位智能调整 */
  const adjustAmount = (delta) => {
    const step = type.unit === 'km' ? 0.5 : type.unit === '分钟' || type.unit === '秒' ? 5 : 1
    const next = Math.max(0, Number((amount + delta * step).toFixed(1)))
    onAmountChange(item.id, next)
  }

  /** 增减组数 */
  const adjustSets = (delta) => {
    const next = Math.max(1, sets + delta)
    onSetsChange(item.id, next)
  }

  return (
    <li className="plan-item" style={{ '--cat-color': catColor }}>
      <div className="plan-head" onClick={() => setExpanded((e) => !e)}>
        <div className="plan-head-info">
          <span className="plan-title">{type.name}</span>
          <span className="plan-cat">{type.category}</span>
        </div>
        <div className="plan-head-right">
          <span className="plan-summary-text">
            {sets}组 × {amount}{type.unit}
          </span>
          <svg className={`plan-chevron ${expanded ? 'plan-chevron--open' : ''}`} viewBox="0 0 24 24" width="18" height="18">
            <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {expanded && (
        <div className="plan-edit">
          {/* 组数调整 */}
          <div className="plan-edit-row">
            <span className="plan-edit-label">组数</span>
            <div className="plan-stepper">
              <button className="plan-step-btn" onClick={() => adjustSets(-1)} disabled={sets <= 1}>−</button>
              <span className="plan-step-val">{sets}</span>
              <button className="plan-step-btn" onClick={() => adjustSets(1)}>+</button>
            </div>
          </div>

          {/* 训练量调整 */}
          <div className="plan-edit-row">
            <span className="plan-edit-label">训练量({type.unit})</span>
            <div className="plan-stepper">
              <button className="plan-step-btn" onClick={() => adjustAmount(-1)} disabled={amount <= 0}>−</button>
              <span className="plan-step-val">{amount}</span>
              <button className="plan-step-btn" onClick={() => adjustAmount(1)}>+</button>
            </div>
          </div>

          {/* 自定义输入 */}
          <div className="plan-custom">
            <input
              type="number"
              min="0"
              step="0.5"
              value={amount}
              onChange={(e) => {
                const v = parseFloat(e.target.value)
                if (!isNaN(v) && v >= 0) onAmountChange(item.id, v)
              }}
              className="plan-custom-input"
              placeholder="训练量"
            />
            <span className="plan-custom-unit">{type.unit}</span>
          </div>

          <div className="plan-actions">
            <button className="plan-act plan-act--del" onClick={() => onDelete(item.id)}>
              从本日移除
            </button>
          </div>
        </div>
      )}
    </li>
  )
}
