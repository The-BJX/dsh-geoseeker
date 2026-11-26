/** Precise point picker with zoom, pan, and a full-screen mode. */
import { Icon } from './ui';
import { ZoomableImagePicker } from './ZoomableImagePicker';

export function ImagePointPicker({ src, u, v, onChange, t, hint }: any) {
  if (!src) {
    return <div className="gs-image-empty">
      <Icon.Image size={28} />
      <p>{t('frame.noPicture')}</p>
    </div>;
  }
  return <ZoomableImagePicker
    mode="point"
    src={src}
    u={u}
    v={v}
    onChange={onChange}
    t={t}
    hint={hint}
  />;
}
