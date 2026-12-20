import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export default function MediaControls({ mode, status, onChange }) {
  const dialog = useRef(null);
  const picker = useRef(null);
  const [camera, setCamera] = useState(false);

  function explain(isCamera) {
    setCamera(isCamera);
    dialog.current.showModal();
  }

  function proceed() {
    dialog.current.close();
    if (camera) onChange('camera');
    else picker.current.click();
  }

  return (
    <section aria-label="Preview controls" className="media-controls">
      <button aria-pressed={mode === 'model'} onClick={() => onChange('model')}>Quick Preview</button>
      <button aria-haspopup="dialog" onClick={() => explain(false)}>Upload Photo</button>
      <input hidden ref={picker} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Preview photo"
        onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onChange('photo', file);
        }} />
      {mode === 'photo' && <button onClick={() => onChange('model')}>Remove Photo</button>}
      {mode === 'camera'
        ? <button className="stop" onClick={() => onChange('model')}>Stop Camera</button>
        : <button aria-haspopup="dialog" onClick={() => explain(true)}>Live Camera</button>}
      <Link to="/privacy">Privacy Center</Link>
      <p role="status">{mode === 'model' ? 'Mannequin preview · No camera or photo needed' :
        (mode === 'camera' ? 'Camera' : 'Photo') + ' · ' + ({
          idle: 'Preparing preview', loading: 'Starting pose detection', detecting: 'Looking for shoulders',
          hips: 'Step back so both hips are visible', hipLock: 'Hips detected',
          done: 'Shoulders detected', error: 'Alignment unavailable. Use the adjustment sliders.'
        })[status]}</p>
      <dialog ref={dialog} aria-labelledby="media-title" aria-describedby="media-explanation">
        <h2 id="media-title">{camera ? 'Use your camera?' : 'Choose a photo?'}</h2>
        <div id="media-explanation">
          <p>MediaPipe estimates shoulder and hip positions in {camera ? 'live video frames' : 'your image'} so the browser can place the clothing.</p>
          <p>StyleTry keeps this preview in browser memory. It does not save or send your image, video or pose points to the shopping API. The pose software loads from this site.</p>
          <p>{camera ? 'Start Camera requests video without sound. Use Stop Camera to end it.' : 'Remove Photo clears the preview. Downloads you save remain on your device.'} Switching modes or leaving this page also clears the preview.</p>
        </div>
        <button onClick={() => dialog.current.close()}>Cancel</button>{' '}
        <button className="proceed" onClick={proceed}>{camera ? 'Start Camera' : 'Choose Photo'}</button>
      </dialog>
    </section>
  );
}
