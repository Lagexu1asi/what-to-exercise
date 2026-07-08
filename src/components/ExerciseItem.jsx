import { useState } from 'react'
import { CATEGORY_COLORS } from '../data/defaults'
import './ExerciseItem.css'

/**
 * ExerciseItem —— 单条今日锻炼项,展示训练名称、组数、数量,支持勾选完成
 * @param {Object} props
 * @param {Object} props.item - 计划项(含关联的 type 训练类型信息)
 * @param {boolean} props.done - 是否已完成
 * @param {Function} props.onToggle - 切换完成状态 (id) => void
 */
export default function ExerciseItem({ item, done, onToggle }) {
  const { type, amount, sets } = item
  const [animating, setAnimating] = useState(false)

  /** 点击勾选:触发动画后切换状态 */
  const handleToggle = () => {
    setAnimating(true)
    onToggle(item.id)
    setTimeout(() => setAnimating(false), 300)
  }

  const catColor = CATEGORY_COLORS[type.category] || '#9A9388'

  return (
    <li className={`ex-item ${done ? 'ex-item--done' : ''} ${animating ? 'ex-item--pop' : ''}`}>
      <button
        className="ex-check"
        onClick={handleToggle}
        aria-label={done ? '标记为未完成' : '标记为已完成'}
      >
        <svg viewBox="0 0 24 24" className="check-icon">
          <path
            className="check-path"
            d="M5 13l4 4L19 7"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <div className="ex-body">
        <div className="ex-title-row">
          <span className="ex-title">{type.name}</span>
          <span className="ex-cat" style={{ color: catColor, background: `${catColor}1a` }}>
            {type.category}
          </span>
        </div>
        <div className="ex-detail">
          <span className="ex-sets">{sets} 组</span>
          <span className="ex-sep">×</span>
          <span className="ex-amount">{amount} {type.unit}</span>
        </div>
      </div>
    </li>
  )
}
