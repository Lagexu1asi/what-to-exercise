import './TabNav.css'

/**
 * TabNav —— 顶部五标签切换(今日 / 饮食 / 计划 / 类型 / 状态)
 * @param {Object} props
 * @param {string} props.active - 当前激活的标签 'today' | 'diet' | 'plan' | 'types' | 'stats'
 * @param {Function} props.onChange - 切换回调
 */
export default function TabNav({ active, onChange }) {
  const tabs = [
    { key: 'today', label: '今日', icon: '🔥' },
    { key: 'diet', label: '饮食', icon: '🍽️' },
    { key: 'plan', label: '计划', icon: '📅' },
    { key: 'types', label: '类型', icon: '💪' },
    { key: 'stats', label: '状态', icon: '⚖️' }
  ]

  return (
    <nav className="tab-nav">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          className={`tab-btn ${active === tab.key ? 'tab-btn--active' : ''}`}
          onClick={() => onChange(tab.key)}
        >
          <span className="tab-icon">{tab.icon}</span>
          <span className="tab-label">{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}
