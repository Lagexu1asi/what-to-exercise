import { useState } from 'react'
import PlanItem from './PlanItem'
import { WEEKDAYS } from '../data/defaults'
import './Module.css'
import './PlanModule.css'

/**
 * PlanModule —— 一周训练计划模块:按周一到周日分组展示,可编辑训练量与组数
 * @param {Object} props
 * @param {Array} props.plan - 一周计划列表
 * @param {Array} props.exerciseTypes - 训练类型库
 * @param {Function} props.onAmountChange - 修改训练量 (id, amount) => void
 * @param {Function} props.onSetsChange - 修改组数 (id, sets) => void
 * @param {Function} props.onDelete - 删除计划项 (id) => void
 * @param {Function} props.onAdd - 打开添加面板(预设当日 weekday)
 * @param {number} props.defaultWeekday - 添加面板默认选中的星期
 */
export default function PlanModule({
  plan,
  exerciseTypes,
  onAmountChange,
  onSetsChange,
  onDelete,
  onAdd,
  defaultWeekday,
}) {
  const [activeDay, setActiveDay] = useState(defaultWeekday ?? (new Date().getDay() + 6) % 7)

  /** 当天计划项关联训练类型信息 */
  const dayPlan = plan
    .filter((p) => p.weekday === activeDay)
    .map((p) => {
      const type = exerciseTypes.find((t) => t.id === p.exerciseTypeId)
      return { ...p, type }
    })
    .filter((p) => p.type)

  const totalSets = dayPlan.reduce((sum, p) => sum + p.sets, 0)
  const totalItems = dayPlan.length

  return (
    <section className="module">
      {/* 星期选择条 */}
      <div className="plan-weekdays">
        {WEEKDAYS.map((d) => {
          const count = plan.filter((p) => p.weekday === d.key).length
          const isToday = d.key === (new Date().getDay() + 6) % 7
          return (
            <button
              key={d.key}
              className={`plan-day ${activeDay === d.key ? 'plan-day--active' : ''} ${isToday ? 'plan-day--today' : ''}`}
              onClick={() => setActiveDay(d.key)}
            >
              <span className="plan-day-label">{d.label}</span>
              {count > 0 && <span className="plan-day-dot" />}
            </button>
          )
        })}
      </div>

      {/* 当日概览 */}
      <div className="module-summary">
        <div className="plan-overview">
          <div className="plan-overview-item">
            <span className="plan-overview-num">{totalItems}</span>
            <span className="plan-overview-label">训练项目</span>
          </div>
          <div className="plan-overview-divider" />
          <div className="plan-overview-item">
            <span className="plan-overview-num">{totalSets}</span>
            <span className="plan-overview-label">总组数</span>
          </div>
          <div className="plan-overview-divider" />
          <div className="plan-overview-item">
            <span className="plan-overview-num">{totalItems === 0 ? '休' : '练'}</span>
            <span className="plan-overview-label">{WEEKDAYS[activeDay].label}</span>
          </div>
        </div>
      </div>

      {dayPlan.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📋</span>
          <p>{WEEKDAYS[activeDay].label}还没有训练计划</p>
          <p className="empty-hint">点击右下角 + 添加训练类型到本日</p>
        </div>
      ) : (
        <ul className="item-list">
          {dayPlan.map((p) => (
            <PlanItem
              key={p.id}
              item={p}
              onAmountChange={onAmountChange}
              onSetsChange={onSetsChange}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}

      <button className="fab" onClick={() => onAdd(activeDay)} aria-label="添加训练到本日">
        <svg viewBox="0 0 24 24" width="26" height="26">
          <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>
    </section>
  )
}
