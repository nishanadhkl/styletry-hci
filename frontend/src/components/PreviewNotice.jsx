// Keep both proposed layouts and the actual permission prompt in sync.
export default function PreviewNotice({ camera, grouped = true }) {
  const lines = [
    ['Purpose', 'MediaPipe estimates shoulder and hip positions in ' +
      (camera ? 'live video frames' : 'your image') + ' so the browser can place clothing.'],
    ['Processing', 'The preview runs in browser memory. StyleTry sends no photos, frames or pose points to the shopping API. It saves no copy of the preview.'],
    ['Control', camera
      ? 'Start Camera requests video without sound. Stop Camera ends it. Hiding this tab also stops the camera.'
      : 'Remove Photo clears the preview. Any preview you download stays on your device.'],
    ['Leaving', 'Switching modes or leaving the fitting room clears the current preview.'],
  ];
  return (
    <div id="media-explanation" className="notice-copy">
      {grouped ? lines.map(([label, text]) => (
        <p key={label}><strong>{label}. </strong>{text}</p>
      )) : <p>{lines.map(([label, text]) => label + '. ' + text).join(' ')}</p>}
    </div>
  );
}
