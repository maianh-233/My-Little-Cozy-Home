import { useRef, useState, type ChangeEvent } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { backupFileName, createBackup, downloadText, parseBackup, restoreBackup, type ParsedBackup } from '../../services/backup'
import { saveNow } from '../../services/autosave'
import { CozyButton } from '../common/CozyButton'
import { t } from '../../i18n'

/** Nút tải file sao lưu của ván đang chơi. */
export function ExportSaveButton({ className = '' }: { className?: string }) {
  const toast = useGameStore((s) => s.toast)
  const [busy, setBusy] = useState(false)

  const exportSave = async () => {
    const save = useGameStore.getState().save
    if (!save) return
    setBusy(true)
    try {
      downloadText(backupFileName(save), await createBackup(save))
      toast(t.backup.exported, 'success')
    } catch (err) {
      console.warn('[backup] Không tạo được file sao lưu', err)
      toast(t.backup.exportFailed, 'warn')
    } finally {
      setBusy(false)
    }
  }

  return (
    <CozyButton variant="secondary" className={className} onClick={exportSave} disabled={busy}>
      💾 {t.backup.export}
    </CozyButton>
  )
}

/**
 * Chọn file sao lưu, hỏi lại nếu sẽ thay thế ngôi nhà hiện có, rồi khôi phục.
 * Xong thì về màn hình chính với bản vừa khôi phục.
 */
export function ImportSaveButton({
  className = '',
  label = t.backup.import,
  variant = 'secondary',
}: {
  className?: string
  label?: string
  variant?: 'secondary' | 'ghost'
}) {
  const hasSave = useGameStore((s) => !!(s.save ?? s.existingSave))
  const restoredFromBackup = useGameStore((s) => s.restoredFromBackup)
  const inputRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<ParsedBackup | null>(null)
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null)
  const [busy, setBusy] = useState(false)

  const restore = async (backup: ParsedBackup) => {
    setBusy(true)
    setPending(null)
    // Ghi nốt lần lưu đang dở, rồi rời màn chơi để tự động lưu không ghi đè bản vừa nhập.
    await saveNow()
    if (await restoreBackup(backup)) {
      restoredFromBackup(backup.save)
      setMessage({ text: t.backup.restored(backup.save.cat.name), ok: true })
    } else {
      setMessage({ text: t.backup.failed, ok: false })
    }
    setBusy(false)
  }

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setMessage(null)
    const parsed = parseBackup(await file.text())
    if (typeof parsed === 'string') return setMessage({ text: t.backup.errors[parsed], ok: false })
    if (hasSave) setPending(parsed)
    else void restore(parsed)
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <input ref={inputRef} type="file" accept=".json,application/json" className="hidden" onChange={onFile} />
      {pending ? (
        <div role="alertdialog" aria-live="assertive" className="max-w-xs animate-pop-in rounded-3xl bg-butter/60 p-3 text-sm font-bold">
          <p>{t.backup.confirm(pending.save.cat.name, pending.photos.size)}</p>
          <div className="mt-2 flex justify-center gap-2">
            <CozyButton variant="ghost" className="px-4 py-1.5 text-sm" onClick={() => setPending(null)}>
              {t.backup.cancel}
            </CozyButton>
            <CozyButton className="px-4 py-1.5 text-sm" onClick={() => void restore(pending)} autoFocus>
              {t.backup.confirmYes}
            </CozyButton>
          </div>
        </div>
      ) : (
        <CozyButton variant={variant} className={className} onClick={() => inputRef.current?.click()} disabled={busy}>
          📂 {label}
        </CozyButton>
      )}
      {message && (
        <p role="status" className={`max-w-xs text-sm font-bold ${message.ok ? 'text-cocoa' : 'text-pink-deep'}`}>
          {message.text}
        </p>
      )}
    </div>
  )
}
