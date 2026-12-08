import ProgressBar from './ProgressBar'
import ExerciseItem from './ExerciseItem'
import { WEEKDAYS, INTENSITY } from '../data/defaults'
import {
  sumDayMealsKcal,
  computeExerciseBurn,
  getWeightStats,
} from '../hooks/useLocalStorage'
import './Module.css'
import './TodayModule.css'

/**
 * TodayModule —— 今日模块:减脂仪表盘(热量差环形 + 三张快捷卡) + 今日训练进度
 * @param {Object} props
 * @param {Array} props.plan - 一周计划列表 [{ id, weekday, exerciseTypeId, amount, sets }]
 * @param {Array} props.exerciseTypes - 训练类型库(含 caloriePerUnit)
 * @param {Object} props.todayProgress - 今日完成进度 { planItemId: setsDone }
 * @param {Function} props.onSetDone - 更新某项已完成组数 (planItemId, setsDone) => void
 * @param {Function} props.onReset - 重置今日完成状态
 * @param {Array} props.foods - 食物库
 * @param {Object} props.todayMeals - 今日摄入(按餐次分组) { 早餐:[], 午餐:[], 晚餐:[], 加餐:[] }
 * @param {number} props.metabolism - 每日代谢消耗 TDEE(kcal)
 * @param {Array} props.weightRecords - 体重记录 [{ id, date, weight }]
 * @param {string} props.intensity - 今日训练强度 'low'|'mid'|'high'
 * @param {Function} props.onIntensityChange - 更新今日强度 (key) => void
 * @param {Function} props.onNavigate - 页签跳转回调 (tabKey) => void
 */
export default function TodayModule({
  plan,
  exerciseTypes,
  todayProgress,
  onSetDone,
  onReset,
  foods,
  todayMeals,
  metabolism,
  weightRecords,
  intensity,
  onIntensityChange,
  onNavigate,
}) {
  const todayWeekday = (new Date().getDay() + 6) % 7
  const todayLabel = WEEKDAYS[todayWeekday].label

  // 当日训练强度(低/中/高)对应训练量与消耗的倍率
  const intensityObj = INTENSITY.find((i) => i.key === intensity) || INTENSITY.find((i) => i.key === 'mid')
  const factor = intensityObj.factor

  // 筛选今日计划项,关联训练类型信息
  const todayPlan = plan
    .filter((p) => p.weekday === todayWeekday)
    .map((p) => {
      const type = exerciseTypes.find((t) => t.id === p.exerciseTypeId)
      return { ...p, type }
    })
    .filter((p) => p.type)

  // 完成统计:setsDone >= sets 视为完成
  const getSetsDone = (id) => todayProgress[id] || 0
  const doneCount = todayPlan.filter((p) => getSetsDone(p.id) >= p.sets).length
  const total = todayPlan.length
  const totalSets = todayPlan.reduce((sum, p) => sum + p.sets, 0)
  const doneSets = todayPlan.reduce((sum, p) => sum + Math.min(getSetsDone(p.id), p.sets), 0)

  // 热量收支:摄入 / 运动消耗 / 代谢消耗 / 每日缺口
  const intake = sumDayMealsKcal(todayMeals, foods)
  const burn = computeExerciseBurn(plan, exerciseTypes, todayProgress, todayWeekday, factor)
  const metabolismBurn = Number(metabolism) || 0
  const gap = metabolismBurn + burn - intake

  // 当前体重(用于快捷卡展示)
  const weightStats = getWeightStats(weightRecords)

  const navigate = onNavigate || (() => {})

  return (
    <section className="module">
      {/* ===== 训练强度切换 ===== */}
      <div className="intensity-bar">
        <span className="intensity-label">训练强度</span>
        <div className="intensity-seg">
          {INTENSITY.map((it) => (
            <button
              key={it.key}
              className={`intensity-btn ${intensityObj.key === it.key ? 'intensity-btn--active' : ''}`}
              onClick={() => onIntensityChange(it.key)}
            >
              {it.label}
            </button>
          ))}
        </div>
      </div>

      {/* ===== 热量差环形仪表盘 ===== */}
      <CalorieDashboard intake={intake} burn={burn} metabolism={metabolismBurn} gap={gap} onNavigate={navigate} />

      {/* ===== 三张快捷卡片 ===== */}
      <div className="quick-cards">
        <button className="quick-card" onClick={() => navigate('diet')}>
          <span className="quick-card-icon">🍚</span>
          <span className="quick-card-value">{intake}</span>
          <span className="quick-card-label">摄入 kcal</span>
        </button>
        <button className="quick-card" onClick={() => navigate('plan')}>
          <span className="quick-card-icon">🔥</span>
          <span className="quick-card-value">{burn}</span>
          <span className="quick-card-label">消耗 kcal</span>
        </button>
        <button className="quick-card" onClick={() => navigate('stats')}>
          <span className="quick-card-icon">⚖️</span>
          <span className="quick-card-value">
            {weightStats.current !== null ? weightStats.current : '--'}
          </span>
          <span className="quick-card-label">当前体重 kg</span>
        </button>
      </div>

      {/* ===== 今日训练进度 ===== */}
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
          {[...new Set(todayPlan.map((p) => p.type.category))].map((cat) => {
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
                      factor={factor}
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

/**
 * CalorieDashboard —— 每日缺口环形仪表盘
 * 环形表示摄入占「代谢+运动」总消耗的进度,中心展示每日缺口(正值=减脂缺口)
 * @param {Object} props
 * @param {number} props.intake - 已摄入 kcal
 * @param {number} props.burn - 运动消耗 kcal
 * @param {number} props.metabolism - 代谢消耗 kcal
 * @param {number} props.gap - 每日缺口 kcal(代谢+运动−摄入)
 * @param {Function} props.onNavigate - 页签跳转回调
 */
function CalorieDashboard({ intake, burn, metabolism, gap, onNavigate }) {
  const budget = metabolism + burn
  const pct = budget > 0 ? Math.min(100, Math.max(0, (intake / budget) * 100)) : 0
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (pct / 100) * circumference
  // 负缺口(热量盈余)时变警示色
  const over = gap < 0

  return (
    <div className="cal-dash">
      <div className="cal-ring">
        <svg viewBox="0 0 120 120" className="cal-svg">
          <circle className="cal-track" cx="60" cy="60" r={radius} />
          <circle
            className={`cal-fill ${over ? 'cal-fill--over' : ''}`}
            cx="60"
            cy="60"
            r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 60 60)"
          />
        </svg>
        <div className="cal-center">
          <span className={`cal-remaining ${over ? 'cal-remaining--over' : ''}`}>
            {gap}
          </span>
          <span className="cal-remaining-label">今日缺口 kcal</span>
        </div>
      </div>
      <div className="cal-legend">
        <div className="cal-legend-item">
          <span className="cal-dot cal-dot--intake" />
          <span className="cal-legend-label">摄入量</span>
          <span className="cal-legend-value">{intake} kcal</span>
        </div>
        <div className="cal-legend-item">
          <span className="cal-dot cal-dot--burn" />
          <span className="cal-legend-label">运动消耗</span>
          <span className="cal-legend-value">{burn} kcal</span>
        </div>
        <button className="cal-legend-item cal-legend-item--link" onClick={() => onNavigate('stats')}>
          <span className="cal-dot cal-dot--metabolism" />
          <span className="cal-legend-label">代谢消耗</span>
          <span className="cal-legend-value">{metabolism} kcal</span>
        </button>
      </div>
    </div>
  )
}
