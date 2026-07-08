import { useState } from 'react'
import './IoDialog.css'

/**
 * IoDialog —— 导入导出弹窗(纯字符串方式,不涉及文件)
 * 导出模式:展示 JSON 文本,可全选复制
 * 导入模式:粘贴 JSON 文本,选择追加/替换后确认
 * @param {Object} props
 * @param {'export'|'import'} props.mode - 弹窗模式
 * @param {string} props.title - 弹窗标题
 * @param {string} props.exportText - 导出模式下展示的 JSON 文本
 * @param {Function} props.onImport - 导入回调 (text, mode) => void,mode='merge'|'replace'
 * @param {Function} props.parse - 解析校验函数 (text) => {ok, data?, error?}
 * @param {Function} props.onClose - 关闭回调
 */
export default function IoDialog({ mode, title, exportText, onImport, parse, onClose }) {
  const [importText, setImportText] = useState('')
  const [importMode, setImportMode] = useState('merge')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  /** 复制导出文本到剪贴板 */
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exportText)
    } catch {
      // 剪贴板 API 不可用时,选中文本框内容供用户手动复制
      const ta = document.querySelector('.io-dialog-export-text')
      if (ta) {
        ta.focus()
        ta.select()
      }
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  /** 确认导入:先校验再回调 */
  const handleImport = () => {
    const text = importText.trim()
    if (!text) {
      setError('请粘贴 JSON 内容')
      return
    }
    const result = parse(text)
    if (!result.ok) {
      setError(result.error || '解析失败')
      return
    }
    onImport(result.data, importMode)
  }

  return (
    <div className="io-dialog-overlay" onClick={onClose}>
      <div className="io-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="io-dialog-head">
          <h4 className="io-dialog-title">{title}</h4>
          <button className="io-dialog-close" onClick={onClose} aria-label="关闭">×</button>
        </div>

        {mode === 'export' ? (
          /* ===== 导出模式:展示 JSON 文本 ===== */
          <div className="io-dialog-body">
            <p className="io-dialog-hint">复制下方文本保存,后续可在导入处粘贴还原</p>
            <textarea
              className="io-dialog-export-text"
              value={exportText}
              readOnly
              rows={14}
              onFocus={(e) => e.target.select()}
            />
            <div className="io-dialog-btns">
              <button className="io-dialog-btn io-dialog-btn--cancel" onClick={onClose}>关闭</button>
              <button className="io-dialog-btn io-dialog-btn--ok" onClick={handleCopy}>
                {copied ? '已复制 ✓' : '复制全部'}
              </button>
            </div>
          </div>
        ) : (
          /* ===== 导入模式:粘贴文本 + 模式选择 ===== */
          <div className="io-dialog-body">
            <p className="io-dialog-hint">粘贴此前导出的 JSON 文本</p>
            <textarea
              className="io-dialog-import-text"
              value={importText}
              onChange={(e) => {
                setImportText(e.target.value)
                setError('')
              }}
              rows={10}
              placeholder='在此粘贴 JSON 内容...'
            />

            <div className="io-dialog-mode">
              <span className="io-dialog-mode-label">导入方式</span>
              <div className="io-dialog-mode-options">
                <button
                  className={`io-mode-btn ${importMode === 'merge' ? 'io-mode-btn--active' : ''}`}
                  onClick={() => setImportMode('merge')}
                >
                  追加合并
                </button>
                <button
                  className={`io-mode-btn ${importMode === 'replace' ? 'io-mode-btn--active io-mode-btn--danger' : ''}`}
                  onClick={() => setImportMode('replace')}
                >
                  完全替换
                </button>
              </div>
              <p className="io-dialog-mode-desc">
                {importMode === 'merge'
                  ? '保留现有数据,将导入内容追加到末尾'
                  : '清空现有数据,完全使用导入内容'}
              </p>
            </div>

            {error && <p className="io-dialog-error">{error}</p>}

            <div className="io-dialog-btns">
              <button className="io-dialog-btn io-dialog-btn--cancel" onClick={onClose}>取消</button>
              <button className="io-dialog-btn io-dialog-btn--ok" onClick={handleImport}>
                确认导入
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
