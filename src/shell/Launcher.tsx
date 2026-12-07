import { activities } from '../apps/registry';
import type { ActivityDef } from '../apps/types';
import { useSettings } from '../kit/storage';
import { HoldButton } from '../kit/ui';
import { LockIcon } from '../kit/ui/icons';
import { navigate } from './router';

/** The child's home screen: one big tile per activity. */
export function Launcher({ onParent }: { onParent: () => void }) {
  const settings = useSettings();
  const visible = activities.filter((a) => !settings?.hiddenActivities.includes(a.id));

  return (
    <main className="screen">
      <header className="launcher__bar">
        <div className="launcher__brand">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" />
          <h1>Vidya</h1>
          <span className="launcher__version" title="App version">v{__APP_VERSION__}</span>
        </div>
        <HoldButton label="Grown-ups: hold to open settings" onHold={onParent}>
          <LockIcon />
        </HoldButton>
      </header>

      {visible.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="scroll">
          <div className="launcher__grid">
            {visible.map((a) => (
              <Tile key={a.id} activity={a} />
            ))}
          </div>
        </div>
      )}
    </main>
  );
}

function Tile({ activity }: { activity: ActivityDef }) {
  const isImage = /\.(svg|png|webp|jpe?g)$/i.test(activity.icon);
  return (
    <button
      type="button"
      className="tile"
      style={{ background: activity.color }}
      onClick={() => navigate({ name: 'activity', id: activity.id })}
    >
      <span className="tile__icon" aria-hidden>
        {isImage ? <img src={`${import.meta.env.BASE_URL}${activity.icon}`} alt="" /> : activity.icon}
      </span>
      {activity.title}
    </button>
  );
}

function EmptyState() {
  return (
    <div className="empty">
      <svg viewBox="0 0 320 240" aria-hidden>
        <circle cx="160" cy="120" r="70" fill="#FFD166" />
        <circle cx="160" cy="120" r="70" fill="none" stroke="#FFB703" strokeWidth="6" strokeDasharray="2 18" strokeLinecap="round" />
        <circle cx="136" cy="110" r="8" fill="#2B2340" />
        <circle cx="184" cy="110" r="8" fill="#2B2340" />
        <path d="M134 140 Q160 162 186 140" fill="none" stroke="#2B2340" strokeWidth="7" strokeLinecap="round" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <circle
            key={deg}
            cx={160 + Math.cos((deg * Math.PI) / 180) * 100}
            cy={120 + Math.sin((deg * Math.PI) / 180) * 100}
            r="9"
            fill="#FF8A3D"
          />
        ))}
      </svg>
      <p>New games are on the way!</p>
    </div>
  );
}
