import { useState } from 'react'
import {
  getWeightStats,
  getRecentWeightRecords,
  formatDateShort,
  getTodayKey,
  computeBmr,
  computeActivityFactor,
  computeTdee,
} from '../hooks/useLocalStorage'
import './Module.css'
import './StatsModule.css'

/**
 * StatsModule —— 个人状态模块:展示当前体重/上次称重/一周变化,记录称重历史与趋势,并计算基础代谢
 * @param {Object} props
 * @param {Array} props.weightRecords - 体重记录 [{ id, date, weight }]
 * @param {Function} props.onAddWeight - 添加体重记录 (weight, date) => void
 * @param {Function} props.onDeleteWeight - 删除体重记录 (id) => void
 * @param {Object} props.metabolism - 代谢参数 { height, sex, age, sedentaryHours, steps }
 * @param {Function} props.onMetabolismChange - 保存代谢参数 (params) => void
 */
export default function StatsModule({ weightRecords, onAddWeight, onDeleteWeight, metabolism, onMetabolismChange }) {
  const [weightInput, setWeightInput] = useState('')
  const [dateInput, setDateInput] = useState(getTodayKey())
  const [showAll, setShowAll] = useState(false)
  const [heightInput, setHeightInput] = useState(String(metabolism?.height ?? ''))
  const [sexInput, setSexInput] = useState(metabolism?.sex ?? 'male')
  const [ageInput, setAgeInput] = useState(String(metabolism?.age ?? ''))
  const [sedentaryInput, setSedentaryInput] = useState(String(metabolism?.sedentaryHours ?? 8))
  const [stepsInput, setStepsInput] = useState(String(metabolism?.steps ?? 6000))

  const stats = getWeightStats(weightRecords)
  // 基础代谢与代谢消耗(体重取最新称重值,未称重时无法计算)
  const bmr = stats.current != null
    ? computeBmr(stats.current, Number(heightInput), Number(ageInput), sexInput)
    : 0
  const activityFactor = computeActivityFactor(Number(stepsInput), Number(sedentaryInput))
  const tdee = computeTdee(bmr, activityFactor)
  const recent = getRecentWeightRecords(weightRecords, 7)
  // 全部记录按日期降序(最新在前)
  const allRecords = [...weightRecords].sort((a, b) => b.date.localeCompare(a.date))
  const displayRecords = showAll ? allRecords : allRecords.slice(0, 5)

  /** 提交称重记录 */
  const handleSubmit = () => {
    const w = parseFloat(weightInput)
    if (isNaN(w) || w <= 0 || w > 500) return
    if (!dateInput) return
    onAddWeight(Number(w.toFixed(1)), dateInput)
    setWeightInput('')
    setDateInput(getTodayKey())
  }

  /** 保存基础代谢参数 */
  const handleMetabolismSubmit = () => {
    const height = Number(heightInput)
    const age = Number(ageInput)
    const sedentaryHours = Number(sedentaryInput)
    const steps = Number(stepsInput)
    if (!isFinite(height) || height <= 0) return
    if (!isFinite(age) || age <= 0) return
    if (!isFinite(sedentaryHours) || sedentaryHours < 0) return
    if (!isFinite(steps) || steps < 0) return
    onMetabolismChange({ height, sex: sexInput, age, sedentaryHours, steps })
  }

  const canSubmit = weightInput && dateInput

  /** 趋势箭头与颜色 */
  const trendInfo = (() => {
    if (stats.weekChange === null) return { text: '暂无对比', cls: 'stat-trend--flat', arrow: '' }
    if (stats.weekChange === 0) return { text: '持平', cls: 'stat-trend--flat', arrow: '→' }
    if (stats.weekChange < 0)
      return { text: `${stats.weekChange} kg`, cls: 'stat-trend--down', arrow: '↓' }
    return { text: `+${stats.weekChange} kg`, cls: 'stat-trend--up', arrow: '↑' }
  })()

  return (
    <section className="module">
      {/* 体重核心指标卡 */}
      <div className="stats-cards">
        <div className="stat-card stat-card--main">
          <span className="stat-label">当前体重</span>
          <span className="stat-value">
            {stats.current !== null ? stats.current : '--'}
            <span className="stat-unit">kg</span>
          </span>
          <span className="stat-sub">
            {stats.currentDate ? `更新于 ${formatDateShort(stats.currentDate)}` : '尚未称重'}
          </span>
        </div>

        <div className="stat-card-row">
          <div className="stat-card stat-card--small">
            <span className="stat-label">上次称重</span>
            <span className="stat-value-sm">
              {stats.lastTime !== null ? `${stats.lastTime} kg` : '--'}
            </span>
            <span className="stat-sub">
              {stats.lastTimeDate ? formatDateShort(stats.lastTimeDate) : '无记录'}
            </span>
          </div>
          <div className="stat-card stat-card--small">
            <span className="stat-label">一周变化</span>
            <span className={`stat-value-sm ${trendInfo.cls}`}>
              {trendInfo.arrow} {trendInfo.text}
            </span>
            <span className="stat-sub">
              {stats.weekAgoDate ? `起于 ${formatDateShort(stats.weekAgoDate)}` : '数据不足'}
            </span>
          </div>
        </div>

        <div className="stat-card-row">
          <div className="stat-card stat-card--small">
            <span className="stat-label">历史最高</span>
            <span className="stat-value-sm">
              {stats.highest !== null ? `${stats.highest} kg` : '--'}
            </span>
          </div>
          <div className="stat-card stat-card--small">
            <span className="stat-label">历史最低</span>
            <span className="stat-value-sm">
              {stats.lowest !== null ? `${stats.lowest} kg` : '--'}
            </span>
          </div>
        </div>
      </div>

      {/* 称重输入 */}
      <div className="stats-input-card">
        <h4 className="stats-section-title">记录称重</h4>
        <div className="stats-input-row">
          <input
            type="number"
            step="0.1"
            min="20"
            max="200"
            className="stats-weight-input"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="体重 kg"
            inputMode="decimal"
          />
          <input
            type="date"
            className="stats-date-input"
            value={dateInput}
            max={getTodayKey()}
            onChange={(e) => setDateInput(e.target.value)}
          />
          <button className="stats-submit-btn" onClick={handleSubmit} disabled={!canSubmit}>
            记录
          </button>
        </div>
      </div>

      {/* 基础代谢计算 */}
      <div className="stats-input-card">
        <h4 className="stats-section-title">基础代谢计算</h4>
        <div className="metab-grid">
          <label className="metab-field">
            <span className="metab-label">身高 (cm)</span>
            <input
              type="number"
              min="0"
              className="stats-weight-input"
              value={heightInput}
              onChange={(e) => setHeightInput(e.target.value)}
              placeholder="身高 cm"
              inputMode="decimal"
            />
          </label>
          <label className="metab-field">
            <span className="metab-label">体重 (kg)</span>
            <input
              type="text"
              className="stats-weight-input"
              value={stats.current != null ? stats.current : '未称重'}
              disabled
            />
          </label>
          <label className="metab-field">
            <span className="metab-label">性别</span>
            <div className="metab-sex">
              <button
                type="button"
                className={`metab-sex-btn ${sexInput === 'male' ? 'metab-sex-btn--active' : ''}`}
                onClick={() => setSexInput('male')}
              >
                男
              </button>
              <button
                type="button"
                className={`metab-sex-btn ${sexInput === 'female' ? 'metab-sex-btn--active' : ''}`}
                onClick={() => setSexInput('female')}
              >
                女
              </button>
            </div>
          </label>
          <label className="metab-field">
            <span className="metab-label">年龄</span>
            <input
              type="number"
              min="0"
              className="stats-weight-input"
              value={ageInput}
              onChange={(e) => setAgeInput(e.target.value)}
              placeholder="年龄"
              inputMode="numeric"
            />
          </label>
          <label className="metab-field">
            <span className="metab-label">久坐时长 (小时)</span>
            <input
              type="number"
              min="0"
              className="stats-weight-input"
              value={sedentaryInput}
              onChange={(e) => setSedentaryInput(e.target.value)}
              placeholder="久坐小时"
              inputMode="numeric"
            />
          </label>
          <label className="metab-field">
            <span className="metab-label">日均步数</span>
            <input
              type="number"
              min="0"
              className="stats-weight-input"
              value={stepsInput}
              onChange={(e) => setStepsInput(e.target.value)}
              placeholder="步数"
              inputMode="numeric"
            />
          </label>
        </div>
        <button className="stats-submit-btn metab-submit" onClick={handleMetabolismSubmit}>
          保存
        </button>
        <div className="metab-result">
          <div className="metab-result-item">
            <span className="metab-result-label">基础代谢 BMR</span>
            <strong className="metab-result-value">{bmr} kcal</strong>
          </div>
          <div className="metab-result-item">
            <span className="metab-result-label">代谢消耗 TDEE</span>
            <strong className="metab-result-value">{tdee} kcal</strong>
          </div>
        </div>
        <p className="stats-goal-hint">
          代谢消耗(TDEE) = 基础代谢 × 活动系数,用于「今日」页每日缺口计算:缺口 = 代谢消耗 + 运动消耗 − 摄入。
        </p>
      </div>

      {/* 一周趋势图 */}
      {recent.length > 0 && <WeightTrend records={recent} />}

      {/* 称重历史 */}
      {allRecords.length > 0 && (
        <div className="stats-history">
          <div className="stats-history-head">
            <h4 className="stats-section-title">称重记录</h4>
            <span className="stats-history-count">共 {stats.count} 条</span>
          </div>
          <ul className="stats-history-list">
            {displayRecords.map((r) => (
              <li key={r.id} className="stats-history-item">
                <span className="stats-history-date">{formatDateShort(r.date)}</span>
                <span className="stats-history-weight">{r.weight} kg</span>
                <button
                  className="stats-history-del"
                  onClick={() => onDeleteWeight(r.id)}
                  aria-label="删除记录"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          {allRecords.length > 5 && (
            <button className="stats-toggle-all" onClick={() => setShowAll((s) => !s)}>
              {showAll ? '收起' : `查看全部 ${allRecords.length} 条`}
            </button>
          )}
        </div>
      )}
    </section>
  )
}

/**
 * WeightTrend —— 一周体重趋势迷你折线图(SVG 绘制)
 * @param {Object} props
 * @param {Array} props.records - 最近7天的体重记录(升序)
 */
function WeightTrend({ records }) {
  if (records.length < 2) return null

  const width = 320
  const height = 100
  const padding = { top: 16, right: 16, bottom: 24, left: 36 }
  const innerW = width - padding.left - padding.right
  const innerH = height - padding.top - padding.bottom

  const weights = records.map((r) => r.weight)
  const minW = Math.min(...weights)
  const maxW = Math.max(...weights)
  const range = maxW - minW || 1

  // 坐标映射
  const xStep = records.length > 1 ? innerW / (records.length - 1) : 0
  const points = records.map((r, i) => ({
    x: padding.left + i * xStep,
    y: padding.top + innerH - ((r.weight - minW) / range) * innerH,
    weight: r.weight,
    date: r.date
  }))

  // 折线路径
  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')

  // 填充区域路径
  const areaD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${padding.top + innerH} L ${points[0].x.toFixed(1)} ${padding.top + innerH} Z`

  return (
    <div className="stats-trend-card">
      <h4 className="stats-section-title">一周趋势</h4>
      <svg viewBox={`0 0 ${width} ${height}`} className="stats-trend-svg">
        {/* 基线 */}
        <line
          x1={padding.left}
          y1={padding.top + innerH}
          x2={padding.left + innerW}
          y2={padding.top + innerH}
          stroke="var(--line)"
          strokeWidth="1"
        />
        <line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left + innerW}
          y2={padding.top}
          stroke="var(--line-soft)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        {/* 填充区 */}
        <path d={areaD} fill="var(--sage-soft)" opacity="0.6" />
        {/* 折线 */}
        <path d={pathD} fill="none" stroke="var(--sage)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {/* 数据点 */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="3.5" fill="var(--sage)" stroke="#fff" strokeWidth="1.5" />
          </g>
        ))}
        {/* Y 轴标签 */}
        <text x={padding.left - 6} y={padding.top + 4} textAnchor="end" className="trend-axis-label">
          {maxW}
        </text>
        <text x={padding.left - 6} y={padding.top + innerH + 4} textAnchor="end" className="trend-axis-label">
          {minW}
        </text>
        {/* X 轴标签 */}
        {points.map((p, i) => (
          <text
            key={i}
            x={p.x}
            y={height - 6}
            textAnchor="middle"
            className="trend-axis-label"
          >
            {formatDateShort(p.date).replace('月', '/').replace('日', '')}
          </text>
        ))}
      </svg>
    </div>
  )
}
