import { useLayoutEffect, useRef } from 'react';

export default function PreviewDialog({ camera, grouped, simulation, onCancel, onProceed }) {
  const dialog = useRef(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby="media-title" onCancel={onCancel}>
      <h2 id="media-title">{simulation ? 'Camera preview · Simulation' : camera ? 'Use your camera?' : 'Choose a photo?'}</h2>
      <div className="notice-scroll" tabIndex={0} role="region" aria-label="Privacy notice">
        <PreviewNotice camera={camera} grouped={grouped} />
      </div>
      <div className="notice-actions">
        <button onClick={onCancel}>Cancel</button>
        <button className="proceed" onClick={onProceed}>{camera ? 'Start Camera' : 'Choose Photo'}</button>
      </div>
    </dialog>
  );
}

// Both practice conditions and the real dialog render the same words and disclosure.
function PreviewNotice({ camera, grouped = true }) {
  const lines = [
    ['Purpose', camera ? 'Use video without audio to position a garment. Quick Preview works without a camera.'
      : 'Use one photo to position a garment. Quick Preview needs no photo.'],
    ['Processing', 'MediaPipe Pose estimates body points in this browser. Shoulders or hips guide a flat overlay. It cannot predict size.'],
    ['Sharing', 'StyleTry does not send ' + (camera ? 'frames' : 'your photo') +
      ' or points to the shop or other providers. Sites serving images and code receive requests with your IP address.'],
    ['Retention', camera ? 'Frames and points are used in memory during the preview. StyleTry keeps no recording or pose history.'
      : 'The photo and placement guides are used in memory for this preview. Original files and any downloads remain separate.'],
    ['Control', camera ? 'Choose Stop Camera or hide this tab to end capture. Browser permission may remain.'
      : 'Choose Photo opens a file picker. Remove Photo clears the preview.'],
    ['Leaving', 'Switching modes or leaving the fitting room clears the current preview.'],
  ];
  return <>
    <div id="media-explanation" className={'notice-copy' + (grouped ? ' label-grid' : '')}>
      {grouped ? lines.map(([label, text]) => (
        <p key={label}><strong>{label}. </strong><span>{text}</span></p>
      )) : <p>{lines.map(([label, text]) => label + '. ' + text).join(' ')}</p>}
    </div>
    <details className="technical">
      <summary>Technical details</summary>
      <p>StyleTry loads the pose model from the site. It uses the distance between two estimated points to scale a garment on a canvas. {camera
        ? 'Each new frame replaces the previous view. Stop ends this preview’s tracks. Other tabs can still use their own streams.'
        : 'Removing the image releases its temporary file URL. A saved preview is a separate PNG.'}</p>
      <p>Browsers may cache model and garment files. Clearing a preview does not guarantee immediate memory erasure. Local computation does not provide differential privacy.</p>
    </details>
  </>;
}
