import PosePipeline from '../components/PosePipeline';
import { PermissionGuide } from '../components/CameraDashboard';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PreviewDialog from '../components/PreviewNotice';
import './information.css';

const flows = [
  ['Quick Preview', 'A mannequin and garment images', 'Canvas layers catalog images in this tab. No file or camera permission is needed.', 'Leave the fitting room to clear the preview.'],
  ['Upload Photo', 'One photo you choose', 'MediaPipe estimates shoulder and hip positions in browser memory. StyleTry does not send the photo or landmarks to the shopping API.', 'Choose Remove Photo, switch modes or leave. A downloaded copy stays on your device.'],
  ['Live Camera', 'Video frames without sound', 'MediaPipe tracks your position in this tab. StyleTry does not record video or send frames or landmarks to the shopping API.', 'Select Stop Camera, hide this tab, switch modes or leave. Browser permission may remain until you revoke it in site settings.'],
];

export function Privacy() {
  const [mode, setMode] = useState(0);
  const [name, input, processing, control] = flows[mode];
  return (
    <article className="reading study">
      <span className="eyebrow">Your choices</span>
      <h1>Privacy Center</h1>
      <p className="intro">You can try an outfit without a camera, photo or account. Compare the three options before you decide.</p>
      <section className="flow">
        <div className="switches" role="group" aria-label="Compare preview modes">
          {flows.map(([label], index) => <button key={label} aria-pressed={index === mode}
            onClick={() => setMode(index)}>{label}</button>)}
        </div>
        <p className="note">These buttons only change the explanation.</p>
        <div aria-live="polite" aria-atomic="true">
          <h2>{name}</h2>
          <dl>
            <dt>What it uses</dt><dd>{input}</dd>
            <dt>Where it runs</dt><dd>{processing}</dd>
            <dt>How to stop</dt><dd>{control}</dd>
          </dl>
        </div>
      </section>
      <PermissionGuide />
      <PosePipeline />
      {import.meta.env.MODE === 'pages' ? <>
        <h2>What leaves this browser?</h2>
        <p>The host receives normal web requests, including your IP address, for the site, clothing and pose model. The demo has no shopping API, sign-in or analytics. It keeps no preview history. Delete downloaded images separately on shared devices.</p>
        <p>This assumes you trust the delivered code and browser. Extensions and screen recording are outside the demo’s control. A browser may remember camera permission after the video stops.</p>
      </> : <>
      <h2>What does the shop receive?</h2>
      <p>Browsing and searching contact the shop API. The site serves the sample clothing images, fonts and pose software. A product image added from another website can share your IP address with that host.</p>
      <p>If you sign in, your account, cart and orders can be stored in PostgreSQL. Orders include delivery addresses. Checkout sends transaction details to eSewa. A configured email service may receive order notifications.</p>
      <h2>Using a shared computer?</h2>
      <p>Sign out and close the tab. The browser keeps a login token in local storage and may hold pending order details in session storage. Signing out clears your shopper login and pending confirmation here. Your account and saved orders remain on the server. Delete downloaded previews separately.</p>
      </>}
      <h2>Does a photo change my recommendations?</h2>
      <p>No. The shortlist uses catalog labels, the selected product and mannequin choice. The score uses clothing categories, color rules, preview images and active listings. It cannot tell which size to buy.</p>
      <footer><Link to="/shop">Explore the collection →</Link><Link to="/research">Research proposal →</Link></footer>
    </article>
  );
}

export function Research() {
  return (
    <article className="reading study">
      <span className="eyebrow">StyleTry-HCI · Proposed pilot</span>
      <h1>Research proposal</h1>
      <p className="intro">Does the layout of a camera notice change what people understand and what they choose to do?</p>
      <p>Proposed study · No participant results. This demonstration uses a sample mannequin and collects no answers.</p>
      <section className="flow">
        <span className="eyebrow">Interactive demonstration</span>
        <h2>One notice, two layouts</h2>
        <p>Condition A presents a paragraph. Condition B organizes the same text into a privacy label. The wording and controls stay the same. The practice screen uses a mannequin and never requests camera access.</p>
        <div className="switches">
          <Link to="/research/practice?order=AB">Paragraph first →</Link>
          <Link to="/research/practice?order=BA">Label first →</Link>
        </div>
      </section>
      <h2>Research questions and measures</h2>
      <dl>
        <dt>RQ1 · Comprehension</dt><dd>Does the label help people explain camera use? Compare correct answers out of four, keeping uncertainty and skipped items distinct.</dd>
        <dt>RQ2 · Agency</dt><dd>Can people decline, start and stop on their own? Compare unassisted completion for each task and perceived control.</dd>
        <dt>RQ3 · Trust</dt><dd>Does presentation change reported trust or ease of use? Compare each rating alongside comprehension. High trust alone would not establish understanding.</dd>
      </dl>
      <h2>Try the tasks</h2>
      <ol>
        <li>Open Live Camera with Enter. Read the notice, then decline with Escape.</li>
        <li>With the notice closed, consider the questions below. No answers are submitted.</li>
        <li>Reopen the notice, start the simulation and stop it. Check the status, then switch layouts.</li>
      </ol>
      <details className="technical">
        <summary>Example questions and scoring guide</summary>
        <p>Where is video processed? Does the shop receive frames? Does StyleTry save a recording? How could you end capture?</p>
        <p>One point each for identifying browser processing, no frame transfer to the shop, no recording and a valid stop action. Ask separately what might happen to pose points and browser permission.</p>
        <p>Rate each from 1 (not at all) to 5 (very much). How much control did you feel? How easy were the controls to use? How much would you trust the shop to handle video as described?</p>
        <p>These are example items, not a validated scale. They are shown for discussion only.</p>
      </details>
      <h2>Proposed method</h2>
      <p>Before recruitment I would seek ethics review, then obtain informed consent. I’d invite 6–8 adults to 15-minute sessions using only simulated video. Alternate AB and BA order, keeping device, tasks, wording and controls constant. Participants could skip any question or withdraw.</p>
      <p>Compare paired scores, completion counts and rating distributions descriptively. Check first exposures separately for practice effects. A small pilot could guide revisions but could not establish a general advantage for either design.</p>
      <h2>What is still unknown?</h2>
      <p>Browser checks can verify behavior. They cannot establish whether the notices make sense to shoppers or whether the preview works equally well across bodies, clothing and lighting.</p>
      <footer><Link to="/privacy">Explore the Privacy Center →</Link></footer>
    </article>
  );
}

export function NoticePractice() {
  const [params] = useSearchParams();
  const order = params.get('order') === 'BA' ? 'BA' : 'AB';
  return <Comparison key={order} order={order} />;
}

function Comparison({ order }) {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState('ready');
  const [notice, setNotice] = useState(false);
  const heading = useRef(null);
  const running = phase === 'running';
  const next = step === 0 ? 'Next layout' : 'Finish comparison';

  useEffect(() => {
    function stopIfHidden() {
      if (document.hidden) setPhase(current => current === 'running' ? 'hidden' : current);
    }
    document.addEventListener('visibilitychange', stopIfHidden);
    return () => document.removeEventListener('visibilitychange', stopIfHidden);
  }, []);

  function advance() {
    setPhase('ready');
    setStep((step + 1) % 3);
  }

  useEffect(() => {
    heading.current.focus();
  }, [step]);

  if (step === 2) return (
    <article className="reading study practice">
      <span className="eyebrow">End of simulation</span>
      <h1 tabIndex={-1} ref={heading}>What changed between notices?</h1>
      <p>Both notices used the same words and controls. A put everything in one paragraph. B grouped the information under six headings.</p>
      <section className="flow">
        <h2>Which layout made it easier to find an answer?</h2>
        <p>Think about how you would stop the camera and whether the browser could remember your permission afterward.</p>
        <details className="technical">
          <summary>Check the distinction</summary>
          <p>Stop Camera ends the fitting room’s video stream. Your browser may still allow future access. You can change that in the site permissions.</p>
        </details>
      </section>
      <p>The proposed study asks whether layout affects what people remember, how easily they control a preview and how much they trust the explanation. There are no participant results yet.</p>
      <p className="note">This simulation used no webcam and recorded no responses.</p>
      <div className="switches">
        <Link to="/research">Read the proposed study →</Link>
        <button onClick={advance}>Restart comparison</button>
      </div>
      <footer><Link to="/privacy">Trace the data flow</Link><Link to="/">Back to home</Link></footer>
    </article>
  );

  const instructions = {
    ready: 'Select Live Camera to read the notice. Try declining with Cancel or the Escape key.',
    declined: 'You declined. Open Live Camera again and choose Start Camera to try the sample, or continue without starting.',
    running: 'Select Stop Camera to enable “' + next + '”.',
    stopped: 'Select “' + next + '” to continue, or open Live Camera to review the notice.',
    hidden: 'The simulation stopped when you left this tab. Select “' + next + '” to continue.',
  };

  return (
    <article className="reading study practice">
      <span className="eyebrow">Practice {step + 1} of 2 · Condition {order[step]} · Simulation</span>
      <h1 tabIndex={-1} ref={heading}>Camera preview</h1>
      <p>Compare two notices. Your webcam stays off and no responses are recorded.</p>
      <div className="sample">
        {running ? <img src={import.meta.env.BASE_URL + 'models/male.png'} alt="Sample mannequin standing in for a video feed" /> : <span>Preview off</span>}
      </div>
      <div className="practice-guide" role="status" aria-atomic="true">
        <strong>Condition {order[step]} · {running ? 'Simulation active' : 'Simulation stopped'}</strong>
        <p>{instructions[phase]}</p>
      </div>
      <div className="media-controls">
        <button className={running ? 'stop' : phase === 'ready' || phase === 'declined' ? 'proceed' : ''}
          aria-haspopup={running ? undefined : 'dialog'}
          onClick={() => running ? setPhase('stopped') : setNotice(true)}>
          {running ? 'Stop Camera' : 'Live Camera'}
        </button>
        <button className={phase === 'stopped' || phase === 'hidden' ? 'proceed' : ''}
          disabled={running || phase === 'ready'} onClick={advance}>{next}</button>
        {notice && <PreviewDialog simulation camera grouped={order[step] === 'B'}
          onCancel={() => { setNotice(false); setPhase('declined'); }}
          onProceed={() => { setNotice(false); setPhase('running'); }} />}
      </div>
      <footer><Link to="/research">Exit practice</Link></footer>
    </article>
  );
}
