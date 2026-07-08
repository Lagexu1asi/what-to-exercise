import { useState } from 'react'
import PlanItem from './PlanItem'
import { WEEKDAYS } from '../data/defaults'
import { exportPlan, importPlan } from '../utils/io'
import './Module.css'
import './PlanModule.css'

/**
 * PlanModule —— 一周训练计划模块:按周一到周日分组展示,可编辑训练量与组数,支持导入导出
 * @param {Object} props
 * @param {Array} props.plan - 一周计划列表
 * @param {Array} props.exerciseTypes - 训练类型库
 * @param {Function} props.onAmountChange - 修改训练量 (id, amount) => void
 * @param {Function} props.onSetsChange - 修改组数 (id, sets) => void
 * @param {Function} props.onDelete - 删除计划项 (id) => void
 * @param {Function} props.onAdd - 打开添加面板(预设当日 weekday)
 * @param {number} props.defaultWeekday - 添加面板默认选中的星期
 * @param {Function} props.onImport - 导入计划 (data, mode) => void,mode='merge'|'replace'
 */
export default function PlanModule({
  plan,
  exerciseTypes,
  onAmountChange,
  onSetsChange,
  onDelete,
  onAdd,
  defaultWeekday,
  onImport,
}) {
  const [activeDay, setActiveDay] = useState(defaultWeekday ?? (new Date().getDay() + 6) % 7)
  const [toast, setToast] = useState('')
  const [showImportMenu, setShowImportMenu] = useState(false)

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

  /** 显示临时提示 */
  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  /** 导出当前一周计划 */
  const handleExport = () => {
    if (plan.length === 0) {
      showToast('暂无数据可导出')
      return
    }
    exportPlan(plan)
    showToast(`已导出 ${plan.length} 条计划`)
  }

  /** 执行导入:合并模式或替换模式 */
  const doImport = async (mode) => {
    setShowImportMenu(false)
    const result = await importPlan()
    if (!result.ok) {
      showToast(result.error || '导入失败')
      return
    }
    onImport(result.data, mode)
    showToast(`已${mode === 'replace' ? '替换为' : '追加'} ${result.data.length} 条计划`)
  }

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

      {/* 导入导出工具条 */}
      <div className="io-bar">
        <button className="io-btn" onClick={handleExport}>
          <svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          导出
        </button>
        <button className="io-btn" onClick={() => setShowImportMenu(true)}>
          <svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 21V9m0 0l-4 4m4-4l4 4M5 3h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          导入
        </button>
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

      {/* 导入模式选择弹窗 */}
      {showImportMenu && (
        <div className="io-modal-overlay" onClick={() => setShowImportMenu(false)}>
          <div className="io-modal" onClick={(e) => e.stopPropagation()}>
            <h4 className="io-modal-title">导入一周计划</h4>
            <p className="io-modal-desc">选择导入方式:</p>
            <button className="io-modal-btn io-modal-btn--merge" onClick={() => doImport('merge')}>
              追加合并 — 保留现有,添加新计划
            </button>
            <button className="io-modal-btn io-modal-btn--replace" onClick={() => doImport('replace')}>
              完全替换 — 清空现有,使用导入数据
            </button>
            <button className="io-modal-btn io-modal-btn--cancel" onClick={() => setShowImportMenu(false)}>
              取消
            </button>
          </div>
        </div>
      )}

      {toast && <div className="io-toast">{toast}</div>}
    </section>
  )
}
