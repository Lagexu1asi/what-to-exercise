# 今天练什么 PWA

每日锻炼训练计划 + 体重记录追踪,基于 React + Vite 构建,支持 iPhone 离线使用。

## 功能

- **今日锻炼**:按今日星期自动筛选计划项,勾选完成,按训练分类分组展示
- **一周计划**:周一到周日训练安排,可为每天添加 n 组训练类型,灵活调整训练量与组数
- **训练类型**:自定义训练动作库(如俯卧撑 20 个、跑步 5km),按力量/有氧/核心/柔韧/爆发分类
- **个人状态**:记录体重,查看当前/上次称重/一周变化/历史最高最低,SVG 趋势折线图
- **数据持久化**:LocalStorage 本地存储,关闭浏览器数据不丢失
- **PWA 离线**:添加到 iPhone 主屏幕后,断网也能使用

## 本地开发

```bash
npm install
npm run dev
```

## 单文件构建(传到 iPhone 直接用)

```bash
npm run build:single
```

产物在 `dist-single/index.html`,通过 AirDrop / 微信 / iCloud 传到 iPhone,Safari 打开即用。

## 完整 PWA 构建

```bash
npm run build      # 产出 dist/ 目录
```

部署到 GitHub Pages 后,iPhone Safari 打开 → 分享 →「添加到主屏幕」。

## GitHub Pages 自动部署

项目已配置 GitHub Actions(`.github/workflows/deploy.yml`),推送到 `main` 分支即自动构建并部署到 GitHub Pages。

部署前需在 GitHub 仓库 Settings → Pages → Source 选择「GitHub Actions」。

## 项目结构

```
what-to-exercise/
├── index.html
├── vite.config.js          # PWA 构建配置
├── vite.single.config.js   # 单文件构建配置
├── public/                 # PWA 图标
└── src/
    ├── main.jsx
    ├── App.jsx             # 根组件(四模块状态管理)
    ├── index.css           # 全局样式 + 色板
    ├── App.css
    ├── data/defaults.js    # 默认训练类型/计划/星期定义
    ├── hooks/useLocalStorage.js  # 持久化 + 体重统计工具
    └── components/
        ├── TabNav.jsx           # 四标签切换
        ├── ProgressBar.jsx      # 环形进度
        ├── TodayModule.jsx      # 今日锻炼模块
        ├── PlanModule.jsx       # 一周计划模块
        ├── ExerciseTypeModule.jsx # 训练类型库模块
        ├── StatsModule.jsx      # 个人状态/体重模块
        ├── ExerciseItem.jsx     # 今日锻炼项
        ├── PlanItem.jsx         # 计划项(可编辑训练量)
        ├── ExerciseTypeItem.jsx # 训练类型项(可编辑)
        └── AddItemSheet.jsx     # 添加面板
```

## 数据模型

- **训练类型** `{ id, name, unit, category, defaultAmount }` — 动作库
- **计划项** `{ id, weekday, exerciseTypeId, amount, sets }` — 一周安排
- **今日完成** `{ 'YYYY-MM-DD': [planItemId, ...] }` — 按日期独立记录
- **体重记录** `[{ id, date, weight }]` — 称重历史
