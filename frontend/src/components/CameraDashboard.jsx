export function PermissionGuide() {
  return <details className="technical">
    <summary>How to change camera permission</summary>
    <p>Stop Camera ends this preview’s capture. Your browser may allow the next session without asking again. To block future access, stop the preview and change the permission for this site.</p>
    <ul>
      <li><strong>Chrome or Edge</strong> — Open site controls beside the address, find Camera under permissions and choose Block.</li>
      <li><strong>Firefox</strong> — In Settings → Privacy &amp; Security → Permissions → Camera → Settings, block this site and save changes.</li>
      <li><strong>Safari on Mac</strong> — In Safari → Settings → Websites → Camera, choose Deny for this site.</li>
    </ul>
    <p>On mobile, check the site menu and the browser’s camera permission in device settings. Device settings may affect every site.</p>
  </details>;
}

export default function CameraDashboard({ capture }) {
  const states = {
    off: 'Off', requesting: 'Waiting for access', live: 'Live · video only',
    muted: 'Stream open · video interrupted', denied: 'Off · access denied',
    failed: 'Off · camera or tracking unavailable', ended: 'Off · stream ended',
  };
  return <div className="camera-panel">
    <div>
      <strong role="status" data-capture={capture}>Camera · {states[capture]}</strong>
      <span>Stopping capture may leave browser permission in place.</span>
    </div>
    <PermissionGuide />
  </div>;
}
