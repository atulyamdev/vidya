import { useRef, useState } from 'react';
import { createBackup, readBackup, restoreBackup, saveBackup, type BackupFile, type BackupSummary } from '../kit/backup';
import { updateSettings, useSettings } from '../kit/storage';
import { BigButton } from '../kit/ui';

const size = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

/** Save everything to one file (e.g. on Google Drive) and bring it back later. */
export function BackupPage() {
  const settings = useSettings();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, setPending] = useState<{ data: BackupFile; summary: BackupSummary } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const doBackup = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const blob = await createBackup();
      const result = await saveBackup(blob);
      if (result === 'cancelled') return;
      await updateSettings({ lastBackupAt: Date.now() });
      setMessage({
        ok: true,
        text:
          result === 'saved'
            ? `Backup saved (${size(blob.size)}).`
            : `Backup downloaded to your Downloads folder (${size(blob.size)}). Move it to Google Drive to keep it safe.`,
      });
    } catch (e) {
      setMessage({ ok: false, text: `Couldn't make the backup: ${(e as Error).message}` });
    } finally {
      setBusy(false);
    }
  };

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setMessage(null);
    try {
      setPending(await readBackup(file));
    } catch (e) {
      setMessage({ ok: false, text: (e as Error).message });
    }
  };

  const doRestore = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      await restoreBackup(pending.data);
      // Start fresh so every screen reads the restored data.
      window.location.hash = '#/';
      window.location.reload();
    } catch (e) {
      setBusy(false);
      setMessage({ ok: false, text: `Restore failed: ${(e as Error).message}` });
    }
  };

  const last = settings?.lastBackupAt ? new Date(settings.lastBackupAt) : null;

  return (
    <div className="parent__body">
      <section className="card">
        <h2>Back up</h2>
        <p>
          Saves everything in one file: your pictures and their dot settings, your child's drawings, stickers,
          progress, saved work and settings (including the parent PIN). On a Chromebook you can choose
          <strong> Google Drive</strong> in the save window.
        </p>
        <div className="row">
          <div className="row__text">
            <strong>Last backup</strong>
            <span>{last ? last.toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Never'}</span>
          </div>
          <BigButton onClick={doBackup} disabled={busy}>
            {busy && !pending ? 'Saving…' : 'Back up now'}
          </BigButton>
        </div>
      </section>

      <section className="card">
        <h2>Restore</h2>
        <p>Brings back a backup on this or another Chromebook. Everything currently in Vidya is replaced.</p>
        <div className="row">
          <div className="row__text">
            <strong>Choose a backup file</strong>
            <span>vidya-backup-….json</span>
          </div>
          <BigButton variant="secondary" onClick={() => fileInput.current?.click()} disabled={busy}>
            Choose file
          </BigButton>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              void pick(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
        {pending && (
          <div className="restore-confirm">
            <p>
              Backup from{' '}
              <strong>
                {pending.summary.createdAt.toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </strong>{' '}
              (version {pending.summary.version}, {size(pending.summary.bytes)}): {pending.summary.pictures} of your pictures,{' '}
              {pending.summary.drawings} drawings, {pending.summary.stickers} stickers.
            </p>
            <p>
              <strong>Replace everything in Vidya on this Chromebook with this backup?</strong> This can't be undone, so
              back up first if you're unsure.
            </p>
            <div className="row">
              <BigButton onClick={doRestore} disabled={busy}>
                {busy ? 'Restoring…' : 'Replace and restore'}
              </BigButton>
              <BigButton variant="secondary" onClick={() => setPending(null)} disabled={busy}>
                Cancel
              </BigButton>
            </div>
          </div>
        )}
      </section>

      {message && <div className={`notice ${message.ok ? 'notice--ok' : 'notice--error'}`}>{message.text}</div>}
    </div>
  );
}
