// Bounding boxes on the 400 × 600 mannequin canvas, including each PNG's padding.
const placements = {
  'creamSkirt.png': [156, 225, 196],
  'blackTop.png': [112, 148, 104],
  'pinkTop.png': [110, 122, 123],
  'maroonSkirt.png': [176, 216, 186],
  'navySkirt.png': [180, 247, 162],
  'frock.png': [167, 269, 119],
  'umbrella.png': [229, 315, 106],
  'jumpsuit.png': [223, 448, 97],
  'white tshirt.png': [160, 156, 112],
  'FormalPant.png': [231, 327, 224],
  'malePant.png': [124, 306, 234],
  'jacket.png': [174, 211, 94, 113],
};

export function placement(image) {
  const src = image?.getAttribute('src');
  const prefix = import.meta.env.BASE_URL + 'models/';
  if (!src?.startsWith(prefix)) return null;
  const box = placements[src.slice(prefix.length)];
  if (!box) return null;
  // The mannequin neck sits higher than the shoulder-relative photo anchor.
  const [width, height, y, poseY = y] = box;
  return { width, height, y, poseY };
}

// Estimate placement relative to the shoulder line or hips. Use the same
// garment proportions for photo and live modes, independent of frame size.
export function poseBox(image, type, span) {
  const lower = type === 'bottom' || type === 'skirt';
  const preset = placement(image);
  if (preset) {
    const scale = span / (lower ? 60 : 81);
    return {
      width: preset.width * scale,
      height: preset.height * scale,
      anchor: ((lower ? 267 : 145) - preset.poseY) * scale,
    };
  }
  const width = span * (lower ? 2.8 : type === 'jacket' ? 1.7 : 1.5);
  const height = width * (image?.naturalWidth ? image.naturalHeight / image.naturalWidth : 1.1);
  return { width, height, anchor: 0.1 * height + (lower ? 0.45 * span : 0) };
}

// Retain only the two placement guides while a photo is open.
export function photoGuides(points, width, height) {
  function guide(index) {
    const a = points?.[index], b = points?.[index + 1];
    if (![a, b].every(p => p?.visibility > 0.5 && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1)) return null;
    const span = Math.hypot((a.x - b.x) * width, (a.y - b.y) * height);
    if (span < 1) return null;
    return { x: (a.x + b.x) * width / 2, y: (a.y + b.y) * height / 2, span };
  }
  return { shoulders: guide(11), hips: guide(23) };
}

export function photoFit(guides, type, image) {
  const lower = type === 'bottom' || type === 'skirt';
  const guide = lower ? guides?.hips : guides?.shoulders;
  if (!guide) return null;
  const box = poseBox(image, type, guide.span);
  return {
    pos: { x: Math.round(guide.x - box.width / 2), y: Math.round(guide.y - box.anchor) },
    size: { w: Math.round(box.width), h: Math.round(box.height) },
  };
}
