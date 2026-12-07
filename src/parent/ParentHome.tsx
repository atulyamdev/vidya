import { useEffect, useState } from 'react';
import { activities } from '../apps/registry';
import { requestPersistentStorage, updateSettings, useArtworks, useSettings } from '../kit/storage';
import { useLibrary } from '../kit/library';
import { BigButton, Toggle } from '../kit/ui';
import { navigate } from '../shell/router';
import { useInstallPrompt } from '../shell/updates';
import { speak, useVoices } from '../kit/feedback';

export interface UpdateState {
  offlineReady: boolean;
  needRefresh: boolean;
  applyUpdate: () => void;
}

/** Parent zone front page: content, activities, settings, app status. */
export function ParentHome({ onChangePin, updates }: { onChangePin: () => void; updates: UpdateState }) {
  const settings = useSettings();
  const library = useLibrary();
  const artworks = useArtworks();
  const myPictures = library?.find((g) => g.id === 'mine')?.images.length ?? 0;
  const install = useInstallPrompt();
  const [persisted, setPersisted] = useState<boolean | null>(null);

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted);
  }, []);

  if (!settings) return null;

  const toggleActivity = (id: string, show: boolean) =>
    updateSettings({
      hiddenActivities: show
        ? settings.hiddenActivities.filter((x) => x !== id)
        : [...settings.hiddenActivities, id],
    });

  return (
        <div className="parent__body">
          <section className="card">
            <h2>Pictures &amp; drawings</h2>
            <div className="row">
              <div className="row__text">
                <strong>Picture library</strong>
                <span>
                  {myPictures} of your own · plus 103 built-in pictures. Add from your Chromebook,
                  Google Drive, a web search or a link.
                </span>
              </div>
              <BigButton onClick={() => navigate({ name: 'parent', page: 'library' })}>Open</BigButton>
            </div>
            <div className="row">
              <div className="row__text">
                <strong>Gallery</strong>
                <span>{artworks?.length ?? 0} saved drawings</span>
              </div>
              <BigButton variant="secondary" onClick={() => navigate({ name: 'parent', page: 'gallery' })}>
                View
              </BigButton>
            </div>
          </section>

          <section className="card">
            <h2>Progress &amp; backup</h2>
            <div className="row">
              <div className="row__text">
                <strong>Progress</strong>
                <span>Play time, finished games, stickers and drawings</span>
              </div>
              <BigButton onClick={() => navigate({ name: 'parent', page: 'progress' })}>Open</BigButton>
            </div>
            <div className="row">
              <div className="row__text">
                <strong>Backup &amp; restore</strong>
                <span>
                  {settings.lastBackupAt
                    ? `Last backup ${new Date(settings.lastBackupAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`
                    : 'No backup yet: save one to Google Drive'}
                </span>
              </div>
              <BigButton variant="secondary" onClick={() => navigate({ name: 'parent', page: 'backup' })}>
                Open
              </BigButton>
            </div>
          </section>

          <section className="card">
            <h2>Activities</h2>
            {activities.length === 0 ? (
              <p>Activities appear here as they are added. Next up: Dot &amp; Draw.</p>
            ) : (
              activities.map((a) => (
                <div className="row" key={a.id}>
                  <div className="row__text">
                    <strong>{a.title}</strong>
                    <span>
                      Ages {a.ages[0]}–{a.ages[1]} · {a.subjects.join(', ')}
                    </span>
                  </div>
                  <Toggle
                    label={`Show ${a.title}`}
                    checked={!settings.hiddenActivities.includes(a.id)}
                    onChange={(v) => toggleActivity(a.id, v)}
                  />
                </div>
              ))
            )}
          </section>

          <section className="card">
            <h2>Settings</h2>
            <div className="row">
              <div className="row__text">
                <strong>Sounds</strong>
                <span>Taps, cheers and read-aloud</span>
              </div>
              <Toggle label="Sounds" checked={settings.soundOn} onChange={(v) => updateSettings({ soundOn: v })} />
            </div>
            <VoiceSetting />
            <div className="row">
              <div className="row__text">
                <strong>Print button for kids</strong>
                <span>Shows 🖨 in the drawing activities. Chrome's print dialog still asks before printing.</span>
              </div>
              <Toggle label="Print button for kids" checked={settings.kidPrint} onChange={(v) => updateSettings({ kidPrint: v })} />
            </div>
            <div className="row">
              <div className="row__text">
                <strong>Parent PIN</strong>
                <span>Protects this screen</span>
              </div>
              <BigButton variant="secondary" onClick={onChangePin}>
                Change
              </BigButton>
            </div>
          </section>

          <section className="card">
            <h2>App</h2>
            <div className="row">
              <div className="row__text">
                <strong>Version {__APP_VERSION__}</strong>
                <span>
                  {updates.needRefresh
                    ? 'A new version is ready.'
                    : updates.offlineReady || navigator.serviceWorker?.controller
                      ? 'Works offline.'
                      : 'Getting ready for offline use…'}
                </span>
              </div>
              {updates.needRefresh ? (
                <BigButton onClick={updates.applyUpdate}>Update now</BigButton>
              ) : (
                <span className="badge">Up to date</span>
              )}
            </div>
            {!install.installed && (
              <div className="row">
                <div className="row__text">
                  <strong>Install on this Chromebook</strong>
                  <span>Adds Vidya to the launcher and shelf, full-screen.</span>
                </div>
                {install.canInstall ? (
                  <BigButton onClick={install.install}>Install</BigButton>
                ) : (
                  <span className="badge badge--warn">Use Chrome's Install icon</span>
                )}
              </div>
            )}
            <div className="row">
              <div className="row__text">
                <strong>Keep drawings safe</strong>
                <span>Stops Chrome from clearing Vidya's saved data when space runs low.</span>
              </div>
              {persisted ? (
                <span className="badge">Protected</span>
              ) : (
                <BigButton variant="secondary" onClick={async () => setPersisted(await requestPersistentStorage())}>
                  Protect
                </BigButton>
              )}
            </div>
          </section>
        </div>
  );
}

const SPEEDS: [string, number][] = [
  ['Slow', 0.8],
  ['Normal', 0.95],
  ['Quick', 1.1],
];

/** Pick the read-aloud voice and speed; on-device voices first. */
function VoiceSetting() {
  const settings = useSettings();
  const voices = useVoices();
  if (!settings) return null;
  const current = voices.find((v) => v.voiceURI === settings.voice) ?? voices.find((v) => v.localService) ?? voices[0];
  const rate = settings.speechRate ?? 0.95;
  const test = () => setTimeout(() => speak('Hello! Shall we trace the letter A? A is for apple.', { force: true }), 50);
  return (
    <div className="row row--wrap">
      <div className="row__text">
        <strong>Voice</strong>
        <span>
          {voices.length === 0
            ? 'No voices found on this device.'
            : current && !current.localService
              ? 'Online voice: needs internet, and sends the words to the voice service.'
              : 'Reads words and questions aloud. On-device voices work offline.'}
        </span>
      </div>
      {voices.length > 0 && (
        <div className="voice-pick">
          <select
            className="field field--small"
            aria-label="Voice"
            value={current?.voiceURI ?? ''}
            onChange={async (e) => {
              await updateSettings({ voice: e.target.value });
              test();
            }}
          >
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang}){v.localService ? '' : ' · online'}
              </option>
            ))}
          </select>
          <div className="segmented segmented--small" role="tablist" aria-label="Speed">
            {SPEEDS.map(([label, r]) => (
              <button
                key={label}
                type="button"
                aria-selected={Math.abs(rate - r) < 0.01}
                onClick={async () => {
                  await updateSettings({ speechRate: r });
                  test();
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <BigButton variant="secondary" onClick={test}>
            Test
          </BigButton>
        </div>
      )}
    </div>
  );
}
