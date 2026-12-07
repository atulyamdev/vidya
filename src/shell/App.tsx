import { useEffect, useState } from 'react';
import { ParentZone } from '../parent/ParentZone';
import { ActivityHost } from './ActivityHost';
import { Launcher } from './Launcher';
import { ParentGate } from './ParentGate';
import { navigate, useRoute } from './router';
import { useAppUpdates } from './updates';

export function App() {
  const route = useRoute();
  // Registers the service worker on every launch (offline cache), not only in the parent zone.
  const updates = useAppUpdates();
  const [unlocked, setUnlocked] = useState(false);
  const [gate, setGate] = useState<'open' | 'change-pin' | null>(null);

  // Leaving the parent zone by any route (Back, browser back, a link) locks it again.
  useEffect(() => {
    if (route.name !== 'parent') setUnlocked(false);
  }, [route.name]);

  const leaveParent = () => navigate({ name: 'home' });

  let screen;
  if (route.name === 'activity') {
    screen = <ActivityHost id={route.id} />;
  } else if (route.name === 'parent' && unlocked) {
    screen = (
      <ParentZone
        page={route.page}
        arg={route.arg}
        onExit={leaveParent}
        onChangePin={() => setGate('change-pin')}
        updates={updates}
      />
    );
  } else {
    screen = <Launcher onParent={() => setGate('open')} />;
  }

  return (
    <>
      {screen}
      {gate && (
        <ParentGate
          key={gate}
          onCancel={() => setGate(null)}
          onUnlock={() => {
            setGate(null);
            setUnlocked(true);
            navigate({ name: 'parent' });
          }}
          // Already unlocked when changing the PIN, so go straight to choosing a new one.
          mode={gate === 'change-pin' ? 'create' : 'auto'}
        />
      )}
    </>
  );
}
