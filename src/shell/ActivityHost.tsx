import { Component, Suspense, lazy, useMemo, type ComponentType, type ReactNode } from 'react';
import { findActivity } from '../apps/registry';
import type { ActivityProps } from '../apps/types';
import { BigButton, IconButton } from '../kit/ui';
import { HomeIcon } from '../kit/ui/icons';
import { usePlayTime } from '../kit/progress';
import { StickerPop } from '../kit/progress/StickerPop';
import { navigate } from './router';

const lazyCache = new Map<string, ComponentType<ActivityProps>>();

/** Runs one activity full-screen, always with a Home button on top. */
export function ActivityHost({ id }: { id: string }) {
  const def = findActivity(id);
  const goHome = () => navigate({ name: 'home' });
  usePlayTime(def?.id);

  const Activity = useMemo(() => {
    if (!def) return null;
    if (!lazyCache.has(def.id)) lazyCache.set(def.id, lazy(def.load));
    return lazyCache.get(def.id)!;
  }, [def]);

  return (
    <div className="host">
      <IconButton label="Home" className="host__home" onClick={goHome}>
        <HomeIcon />
      </IconButton>
      {Activity ? (
        <ErrorBoundary onHome={goHome}>
          <Suspense fallback={<div className="center"><div className="spinner" /></div>}>
            <Activity exit={goHome} />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <Oops onHome={goHome} />
      )}
      <StickerPop />
    </div>
  );
}

function Oops({ onHome }: { onHome: () => void }) {
  return (
    <div className="center">
      <div style={{ fontSize: '5rem' }} aria-hidden>🙈</div>
      <BigButton onClick={onHome}>Back home</BigButton>
    </div>
  );
}

class ErrorBoundary extends Component<{ onHome: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error('Activity crashed', error);
  }
  render() {
    return this.state.failed ? <Oops onHome={this.props.onHome} /> : this.props.children;
  }
}
