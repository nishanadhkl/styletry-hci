import { poseBox } from './garments';
export const defaults = { scale: 100, offset: 0 };

export function LiveAdjustments({ value, onChange }) {
  return (
    <fieldset className="live-adjustments">
      <legend>Adjust live preview</legend>
      <label>Garment size · {value.scale}%
        <input type="range" min="65" max="145" value={value.scale}
          onChange={e => onChange({ ...value, scale: Number(e.target.value) })} />
      </label>
      <label>Vertical position · {value.offset === 0 ? 'Centered' :
        Math.abs(value.offset) + '% ' + (value.offset < 0 ? 'up' : 'down')}
        <input type="range" min="-40" max="40" value={value.offset}
          onChange={e => onChange({ ...value, offset: Number(e.target.value) })} />
      </label>
      <button onClick={() => onChange(defaults)}>Reset live adjustments</button>
    </fieldset>
  );
}

// Draw the feed and landmarks in the same mirrored, native video coordinates.
export function drawLiveFrame(canvas, video, points, image, type, adjustment) {
  const { videoWidth: w, videoHeight: h } = video;
  if (!w || !h) return 'loading';
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, w, h);
  ctx.restore();

  const lower = type === 'bottom' || type === 'skirt';
  const i = lower ? 23 : 11;
  const a = points?.[i], b = points?.[i + 1];
  if (![a, b].every(p => p?.visibility > 0.5 && p.y >= 0 && p.y <= 1)) {
    return lower ? 'hips' : 'detecting';
  }
  if (!image?.naturalWidth) return 'loading';

  const dx = (a.x - b.x) * w, dy = (b.y - a.y) * h;
  const span = Math.hypot(dx, dy);
  const angle = Math.atan2(dy * Math.sign(dx), Math.abs(dx));
  const { width, height, anchor } = poseBox(image, type, span * adjustment.scale / 100);
  ctx.save();
  ctx.translate((1 - (a.x + b.x) / 2) * w, (a.y + b.y) / 2 * h + span * adjustment.offset / 100);
  ctx.rotate(angle);
  ctx.globalAlpha = 0.96;
  ctx.drawImage(image, -width / 2, -anchor, width, height);
  ctx.restore();
  return lower ? 'hipLock' : 'done';
}
