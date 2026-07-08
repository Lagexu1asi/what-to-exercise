import ProgressBar from './ProgressBar'
import ExerciseItem from './ExerciseItem'
import { WEEKDAYS } from '../data/defaults'
import './Module.css'

/**
 * TodayModule —— 今日锻炼模块:根据今日星期筛选计划项,支持逐组完成进度记录
 * @param {Object} props
 * @param {Array} props.plan - 一周计划列表 [{ id, weekday, exerciseTypeId, amount, sets }]
 * @param {Array} props.exerciseTypes - 训练类型库 [{ id, name, unit, category, defaultAmount, url }]
 * @param {Object} props.todayProgress - 今日完成进度 { planItemId: setsDone(已完成组数) }
 * @param {Function} props.onSetDone - 更新某项已完成组数 (planItemId, setsDone) => void
 * @param {Function} props.onReset - 重置今日完成状态
 */
export default function TodayModule({ plan, exerciseTypes, todayProgress, onSetDone, onReset }) {
  const todayWeekday = (new Date().getDay() + 6) % 7
  const todayLabel = WEEKDAYS[todayWeekday].label

  // 筛选今日计划项,关联训练类型信息
  const todayPlan = plan
    .filter((p) => p.weekday === todayWeekday)
    .map((p) => {
      const type = exerciseTypes.find((t) => t.id === p.exerciseTypeId)
      return { ...p, type }
    })
    .filter((p) => p.type) // 过滤掉训练类型已被删除的项

  // 完成统计:setsDone >= sets 视为完成
  const getSetsDone = (id) => todayProgress[id] || 0
  const doneCount = todayPlan.filter((p) => getSetsDone(p.id) >= p.sets).length
  const total = todayPlan.length
  // 总组数进度
  const totalSets = todayPlan.reduce((sum, p) => sum + p.sets, 0)
  const doneSets = todayPlan.reduce((sum, p) => sum + Math.min(getSetsDone(p.id), p.sets), 0)

  // 按训练分类分组展示
  const usedCats = [...new Set(todayPlan.map((p) => p.type.category))]

  return (
    <section className="module">
      <div className="module-summary">
        <ProgressBar
          done={doneCount}
          total={total}
          tone="sage"
          label={`今日 ${todayLabel} · ${total} 项 · 完成 ${doneSets}/${totalSets} 组`}
        />
        {total > 0 && (
          <button className="reset-btn" onClick={onReset}>重置</button>
        )}
      </div>

      {total === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🌿</span>
          <p>今天是 {todayLabel},休息日!</p>
          <p className="empty-hint">去「计划」页签为今天安排训练吧</p>
        </div>
      ) : (
        <div className="groups">
          {usedCats.map((cat) => {
            const items = todayPlan.filter((p) => p.type.category === cat)
            const catDone = items.filter((p) => getSetsDone(p.id) >= p.sets).length
            return (
              <div key={cat} className="group">
                <div className="group-head">
                  <h4 className="group-title">{cat}</h4>
                  <span className="group-count">
                    {catDone}/{items.length} 完成
                  </span>
                </div>
                <ul className="item-list">
                  {items.map((p) => (
                    <ExerciseItem
                      key={p.id}
                      item={p}
                      setsDone={getSetsDone(p.id)}
                      onSetDone={onSetDone}
                    />
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
