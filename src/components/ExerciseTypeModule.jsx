import ExerciseTypeItem from './ExerciseTypeItem'
import { EXERCISE_CATEGORIES } from '../data/defaults'
import './Module.css'

/**
 * ExerciseTypeModule —— 训练类型库模块:按分类分组展示所有训练动作,支持增删改
 * @param {Object} props
 * @param {Array} props.exerciseTypes - 训练类型列表
 * @param {Function} props.onUpdate - 更新训练类型 (id, patch) => void
 * @param {Function} props.onDelete - 删除训练类型 (id) => void
 * @param {Function} props.onAdd - 打开添加面板
 */
export default function ExerciseTypeModule({ exerciseTypes, onUpdate, onDelete, onAdd }) {
  // 统计各分类数量
  const catCount = EXERCISE_CATEGORIES.map((cat) => ({
    cat,
    count: exerciseTypes.filter((t) => t.category === cat).length
  })).filter((c) => c.count > 0)

  // 用于展示的分组(仅展示有项目的分类)
  const usedCats = [...new Set(exerciseTypes.map((t) => t.category))].filter((c) =>
    EXERCISE_CATEGORIES.includes(c)
  )

  return (
    <section className="module">
      <div className="module-summary">
        <div className="type-overview">
          <div className="type-overview-item">
            <span className="type-overview-num">{exerciseTypes.length}</span>
            <span className="type-overview-label">训练动作</span>
          </div>
          <div className="type-overview-divider" />
          <div className="type-overview-item">
            <span className="type-overview-num">{usedCats.length}</span>
            <span className="type-overview-label">分类</span>
          </div>
          <div className="type-overview-divider" />
          <div className="type-cat-chips">
            {catCount.map((c) => (
              <span key={c.cat} className="type-cat-chip">{c.cat} {c.count}</span>
            ))}
          </div>
        </div>
      </div>

      {exerciseTypes.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">💪</span>
          <p>还没有训练动作,点击右下角 + 添加</p>
          <p className="empty-hint">如:俯卧撑、跑步、平板支撑</p>
        </div>
      ) : (
        <div className="groups">
          {usedCats.map((cat) => {
            const items = exerciseTypes.filter((t) => t.category === cat)
            return (
              <div key={cat} className="group">
                <div className="group-head">
                  <h4 className="group-title">{cat}</h4>
                  <span className="group-count">{items.length} 个动作</span>
                </div>
                <ul className="item-list">
                  {items.map((t) => (
                    <ExerciseTypeItem
                      key={t.id}
                      type={t}
                      onUpdate={onUpdate}
                      onDelete={onDelete}
                    />
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      )}

      <button className="fab fab--sage" onClick={onAdd} aria-label="添加训练类型">
        <svg viewBox="0 0 24 24" width="26" height="26">
          <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>
    </section>
  )
}
