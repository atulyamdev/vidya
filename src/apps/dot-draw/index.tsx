import { useMemo, useState } from 'react';
import type { ActivityProps } from '../types';
import { dotSettings, type LibraryImage } from '../../kit/library';
import { PicturePicker } from '../../kit/library/PicturePicker';
import { PaintStudio } from '../../kit/canvas/PaintStudio';
import { dotLayer, useDotPicture } from '../../kit/vision';

/** Dot & Draw: pick a picture, join the dots, colour it in. */
export default function DotDraw(_: ActivityProps) {
  const [picked, setPicked] = useState<LibraryImage | null>(null);
  if (picked) return <DotDrawScreen key={picked.id} image={picked} onPictures={() => setPicked(null)} />;
  return <PicturePicker title="Pick a picture" emoji="✏️" onPick={setPicked} />;
}

function DotDrawScreen({ image, onPictures }: { image: LibraryImage; onPictures: () => void }) {
  const settings = useMemo(() => dotSettings(image), [image]);
  const { pic, error } = useDotPicture(image, settings);
  // Light dots *under* the paint: colouring over them makes them disappear.
  const underlay = useMemo(() => (pic ? dotLayer(pic, settings.guide) : undefined), [pic, settings.guide]);

  return (
    <PaintStudio
      activityId="dot-draw"
      workKey={image.id}
      title={image.title}
      imageId={image.id}
      aspect={pic?.aspect}
      underlay={underlay}
      error={error}
      onPictures={onPictures}
    />
  );
}
