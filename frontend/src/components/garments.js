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
  'jacket.png': [174, 211, 113],
};

export function placement(image) {
  const src = image?.getAttribute('src');
  if (!src?.startsWith('/models/')) return null;
  const box = placements[src.slice(8)];
  if (!box) return null;
  const [width, height, y] = box;
  return { width, height, y };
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
      anchor: ((lower ? 267 : 145) - preset.y) * scale,
    };
  }
  const width = span * (lower ? 2.8 : type === 'jacket' ? 1.7 : 1.5);
  const height = width * (image?.naturalWidth ? image.naturalHeight / image.naturalWidth : 1.1);
  return { width, height, anchor: 0.1 * height + (lower ? 0.45 * span : 0) };
}
