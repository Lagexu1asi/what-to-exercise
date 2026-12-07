import { useState } from 'react'
import { CATEGORY_COLORS } from '../data/defaults'
import './ExerciseItem.css'

/**
 * normalizeUrl —— 规范化用户输入的 URL,确保带协议头
 * 缺少 http:// 或 https:// 时自动补 https://,避免被浏览器当作相对路径
 * @param {string} url
 * @returns {string}
 */
function normalizeUrl(url) {
  const u = (url || '').trim()
  if (!u) return ''
  if (/^https?:\/\//i.test(u)) return u
  return `https://${u}`
}

/**
 * formatAmount —— 格式化训练量数字:整数直接显示,小数保留一位
 * @param {number} n
 * @returns {string|number}
 */
function formatAmount(n) {
  if (Number.isInteger(n)) return n
  return Math.round(n * 10) / 10
}

/**
 * ExerciseItem —— 单条今日锻炼项,展示训练名称/组数进度,支持逐组完成与跳转演示视频
 * @param {Object} props
 * @param {Object} props.item - 计划项(含关联的 type 训练类型信息、sets 总组数)
 * @param {number} props.setsDone - 当前已完成组数(0 ~ sets)
 * @param {Function} props.onSetDone - 更新已完成组数 (id, setsDone) => void
 * @param {number} props.factor - 训练强度因子(默认1)
 */
export default function ExerciseItem({ item, setsDone, onSetDone, factor = 1 }) {
  const { type, amount, sets } = item
  const scaledAmount = amount * factor
  const [animating, setAnimating] = useState(false)
  const done = setsDone >= sets
  const catColor = CATEGORY_COLORS[type.category] || '#9A9388'
  const hasVideo = type.url && type.url.trim().length > 0

  /** 点击勾选圆圈:未完成则一次性标记全部完成,已完成则重置为 0 组 */
  const handleToggle = () => {
    setAnimating(true)
    onSetDone(item.id, done ? 0 : sets)
    setTimeout(() => setAnimating(false), 300)
  }

  /** 完成一组:已完成组数 +1,上限为总组数 */
  const handleAddSet = (e) => {
    e.stopPropagation()
    if (setsDone < sets) {
      onSetDone(item.id, setsDone + 1)
    }
  }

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
          {hasVideo ? (
            <a
              className="ex-title ex-title--link"
              href={normalizeUrl(type.url)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              {type.name}
              <svg className="ex-link-icon" viewBox="0 0 24 24" width="13" height="13">
                <path
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          ) : (
            <span className="ex-title">{type.name}</span>
          )}
          <span className="ex-cat" style={{ color: catColor, background: `${catColor}1a` }}>
            {type.category}
          </span>
        </div>
        <div className="ex-detail">
          <span className="ex-amount">{formatAmount(scaledAmount)} {type.unit}</span>
          {type.caloriePerUnit > 0 && (
            <span className="ex-burn">
              约 {Math.round(scaledAmount * setsDone * type.caloriePerUnit)} kcal
            </span>
          )}
          {sets > 1 ? (
            <span className="ex-sets-progress">
              <span className="ex-sets-count">第 {Math.min(setsDone + (done ? 0 : 1), sets)}/{sets} 组</span>
              {/* 多组进度点 */}
              <span className="ex-sets-dots">
                {Array.from({ length: sets }).map((_, i) => (
                  <span
                    key={i}
                    className={`ex-dot ${i < setsDone ? 'ex-dot--done' : ''}`}
                  />
                ))}
              </span>
              {/* 完成一组按钮 */}
              {!done && (
                <button className="ex-add-set" onClick={handleAddSet} aria-label="完成一组">
                  +1
                </button>
              )}
            </span>
          ) : (
            <span className="ex-sets-single">{sets} 组</span>
          )}
        </div>
      </div>
    </li>
  )
}
