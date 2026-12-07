import { useState } from 'react'
import IoDialog from './IoDialog'
import { FOOD_CATEGORIES, SUITABLE_TYPES, MEAL_TYPES, FAVORITE_FOOD_IDS } from '../data/defaults'
import { foodKcal, sumFoodLogKcal, sumDayMealsKcal, getTodayKey, normalizeDayMeals } from '../hooks/useLocalStorage'
import { serializeFoods, parseFoodsText, serializeFoodLog, parseFoodLogText } from '../utils/io'
import './Module.css'
import './FoodModule.css'

// 红绿灯分级配色(适合=绿 / 中性=黄 / 不宜=红)
const SUITABLE_META = {
  适合: { label: '绿灯 · 适合', color: '#2d6a4f', soft: '#d8ebe0' },
  中性: { label: '黄灯 · 适量', color: '#d4a040', soft: '#f5e7c8' },
  不宜: { label: '红灯 · 不宜', color: '#b8442e', soft: '#f7e3d8' }
}

/**
 * FoodModule —— 饮食模块:内含「摄入 / 红绿灯 / 食物库」三个子页签
 * 摄入页按餐次记录饮食并算热量,支持减脂套餐一键记入;红绿灯页按适合/中性/不宜展示食物;食物库支持增删与导入导出
 * @param {Object} props
 * @param {Array} props.foods - 食物库 [{ id, name, category, kcalPer100g, suitable }]
 * @param {Object} props.foodLog - 摄入记录 { 'YYYY-MM-DD': { 早餐:[], 午餐:[], 晚餐:[], 加餐:[] } }
 * @param {Array} props.mealSets - 减脂套餐 [{ id, name, mealType, items:[{ foodId, grams }] }]
 * @param {Function} props.onAddFoodLog - 添加摄入记录 (foodId, grams, mealType) => void
 * @param {Function} props.onAddMealItems - 批量记入套餐食材 (mealType, items) => void
 * @param {Function} props.onDeleteFoodLog - 删除摄入记录 (itemId) => void
 * @param {Function} props.onAddFood - 新增食物 (name, category, kcalPer100g, suitable) => void
 * @param {Function} props.onDeleteFood - 删除食物 (id) => void
 * @param {Function} props.onImportFoods - 导入食物库 (data, mode) => void
 * @param {Function} props.onImportFoodLog - 导入摄入记录 (data, mode) => void
 * @param {Function} props.onAddMealSet - 新增套餐 (name, mealType, items) => void
 * @param {Function} props.onDeleteMealSet - 删除套餐 (id) => void
 */
export default function FoodModule({
  foods,
  foodLog,
  mealSets,
  onAddFoodLog,
  onAddMealItems,
  onDeleteFoodLog,
  onAddFood,
  onDeleteFood,
  onImportFoods,
  onImportFoodLog,
  onAddMealSet,
  onDeleteMealSet,
}) {
  const [subTab, setSubTab] = useState('log')
  const todayKey = getTodayKey()
  const todayMeals = normalizeDayMeals(foodLog[todayKey])
  const todayKcal = sumDayMealsKcal(todayMeals, foods)

  return (
    <section className="module">
      {/* 子页签切换 */}
      <div className="food-tabs">
        <button
          className={`food-tab ${subTab === 'log' ? 'food-tab--active' : ''}`}
          onClick={() => setSubTab('log')}
        >
          摄入
        </button>
        <button
          className={`food-tab ${subTab === 'light' ? 'food-tab--active' : ''}`}
          onClick={() => setSubTab('light')}
        >
          红绿灯
        </button>
        <button
          className={`food-tab ${subTab === 'library' ? 'food-tab--active' : ''}`}
          onClick={() => setSubTab('library')}
        >
          食物库
        </button>
      </div>

      {subTab === 'log' && (
        <IntakeView
          foods={foods}
          todayMeals={todayMeals}
          todayKcal={todayKcal}
          mealSets={mealSets}
          onAdd={onAddFoodLog}
          onAddItems={onAddMealItems}
          onDelete={onDeleteFoodLog}
          onAddMealSet={onAddMealSet}
          onDeleteMealSet={onDeleteMealSet}
        />
      )}

      {subTab === 'light' && <LightView foods={foods} />}

      {subTab === 'library' && (
        <LibraryView
          foods={foods}
          onAdd={onAddFood}
          onDelete={onDeleteFood}
          onImport={onImportFoods}
          onImportLog={onImportFoodLog}
          foodLog={foodLog}
        />
      )}
    </section>
  )
}

/**
 * FoodSelect —— 食物下拉框:常用食物置顶,其余按分类分组
 */
function FoodSelect({ foods, value, onChange }) {
  const favoriteFoods = FAVORITE_FOOD_IDS.map((id) => foods.find((f) => f.id === id)).filter(Boolean)
  const favoriteIds = new Set(favoriteFoods.map((f) => f.id))
  return (
    <select className="intake-select" value={value} onChange={onChange}>
      {foods.length === 0 && <option value="">请先到「食物库」添加</option>}
      {favoriteFoods.length > 0 && (
        <optgroup label="常用">
          {favoriteFoods.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}（{f.kcalPer100g} kcal/100g）
            </option>
          ))}
        </optgroup>
      )}
      {FOOD_CATEGORIES.map((cat) => {
        const list = foods.filter((f) => f.category === cat && !favoriteIds.has(f.id))
        if (list.length === 0) return null
        return (
          <optgroup key={cat} label={cat}>
            {list.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}（{f.kcalPer100g} kcal/100g）
              </option>
            ))}
          </optgroup>
        )
      })}
    </select>
  )
}

/**
 * IntakeView —— 摄入记录子页:按餐次记录饮食 + 减脂套餐一键记入,汇总当日热量
 */
function IntakeView({ foods, todayMeals, todayKcal, mealSets, onAdd, onAddItems, onDelete, onAddMealSet, onDeleteMealSet }) {
  const [meal, setMeal] = useState(MEAL_TYPES[0])
  const [foodId, setFoodId] = useState(foods[0]?.id || '')
  const [grams, setGrams] = useState('')

  // 当前选中的食物与预览热量
  const selectedFood = foods.find((f) => f.id === foodId)
  const previewKcal = foodKcal(selectedFood, grams)

  /** 提交一笔摄入记录到当前餐次 */
  const handleAdd = () => {
    const g = Number(grams)
    if (!foodId || !isFinite(g) || g <= 0) return
    onAdd(foodId, g, meal)
    setGrams('')
  }

  const hasAnyItem = MEAL_TYPES.some((m) => (todayMeals[m] || []).length > 0)

  return (
    <div className="food-view">
      {/* 今日汇总 */}
      <div className="intake-total">
        <span className="intake-total-num">{todayKcal}</span>
        <span className="intake-total-label">今日已摄入 kcal</span>
      </div>

      {/* 餐次切换 */}
      <div className="meal-tabs">
        {MEAL_TYPES.map((m) => (
          <button
            key={m}
            className={`meal-tab ${meal === m ? 'meal-tab--active' : ''}`}
            onClick={() => setMeal(m)}
          >
            {m}
          </button>
        ))}
      </div>

      {/* 记一笔表单 */}
      <div className="intake-form">
        <label className="intake-field">
          <span className="intake-label">食物</span>
          <FoodSelect foods={foods} value={foodId} onChange={(e) => setFoodId(e.target.value)} />
        </label>

        <div className="intake-form-row">
          <label className="intake-field intake-field--grams">
            <span className="intake-label">克数</span>
            <input
              type="number"
              min="0"
              step="10"
              className="intake-input"
              value={grams}
              onChange={(e) => setGrams(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="如 100"
              inputMode="numeric"
            />
          </label>
          <button
            className="intake-add-btn"
            onClick={handleAdd}
            disabled={!foodId || !grams}
          >
            {previewKcal > 0 ? `记入${meal} · ${previewKcal} kcal` : `记入${meal}`}
          </button>
        </div>
      </div>

      {/* 减脂套餐 */}
      <MealSetSection
        foods={foods}
        mealSets={mealSets}
        onAddItems={onAddItems}
        onAddMealSet={onAddMealSet}
        onDeleteMealSet={onDeleteMealSet}
      />

      {/* 今日摄入列表(按餐次分组) */}
      {!hasAnyItem ? (
        <div className="empty-state">
          <span className="empty-icon">🍽️</span>
          <p>今天还没记录饮食</p>
          <p className="empty-hint">选择食物填写克数,或选一套减脂套餐记入吧</p>
        </div>
      ) : (
        <div className="meal-list">
          {MEAL_TYPES.map((m) => {
            const items = todayMeals[m] || []
            if (items.length === 0) return null
            return (
              <div key={m} className="meal-group">
                <div className="meal-group-head">
                  <h4 className="meal-group-title">{m}</h4>
                  <span className="meal-group-kcal">{sumFoodLogKcal(items, foods)} kcal</span>
                </div>
                <ul className="intake-list">
                  {items.map((item) => {
                    const food = foods.find((f) => f.id === item.foodId)
                    if (!food) return null
                    return (
                      <li key={item.id} className="intake-item">
                        <div className="intake-item-info">
                          <span className="intake-item-name">{food.name}</span>
                          <span className="intake-item-grams">{item.grams} g</span>
                        </div>
                        <span className="intake-item-kcal">{foodKcal(food, item.grams)} kcal</span>
                        <button
                          className="intake-item-del"
                          onClick={() => onDelete(item.id)}
                          aria-label="删除该笔摄入"
                        >
                          ×
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/**
 * MealSetSection —— 减脂套餐区:选套餐展开食材(克重可改)一键记入,支持新增/删除套餐
 */
function MealSetSection({ foods, mealSets, onAddItems, onAddMealSet, onDeleteMealSet }) {
  const [setId, setSetId] = useState('')
  const [items, setItems] = useState([])
  const [sheetOpen, setSheetOpen] = useState(false)

  const selectedSet = mealSets.find((s) => s.id === setId)

  /** 选中套餐:载入其食材副本(克重可改) */
  const handleSelect = (id) => {
    setSetId(id)
    const s = mealSets.find((x) => x.id === id)
    setItems(s ? s.items.map((it) => ({ foodId: it.foodId, grams: it.grams })) : [])
  }

  /** 修改套餐某项食材克数 */
  const changeGrams = (idx, val) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, grams: Number(val) } : it)))
  }

  // 套餐合计热量预览
  const setKcal = items.reduce((sum, it) => {
    const food = foods.find((f) => f.id === it.foodId)
    return sum + foodKcal(food, it.grams)
  }, 0)

  /** 结算:把套餐食材批量记入其对应餐次 */
  const handleSettle = () => {
    if (!selectedSet || items.length === 0) return
    onAddItems(selectedSet.mealType, items)
  }

  /** 删除当前选中套餐 */
  const handleDeleteSet = () => {
    if (!selectedSet) return
    onDeleteMealSet(selectedSet.id)
    setSetId('')
    setItems([])
  }

  return (
    <div className="meal-set">
      <div className="meal-set-head">
        <h4 className="meal-set-title">减脂套餐</h4>
        <button className="meal-set-add" onClick={() => setSheetOpen(true)}>新增</button>
      </div>

      <div className="meal-set-row">
        <select className="intake-select" value={setId} onChange={(e) => handleSelect(e.target.value)}>
          <option value="">选择套餐…</option>
          {mealSets.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}（{s.mealType}）
            </option>
          ))}
        </select>
        {selectedSet && (
          <button className="meal-set-del" onClick={handleDeleteSet} aria-label="删除套餐">×</button>
        )}
      </div>

      {selectedSet && items.length > 0 && (
        <div className="meal-set-items">
          {items.map((it, idx) => {
            const food = foods.find((f) => f.id === it.foodId)
            if (!food) return null
            return (
              <div key={idx} className="meal-set-item">
                <span className="meal-set-item-name">{food.name}</span>
                <input
                  type="number"
                  min="0"
                  step="10"
                  className="meal-set-item-grams"
                  value={it.grams}
                  onChange={(e) => changeGrams(idx, e.target.value)}
                  inputMode="numeric"
                />
                <span className="meal-set-item-unit">g</span>
                <span className="meal-set-item-kcal">{foodKcal(food, it.grams)} kcal</span>
              </div>
            )
          })}
          <div className="meal-set-foot">
            <span className="meal-set-total">合计 {setKcal} kcal</span>
            <button className="meal-set-settle" onClick={handleSettle}>记入{selectedSet.mealType}</button>
          </div>
        </div>
      )}

      {sheetOpen && (
        <AddMealSetSheet foods={foods} onAdd={onAddMealSet} onClose={() => setSheetOpen(false)} />
      )}
    </div>
  )
}

/**
 * AddMealSetSheet —— 底部滑出的新增套餐表单:输入名称/餐次并构建食材列表
 */
function AddMealSetSheet({ foods, onAdd, onClose }) {
  const [name, setName] = useState('')
  const [mealType, setMealType] = useState(MEAL_TYPES[0])
  const [foodId, setFoodId] = useState(foods[0]?.id || '')
  const [grams, setGrams] = useState('')
  const [items, setItems] = useState([])

  const canSubmit = name.trim().length > 0 && items.length > 0

  /** 添加一项食材到套餐 */
  const addItem = () => {
    const g = Number(grams)
    if (!foodId || !isFinite(g) || g <= 0) return
    setItems((prev) => [...prev, { foodId, grams: g }])
    setGrams('')
  }

  /** 移除套餐中的一项食材 */
  const removeItem = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx))
  }

  /** 提交保存套餐 */
  const handleAdd = () => {
    if (!canSubmit) return
    onAdd(name.trim(), mealType, items)
    onClose()
  }

  return (
    <>
      <div className="sheet-overlay" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-handle" />
        <h3 className="sheet-title">新增套餐</h3>

        <label className="sheet-field">
          <span className="sheet-label">套餐名称</span>
          <input
            className="sheet-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="如:我的减脂早餐"
            autoFocus
          />
        </label>

        <div className="sheet-field">
          <span className="sheet-label">餐次</span>
          <div className="sheet-tags">
            {MEAL_TYPES.map((m) => (
              <button
                key={m}
                className={`sheet-tag ${mealType === m ? 'sheet-tag--active' : ''}`}
                onClick={() => setMealType(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="sheet-field">
          <span className="sheet-label">食材</span>
          <div className="meal-set-builder">
            <FoodSelect foods={foods} value={foodId} onChange={(e) => setFoodId(e.target.value)} />
            <div className="meal-set-builder-row">
              <input
                type="number"
                min="0"
                step="10"
                className="sheet-input meal-set-builder-grams"
                value={grams}
                onChange={(e) => setGrams(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addItem()}
                placeholder="克数"
                inputMode="numeric"
              />
              <button className="sheet-btn sheet-btn--ok meal-set-builder-add" onClick={addItem} disabled={!foodId || !grams}>
                添加
              </button>
            </div>
            {items.length > 0 && (
              <ul className="meal-set-builder-list">
                {items.map((it, idx) => {
                  const food = foods.find((f) => f.id === it.foodId)
                  return (
                    <li key={idx} className="meal-set-builder-item">
                      <span className="meal-set-builder-name">{food ? food.name : it.foodId}</span>
                      <span className="meal-set-builder-g">{it.grams} g</span>
                      <button className="meal-set-builder-del" onClick={() => removeItem(idx)}>×</button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="sheet-btns">
          <button className="sheet-btn sheet-btn--cancel" onClick={onClose}>取消</button>
          <button className="sheet-btn sheet-btn--ok" onClick={handleAdd} disabled={!canSubmit}>
            保存套餐
          </button>
        </div>
      </div>
    </>
  )
}

/**
 * LightView —— 食物红绿灯子页:按适合/中性/不宜三组展示食物
 */
function LightView({ foods }) {
  return (
    <div className="food-view">
      {/* 顶部减脂饮食原则 */}
      <div className="light-principle">
        <span className="light-principle-icon">💡</span>
        <p>减脂期优先高蛋白 + 高纤维 + 低糖低脂；避开精制糖、油炸与含糖饮料。</p>
      </div>

      {SUITABLE_TYPES.map((suit) => {
        const list = foods.filter((f) => f.suitable === suit)
        const meta = SUITABLE_META[suit]
        return (
          <div key={suit} className="light-group">
            <div className="light-group-head">
              <span className="light-group-dot" style={{ background: meta.color }} />
              <h4 className="light-group-title" style={{ color: meta.color }}>{meta.label}</h4>
              <span className="light-group-count">{list.length} 种</span>
            </div>
            {list.length === 0 ? (
              <p className="light-empty">暂无此类食物</p>
            ) : (
              <ul className="light-list">
                {list.map((f) => (
                  <li
                    key={f.id}
                    className="light-item"
                    style={{ '--light-color': meta.color, '--light-soft': meta.soft }}
                  >
                    <span className="light-item-name">{f.name}</span>
                    <span className="light-item-meta">{f.category} · {f.kcalPer100g} kcal/100g</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      })}
    </div>
  )
}

/**
 * LibraryView —— 食物库子页:食物增删 + 食物库/摄入记录导入导出
 */
function LibraryView({ foods, onAdd, onDelete, onImport, onImportLog, foodLog }) {
  const [toast, setToast] = useState('')
  const [dialog, setDialog] = useState(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  /** 显示临时提示 */
  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  /** 打开导出/导入弹窗 */
  const handleExportFoods = () => {
    if (foods.length === 0) return showToast('暂无食物可导出')
    setDialog({ mode: 'export', title: '导出食物库', text: serializeFoods(foods) })
  }
  const handleExportLog = () => {
    if (Object.keys(foodLog).length === 0) return showToast('暂无摄入记录可导出')
    setDialog({ mode: 'export', title: '导出摄入记录', text: serializeFoodLog(foodLog) })
  }
  const handleImportFoods = () => {
    setDialog({ mode: 'import', title: '导入食物库', text: '', kind: 'foods' })
  }
  const handleImportLog = () => {
    setDialog({ mode: 'import', title: '导入摄入记录', text: '', kind: 'log' })
  }

  /** 确认导入:按弹窗类型分发 */
  const handleImportConfirm = (data, mode) => {
    if (dialog.kind === 'log') {
      onImportLog(data, mode)
      showToast('摄入记录已导入')
    } else {
      onImport(data, mode)
      showToast(`已${mode === 'replace' ? '替换为' : '追加'} ${data.length} 个食物`)
    }
    setDialog(null)
  }

  return (
    <div className="food-view">
      {/* 导入导出工具条 */}
      <div className="io-bar">
        <button className="io-btn" onClick={handleExportFoods}>导出食物</button>
        <button className="io-btn" onClick={handleImportFoods}>导入食物</button>
      </div>
      <div className="io-bar">
        <button className="io-btn" onClick={handleExportLog}>导出摄入</button>
        <button className="io-btn" onClick={handleImportLog}>导入摄入</button>
      </div>

      {/* 分类分组展示食物 */}
      {foods.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🥗</span>
          <p>食物库为空</p>
          <p className="empty-hint">点击右下角 + 添加第一个食物</p>
        </div>
      ) : (
        <div className="groups">
          {FOOD_CATEGORIES.map((cat) => {
            const list = foods.filter((f) => f.category === cat)
            if (list.length === 0) return null
            return (
              <div key={cat} className="group">
                <div className="group-head">
                  <h4 className="group-title">{cat}</h4>
                  <span className="group-count">{list.length} 种</span>
                </div>
                <ul className="food-lib-list">
                  {list.map((f) => {
                    const meta = SUITABLE_META[f.suitable] || SUITABLE_META['中性']
                    return (
                      <li key={f.id} className="food-lib-item">
                        <div className="food-lib-info">
                          <span className="food-lib-name">{f.name}</span>
                          <span
                            className="food-lib-suit"
                            style={{ color: meta.color, background: meta.soft }}
                          >
                            {f.suitable}
                          </span>
                        </div>
                        <span className="food-lib-kcal">{f.kcalPer100g} kcal/100g</span>
                        <button
                          className="food-lib-del"
                          onClick={() => onDelete(f.id)}
                          aria-label="删除食物"
                        >
                          ×
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>
      )}

      <button className="fab fab--sage" onClick={() => setSheetOpen(true)} aria-label="添加食物">
        <svg viewBox="0 0 24 24" width="26" height="26">
          <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>

      {/* 新增食物弹窗 */}
      {sheetOpen && <AddFoodSheet onAdd={onAdd} onClose={() => setSheetOpen(false)} />}

      {/* 导入导出弹窗 */}
      {dialog && (
        <IoDialog
          mode={dialog.mode}
          title={dialog.title}
          exportText={dialog.text}
          parse={dialog.kind === 'log' ? parseFoodLogText : parseFoodsText}
          onImport={handleImportConfirm}
          onClose={() => setDialog(null)}
        />
      )}

      {toast && <div className="io-toast">{toast}</div>}
    </div>
  )
}

/**
 * AddFoodSheet —— 底部滑出的新增食物表单
 * @param {Object} props
 * @param {Function} props.onAdd - (name, category, kcalPer100g, suitable) => void
 * @param {Function} props.onClose - 关闭回调
 */
function AddFoodSheet({ onAdd, onClose }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState(FOOD_CATEGORIES[0])
  const [kcal, setKcal] = useState('')
  const [suitable, setSuitable] = useState('适合')

  const canSubmit = name.trim().length > 0 && Number(kcal) >= 0

  /** 提交新增食物 */
  const handleAdd = () => {
    if (!canSubmit) return
    onAdd(name.trim(), category, Number(kcal) || 0, suitable)
    onClose()
  }

  return (
    <>
      <div className="sheet-overlay" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-handle" />
        <h3 className="sheet-title">添加食物</h3>

        <label className="sheet-field">
          <span className="sheet-label">食物名称</span>
          <input
            className="sheet-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="如:鸡胸肉"
            autoFocus
          />
        </label>

        <div className="sheet-field">
          <span className="sheet-label">分类</span>
          <div className="sheet-tags">
            {FOOD_CATEGORIES.map((c) => (
              <button
                key={c}
                className={`sheet-tag ${category === c ? 'sheet-tag--active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <label className="sheet-field">
          <span className="sheet-label">每 100g 热量(kcal)</span>
          <input
            type="number"
            min="0"
            step="1"
            className="sheet-input"
            value={kcal}
            onChange={(e) => setKcal(e.target.value)}
            placeholder="如 118"
            inputMode="numeric"
          />
        </label>

        <div className="sheet-field">
          <span className="sheet-label">红绿灯分级</span>
          <div className="sheet-tags">
            {SUITABLE_TYPES.map((s) => (
              <button
                key={s}
                className={`sheet-tag ${suitable === s ? 'sheet-tag--active' : ''}`}
                onClick={() => setSuitable(s)}
              >
                {SUITABLE_META[s].label}
              </button>
            ))}
          </div>
        </div>

        <div className="sheet-btns">
          <button className="sheet-btn sheet-btn--cancel" onClick={onClose}>取消</button>
          <button className="sheet-btn sheet-btn--ok" onClick={handleAdd} disabled={!canSubmit}>
            确认添加
          </button>
        </div>
      </div>
    </>
  )
}
