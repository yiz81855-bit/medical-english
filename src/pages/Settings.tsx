import { useRef, useState } from 'react'
import { Download, HardDrive, MonitorDown, Upload } from 'lucide-react'
import { backup, restoreBackup } from '../core/backup'
import { setPreferences, type Library } from '../core/db'
import { download, makePack, toCsv } from '../core/exchange'
import type { Direction, Theme } from '../core/types'
import { PageHeading, PortalDialog } from '../components/shared'

export interface InstallEvent extends Event {
  prompt(): Promise<unknown>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function Settings({ library, load, notify, install, standalone }: {
  library: Library; load: () => void; notify: (s: string) => void; install: InstallEvent | null; standalone: boolean
}) {
  const file = useRef<HTMLInputElement>(null)
  const [restore, setRestore] = useState<File>()
  const [busy, setBusy] = useState(false)
  const [help, setHelp] = useState(false)
  const { preferences, terms, roots } = library
  function report(error: unknown) { notify(error instanceof Error ? error.message : '保存失败。') }
  async function runRestore() {
    if (!restore || busy) return
    setBusy(true)
    try {
      await restoreBackup(await restore.text())
      setRestore(undefined)
      notify('词库和学习记录已恢复。')
    } catch (error) { report(error) }
    finally { setBusy(false) }
  }

  return <>
    <PageHeading english="Preferences" title="偏好与数据" subtitle="调整学习节奏，管理保存在当前浏览器的词库与记录。"/>
    <div className="settings-grid">
      <section className="panel settings-card"><h2>学习偏好</h2>
        <NumberSetting key={`b-${preferences.batchSize}`} label="每轮新词" value={preferences.batchSize ?? 20} max={100} change={value => void setPreferences({ batchSize: value }).catch(report)}/>
        <NumberSetting key={`n-${preferences.dailyNew}`} label="每日新词目标" value={preferences.dailyNew} max={100} change={value => void setPreferences({ dailyNew: value }).catch(report)}/>
        <NumberSetting key={`r-${preferences.dailyReview}`} label="每轮复习" value={preferences.dailyReview} max={300} change={value => void setPreferences({ dailyReview: value }).catch(report)}/>
        <label className="setting-row">翻卡方向 <select value={preferences.direction} onChange={event => void setPreferences({ direction: event.target.value as Direction }).catch(report)}>
          <option value="en-zh">英译中</option><option value="zh-en">中译英</option></select></label>
        <label className="setting-row">隐藏中文解释 <input type="checkbox" checked={preferences.hideChinese} onChange={event => void setPreferences({ hideChinese: event.target.checked }).catch(report)}/></label>
        <label className="setting-row">外观 <select value={preferences.theme} onChange={event => void setPreferences({ theme: event.target.value as Theme }).catch(report)}>
          <option value="system">跟随设备</option><option value="light">浅色</option><option value="dark">深色</option></select></label>
      </section>
      <section className="panel settings-card"><h2>词库</h2><p>JSON 保存词条和词根。CSV 用于批量编辑，单条 Obsidian Markdown 可在词条详情中导出。</p>
        <div className="setting-actions"><button className="button primary" onClick={load}><Upload size={16}/> 导入词库</button>
          <button className="button outline" disabled={!terms.length} onClick={() => download('medical-english-terms.json', JSON.stringify(makePack(terms, roots), null, 2), 'application/json')}><Download size={16}/> JSON</button>
          <button className="button outline" disabled={!terms.length} onClick={() => download('medical-english-terms.csv', toCsv(terms), 'text/csv;charset=utf-8')}><Download size={16}/> CSV</button></div>
      </section>
      <section className="panel settings-card"><h2>备份与恢复</h2><p>完整备份包含学习历史、收藏、错词、词库和 FSRS 状态。</p>
        <div className="setting-actions"><button className="button outline" onClick={() => void backup().then(raw => download('medical-english-backup.json', raw, 'application/json')).catch(report)}><HardDrive size={16}/> 下载完整备份</button>
          <button className="button outline" onClick={() => file.current?.click()}><Upload size={16}/> 恢复备份</button></div>
        <input hidden type="file" accept=".json,application/json" ref={file} onChange={event => { setRestore(event.target.files?.[0]); event.target.value = '' }}/>
      </section>
      <section className="panel settings-card"><h2>离线使用</h2><p>首次打开正式构建并完成缓存后可离线学习。可用的美式离线语音由设备决定。</p>
        <button className="button outline" disabled={standalone} onClick={() => {
          if (install) void install.prompt().catch(() => setHelp(true)); else setHelp(true)
        }}><MonitorDown size={17}/> {standalone ? '已在独立窗口运行' : '安装应用'}</button>
      </section>
    </div>
    {restore && <PortalDialog title="恢复学习备份" onClose={() => { if (!busy) setRestore(undefined) }}>
      <p className="dialog-text">恢复后将使用所选文件里的词库、偏好和学习记录覆盖当前浏览器的数据。</p>
      <div className="row dialog-actions"><button className="button outline" disabled={busy} onClick={() => setRestore(undefined)}>返回</button>
        <button className="button primary" disabled={busy} onClick={() => void runRestore()}>确认恢复</button></div>
    </PortalDialog>}
    {help && <PortalDialog title="安装 Medical English" onClose={() => setHelp(false)}>
      <div className="dialog-text"><p>桌面 Chrome 或 Edge 可在地址栏或浏览器菜单选择「安装」。</p>
        <p>iPhone 或 iPad 可在 Safari 的分享菜单中选择「添加到主屏幕」。</p></div>
    </PortalDialog>}
  </>
}

function NumberSetting({ label, value, max, change }: { label: string; value: number; max: number; change: (n: number) => void }) {
  const [text, setText] = useState(String(value))
  return <label className="setting-row">{label}<input type="number" min={1} max={max} value={text}
    onChange={event => setText(event.target.value)} onBlur={() => {
      const parsed = Math.min(max, Math.max(1, Math.round(Number(text) || value)))
      setText(String(parsed))
      if (parsed !== value) change(parsed)
    }}/></label>
}
