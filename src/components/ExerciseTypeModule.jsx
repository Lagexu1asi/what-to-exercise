import { useState } from 'react'
import ExerciseTypeItem from './ExerciseTypeItem'
import IoDialog from './IoDialog'
import { EXERCISE_CATEGORIES } from '../data/defaults'
import { serializeExerciseTypes, parseExerciseTypesText } from '../utils/io'
import './Module.css'

/**
 * ExerciseTypeModule —— 训练类型库模块:按分类分组展示所有训练动作,支持增删改与导入导出
 * @param {Object} props
 * @param {Array} props.exerciseTypes - 训练类型列表
 * @param {Function} props.onUpdate - 更新训练类型 (id, patch) => void
 * @param {Function} props.onDelete - 删除训练类型 (id) => void
 * @param {Function} props.onAdd - 打开添加面板
 * @param {Function} props.onImport - 导入训练类型 (data, mode) => void,mode='merge'|'replace'
 */
export default function ExerciseTypeModule({ exerciseTypes, onUpdate, onDelete, onAdd, onImport }) {
  const [toast, setToast] = useState('')
  // 导入导出弹窗:null | { mode: 'export'|'import', title, text }
  const [dialog, setDialog] = useState(null)

  // 统计各分类数量
  const catCount = EXERCISE_CATEGORIES.map((cat) => ({
    cat,
    count: exerciseTypes.filter((t) => t.category === cat).length
  })).filter((c) => c.count > 0)

  // 用于展示的分组(仅展示有项目的分类)
  const usedCats = [...new Set(exerciseTypes.map((t) => t.category))].filter((c) =>
    EXERCISE_CATEGORIES.includes(c)
  )

  /** 显示临时提示 */
  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  /** 打开导出弹窗 */
  const handleExport = () => {
    if (exerciseTypes.length === 0) {
      showToast('暂无数据可导出')
      return
    }
    setDialog({
      mode: 'export',
      title: '导出训练类型',
      text: serializeExerciseTypes(exerciseTypes)
    })
  }

  /** 打开导入弹窗 */
  const handleImport = () => {
    setDialog({
      mode: 'import',
      title: '导入训练类型',
      text: ''
    })
  }

  /** 确认导入:关闭弹窗并回调父组件 */
  const handleImportConfirm = (data, mode) => {
    onImport(data, mode)
    setDialog(null)
    showToast(`已${mode === 'replace' ? '替换为' : '追加'} ${data.length} 个训练类型`)
  }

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

      {/* 导入导出工具条 */}
      <div className="io-bar">
        <button className="io-btn" onClick={handleExport}>
          <svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          导出
        </button>
        <button className="io-btn" onClick={handleImport}>
          <svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 21V9m0 0l-4 4m4-4l4 4M5 3h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          导入
        </button>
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

      {/* 导入导出弹窗 */}
      {dialog && (
        <IoDialog
          mode={dialog.mode}
          title={dialog.title}
          exportText={dialog.text}
          parse={parseExerciseTypesText}
          onImport={handleImportConfirm}
          onClose={() => setDialog(null)}
        />
      )}

      {toast && <div className="io-toast">{toast}</div>}
    </section>
  )
}
