import { IconButton } from '../kit/ui';
import { BackIcon } from '../kit/ui/icons';
import { navigate, type ParentPage } from '../shell/router';
import { AddPage } from './AddPage';
import { GalleryPage } from './GalleryPage';
import { ImagePage } from './ImagePage';
import { LibraryPage } from './LibraryPage';
import { ParentHome, type UpdateState } from './ParentHome';
import { ProgressPage } from './ProgressPage';
import { BackupPage } from './BackupPage';
import './parent.css';

export type { UpdateState };

const TITLES: Record<ParentPage, string> = {
  home: 'Parent zone',
  library: 'Picture library',
  add: 'Add pictures',
  image: 'Picture & dots',
  gallery: 'Gallery',
  progress: 'Progress',
  backup: 'Backup & restore',
};

/** Grown-up area. Reached only through the ParentGate. */
export function ParentZone({
  page = 'home',
  arg,
  onExit,
  onChangePin,
  updates,
}: {
  page?: ParentPage;
  arg?: string;
  onExit: () => void;
  onChangePin: () => void;
  updates: UpdateState;
}) {
  const back = () => {
    if (page === 'home') onExit();
    else if (page === 'add' || page === 'image') navigate({ name: 'parent', page: 'library' });
    else navigate({ name: 'parent' });
  };

  return (
    <main className="screen parent">
      <header className="parent__bar">
        <IconButton label={page === 'home' ? "Back to the kids' home screen" : 'Back'} onClick={back}>
          <BackIcon />
        </IconButton>
        <h1>{TITLES[page]}</h1>
      </header>
      <div className="scroll">
        {page === 'home' && <ParentHome onChangePin={onChangePin} updates={updates} />}
        {page === 'library' && <LibraryPage />}
        {page === 'add' && <AddPage />}
        {page === 'image' && arg && <ImagePage id={arg} />}
        {page === 'gallery' && <GalleryPage />}
        {page === 'progress' && <ProgressPage />}
        {page === 'backup' && <BackupPage />}
      </div>
    </main>
  );
}
