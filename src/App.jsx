import { useState, useCallback } from "react";
import TabNav from "./components/TabNav";
import TodayModule from "./components/TodayModule";
import PlanModule from "./components/PlanModule";
import ExerciseTypeModule from "./components/ExerciseTypeModule";
import StatsModule from "./components/StatsModule";
import AddItemSheet from "./components/AddItemSheet";
import { useLocalStorage, formatDateZh, getTodayKey } from "./hooks/useLocalStorage";
import {
  DEFAULT_EXERCISE_TYPES,
  DEFAULT_PLAN,
  DEFAULT_WEIGHT_RECORDS,
} from "./data/defaults";
import "./App.css";

/**
 * App —— 应用根组件,管理四模块数据(训练类型/计划/今日完成进度/体重记录)与页签切换
 * 数据全部持久化到 localStorage,今日完成进度按日期独立存储(记录每项已完成组数)
 */
export default function App() {
  const [tab, setTab] = useState("today");

  // 训练类型库:{ id, name, unit, category, defaultAmount, url }
  const [exerciseTypes, setExerciseTypes] = useLocalStorage(
    "we_exerciseTypes",
    DEFAULT_EXERCISE_TYPES
  );
  // 一周训练计划:{ id, weekday, exerciseTypeId, amount, sets }
  const [plan, setPlan] = useLocalStorage("we_plan", DEFAULT_PLAN);
  // 今日完成进度:按日期存储 { 'YYYY-MM-DD': { planItemId: setsDone } }
  const [todayLog, setTodayLog] = useLocalStorage("we_todayLog", {});
  // 体重记录:[{ id, date, weight }]
  const [weightRecords, setWeightRecords] = useLocalStorage(
    "we_weightRecords",
    DEFAULT_WEIGHT_RECORDS
  );

  // 添加面板状态
  const [sheetOpen, setSheetOpen] = useState(false);
  // 添加面板类型:'plan' | 'exercise'
  const [sheetType, setSheetType] = useState("plan");
  // 计划页添加时默认选中的星期(由计划页传入)
  const [sheetWeekday, setSheetWeekday] = useState(0);

  // 当日完成进度(兼容旧版数组结构:旧 [id] 等价于新 { id: sets })
  const todayKey = getTodayKey();
  const rawToday = todayLog[todayKey]
  const todayProgress = (() => {
    if (!rawToday) return {}
    // 兼容旧版数组结构:[id1, id2] => { id1: 999, id2: 999 }(视为已完成)
    if (Array.isArray(rawToday)) {
      const obj = {}
      rawToday.forEach((id) => { obj[id] = 999 })
      return obj
    }
    return rawToday
  })()

  /* ===== 今日完成进度操作 ===== */

  /** 更新某条计划项的已完成组数;组数为 0 时移除该条记录 */
  const setSetsDone = useCallback(
    (planItemId, setsDone) => {
      setTodayLog((prev) => {
        const dayLog = Array.isArray(prev[todayKey]) ? {} : { ...(prev[todayKey] || {}) }
        if (setsDone <= 0) {
          delete dayLog[planItemId]
        } else {
          dayLog[planItemId] = setsDone
        }
        return { ...prev, [todayKey]: dayLog }
      })
    },
    [todayKey, setTodayLog]
  );

  /** 重置今日完成记录(清空当日进度) */
  const resetTodayLog = useCallback(() => {
    setTodayLog((prev) => ({ ...prev, [todayKey]: {} }));
  }, [todayKey, setTodayLog]);

  /* ===== 计划操作 ===== */

  /** 修改某条计划项的训练量 */
  const changeAmount = useCallback(
    (id, amount) => {
      setPlan((prev) =>
        prev.map((p) => (p.id === id ? { ...p, amount } : p))
      );
    },
    [setPlan]
  );

  /** 修改某条计划项的组数 */
  const changeSets = useCallback(
    (id, sets) => {
      setPlan((prev) =>
        prev.map((p) => (p.id === id ? { ...p, sets } : p))
      );
    },
    [setPlan]
  );

  /** 删除某条计划项 */
  const deletePlanItem = useCallback(
    (id) => {
      setPlan((prev) => prev.filter((p) => p.id !== id));
    },
    [setPlan]
  );

  /** 添加计划项:将训练类型安排到指定星期 */
  const addPlanItem = useCallback(
    (weekday, exerciseTypeId, amount, sets) => {
      const id = `p${Date.now()}`;
      setPlan((prev) => [
        ...prev,
        { id, weekday, exerciseTypeId, amount, sets },
      ]);
      setSheetOpen(false);
    },
    [setPlan]
  );

  /** 导入一周计划:merge 追加,replace 替换 */
  const importPlanData = useCallback(
    (data, mode) => {
      if (mode === "replace") {
        setPlan(data);
      } else {
        setPlan((prev) => [...prev, ...data]);
      }
    },
    [setPlan]
  );

  /* ===== 训练类型操作 ===== */

  /** 更新训练类型(局部字段合并) */
  const updateExerciseType = useCallback(
    (id, patch) => {
      setExerciseTypes((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
      );
    },
    [setExerciseTypes]
  );

  /** 删除训练类型(同时移除引用该类型的计划项) */
  const deleteExerciseType = useCallback(
    (id) => {
      setExerciseTypes((prev) => prev.filter((t) => t.id !== id));
      // 同步清理引用此类型的计划项
      setPlan((prev) => prev.filter((p) => p.exerciseTypeId !== id));
    },
    [setExerciseTypes, setPlan]
  );

  /** 添加训练类型(含可选 url 演示视频地址) */
  const addExerciseType = useCallback(
    (name, category, unit, defaultAmount, url = "") => {
      const id = `e${Date.now()}`;
      setExerciseTypes((prev) => [
        ...prev,
        { id, name, category, unit, defaultAmount, url },
      ]);
      setSheetOpen(false);
    },
    [setExerciseTypes]
  );

  /** 导入训练类型库:merge 追加,replace 替换 */
  const importExerciseTypesData = useCallback(
    (data, mode) => {
      if (mode === "replace") {
        setExerciseTypes(data);
      } else {
        setExerciseTypes((prev) => [...prev, ...data]);
      }
    },
    [setExerciseTypes]
  );

  /* ===== 体重记录操作 ===== */

  /** 添加体重记录(同一日期则覆盖) */
  const addWeight = useCallback(
    (weight, date) => {
      setWeightRecords((prev) => {
        // 同日覆盖:移除旧的同日记录
        const filtered = prev.filter((r) => r.date !== date);
        return [...filtered, { id: `w${Date.now()}`, date, weight }];
      });
    },
    [setWeightRecords]
  );

  /** 删除体重记录 */
  const deleteWeight = useCallback(
    (id) => {
      setWeightRecords((prev) => prev.filter((r) => r.id !== id));
    },
    [setWeightRecords]
  );

  /* ===== 添加面板控制 ===== */

  /** 打开添加面板(plan 类型由计划页传入默认星期) */
  const openSheet = useCallback((typeOrWeekday) => {
    if (tab === "plan") {
      // PlanModule 传入的是 weekday 数字
      setSheetType("plan");
      setSheetWeekday(typeof typeOrWeekday === "number" ? typeOrWeekday : 0);
    } else if (tab === "types") {
      setSheetType("exercise");
    }
    setSheetOpen(true);
  }, [tab]);

  /** 统一添加回调,根据面板类型分发 */
  const handleAdd = useCallback(
    (...args) => {
      if (sheetType === "plan") {
        addPlanItem(...args);
      } else {
        addExerciseType(...args);
      }
    },
    [sheetType, addPlanItem, addExerciseType]
  );

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-row">
          <div>
            <h1 className="app-title">今天练什么</h1>
            <p className="app-date">{formatDateZh()}</p>
          </div>
          <span className="header-badge">FIT</span>
        </div>
        <TabNav active={tab} onChange={setTab} />
      </header>

      <main className="app-main">
        {tab === "today" && (
          <TodayModule
            plan={plan}
            exerciseTypes={exerciseTypes}
            todayProgress={todayProgress}
            onSetDone={setSetsDone}
            onReset={resetTodayLog}
          />
        )}

        {tab === "plan" && (
          <PlanModule
            plan={plan}
            exerciseTypes={exerciseTypes}
            onAmountChange={changeAmount}
            onSetsChange={changeSets}
            onDelete={deletePlanItem}
            onAdd={openSheet}
            defaultWeekday={sheetWeekday}
            onImport={importPlanData}
          />
        )}

        {tab === "types" && (
          <ExerciseTypeModule
            exerciseTypes={exerciseTypes}
            onUpdate={updateExerciseType}
            onDelete={deleteExerciseType}
            onAdd={() => openSheet()}
            onImport={importExerciseTypesData}
          />
        )}

        {tab === "stats" && (
          <StatsModule
            weightRecords={weightRecords}
            onAddWeight={addWeight}
            onDeleteWeight={deleteWeight}
          />
        )}
      </main>

      {sheetOpen && (tab === "plan" || tab === "types") && (
        <AddItemSheet
          type={sheetType}
          exerciseTypes={exerciseTypes}
          defaultWeekday={sheetWeekday}
          onAdd={handleAdd}
          onClose={() => setSheetOpen(false)}
        />
      )}
    </div>
  );
}
