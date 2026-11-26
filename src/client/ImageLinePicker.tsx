/** Precise two-endpoint line picker with zoom, pan, and a full-screen mode. */
import { Icon } from './ui';
import { ZoomableImagePicker } from './ZoomableImagePicker';

export function ImageLinePicker({ src, u1, v1, u2, v2, onChange, t }: any) {
  if (!src) {
    return <div className="gs-image-empty">
      <Icon.Image size={28} />
      <p>{t('line.noPicture')}</p>
    </div>;
  }
  return <ZoomableImagePicker
    mode="line"
    src={src}
    u1={u1}
    v1={v1}
    u2={u2}
    v2={v2}
    onChange={onChange}
    t={t}
  />;
}
