import CameraDashboard from './CameraDashboard';
import PreviewDialog from './PreviewNotice';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export default function MediaControls({ mode, status, capture, onChange }) {
  const picker = useRef(null);
  const [notice, setNotice] = useState(null);

  function proceed() {
    setNotice(null);
    if (notice === 'camera') onChange('camera');
    else picker.current.click();
  }

  return (
    <section aria-label="Preview controls" className="media-controls">
      <CameraDashboard capture={capture} />
      <button aria-pressed={mode === 'model'} onClick={() => onChange('model')}>Quick Preview</button>
      {import.meta.env.MODE === 'pages' && mode === 'model' &&
        <button onClick={() => onChange('photo', 'sample')}>Run pose detection on a sample</button>}
      <button aria-haspopup="dialog" onClick={() => {
        if (mode === 'camera') onChange('model');
        setNotice('photo');
      }}>Upload Photo</button>
      <input hidden ref={picker} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Preview photo"
        onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onChange('photo', file);
        }} />
      {mode === 'photo' && <button onClick={() => onChange('model')}>Remove Photo</button>}
      <button className={mode === 'camera' ? 'stop' : undefined}
        aria-haspopup={mode === 'camera' ? undefined : 'dialog'}
        onClick={() => mode === 'camera' ? onChange('model') : setNotice('camera')}>
        {mode === 'camera' ? 'Stop Camera' : 'Live Camera'}
      </button>
      <Link to="/privacy">Privacy Center</Link>
      <p role="status">{mode === 'model' ? 'Mannequin preview · No camera or photo needed' :
        (mode === 'camera' ? 'Live alignment' : 'Photo') + ' · ' + ({
          idle: 'Preparing preview', loading: 'Starting pose detection', detecting: 'Looking for shoulders',
          hips: 'Step back so both hips are visible', hipLock: 'Hips detected',
          done: 'Shoulders detected', error: 'Alignment unavailable. Use the adjustment sliders.'
        })[status]}</p>
      {notice && <PreviewDialog camera={notice === 'camera'}
        onCancel={() => setNotice(null)} onProceed={proceed} />}
    </section>
  );
}
