import { useState } from 'react';

const steps = [
  ['Input', 'A photo or silent video frame', 'A selected photo is decoded for the canvas. Live video supplies a succession of frames. Quick Preview skips detection and uses preset positions.'],
  ['Pose', 'Estimated body landmarks', 'MediaPipe Pose estimates locations on the body. The four dots illustrate shoulders and hips. The fitting room uses a visible pair, depending on the garment.'],
  ['Placement', 'From points to a garment', 'The midpoint anchors the garment. The distance between the points guides its width. Live mode also follows tilt. Cropping or an arm across the body can disrupt alignment.'],
  ['Preview', 'A two-dimensional overlay', 'Canvas draws a garment over the image. It does not measure your body, simulate fabric or predict your size. A downloaded still image remains outside the preview.'],
];

export default function PosePipeline() {
  const [stage, setStage] = useState(0);
  const [, title, description] = steps[stage];
  return <section className="pipeline" aria-label="Pose processing example">
    <h2>From pixels to placement</h2>
    <p>Step through an illustration. No camera or model runs in this diagram.</p>
    <div className="switches" role="group" aria-label="Processing stage">
      {steps.map(([label], i) => <button key={label} aria-pressed={i === stage}
        onClick={() => setStage(i)}>{i + 1}. {label}</button>)}
    </div>
    <div className="pipeline-body">
      <svg viewBox="0 0 200 206" aria-hidden="true">
        <rect x="5" y="5" width="190" height="196" rx="15" fill="#eeeaf6" />
        <circle cx="100" cy="37" r="23" fill="#9589ad" />
        <path d="M42 155L57 86Q60 66 100 66T143 86L158 155M86 146L80 185M114 146L120 185" fill="none" stroke="#9589ad" strokeWidth="19" strokeLinecap="round"/>
        <path d="M60 79Q100 46 140 79L125 148H75Z" fill="#9589ad"/>
        {stage === 3 && <path d="M62 68L83 63Q100 88 117 63L138 68L157 102L136 112L129 98L132 146H68L71 98L64 112L43 102Z" fill="#493177"/>}
        {(stage === 1 || stage === 2) && <g stroke="#241641" strokeWidth="3" fill="#ffdf82">
          <path d="M61 79H139L125 146H75Z" fill="none" />
          {[[61,79],[139,79],[75,146],[125,146]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="6"/>)}
          {stage === 2 && <><circle cx="100" cy="79" r="5" fill="white"/><rect x="43" y="63" width="114" height="83" fill="none" strokeDasharray="6 4"/></>}
        </g>}
      </svg>
      <div aria-live="polite" aria-atomic="true"><h3>{title}</h3><p>{description}</p></div>
    </div>
    <p className="note">In the fitting room, frames and pose points are processed in memory. Photo placement guides stay available for adjustments. StyleTry has no preview upload or pose archive. Switching modes clears the preview, without guaranteeing immediate memory erasure.</p>
  </section>;
}
