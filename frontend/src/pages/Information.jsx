import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PreviewNotice from '../components/PreviewNotice';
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
      <p className="intro">Can shoppers tell what happens to their camera feed before they decide to share it?</p>
      <p>Shoppers can preview clothing on a mannequin or use their own image. The design challenge is to make that choice understandable at the moment someone reaches for the camera.</p>
      <section className="flow">
        <span className="eyebrow">Interactive demonstration</span>
        <h2>One notice, two layouts</h2>
        <p>Compare a single paragraph with labeled sections. The wording and controls stay the same. The practice screen uses a mannequin and never requests camera access.</p>
        <div className="switches">
          <Link to="/research/practice?order=AB">Paragraph first →</Link>
          <Link to="/research/practice?order=BA">Sections first →</Link>
        </div>
      </section>
      <h2>What would we measure?</h2>
      <dl>
        <dt>Understanding</dt><dd>After each notice, ask where frames are processed, whether the shop receives or saves them, and how to stop the preview.</dd>
        <dt>Control</dt><dd>Observe whether shoppers can decline, start and stop a simulated preview using a keyboard. Ask how much control they felt.</dd>
        <dt>Trust</dt><dd>Show two outfit suggestions. Ask what a score of 100 means and whether it predicts size. Record confidence separately from understanding.</dd>
      </dl>
      <h2>Proposed method</h2>
      <p>After institutional review and informed consent, invite 6–8 adults for individual 15-minute sessions. Alternate the starting layout. Compare responses within each person and check whether the second attempt benefits from practice.</p>
      <p>Participants can skip tasks or withdraw. Use a sample catalog and simulated video. Keep any approved notes outside the app. No participant responses are collected automatically.</p>
      <h2>What is still unknown?</h2>
      <p>No participant findings are available. Browser checks can verify behavior. They cannot establish whether the notices make sense to shoppers or whether the preview works equally well across bodies, clothing and lighting.</p>
      <footer><Link to="/privacy">Explore the Privacy Center →</Link></footer>
    </article>
  );
}

export function NoticePractice() {
  const [params] = useSearchParams();
  const order = params.get('order') === 'BA' ? 'BA' : 'AB';
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const dialog = useRef(null);
  const control = useRef(null);

  useEffect(() => {
    function stopIfHidden() {
      if (document.hidden) setRunning(false);
    }
    document.addEventListener('visibilitychange', stopIfHidden);
    return () => document.removeEventListener('visibilitychange', stopIfHidden);
  }, []);

  function advance() {
    setStep(1 - step);
    control.current.focus();
  }

  return (
    <article className="reading study practice">
      <span className="eyebrow">Practice {step + 1} of 2 · Simulation</span>
      <h1>Camera preview</h1>
      <p>No webcam is used. These controls simulate the fitting room with a sample image. This page does not save your choices.</p>
      <div className="sample">
        {running ? <img src={import.meta.env.BASE_URL + 'models/female.png'} alt="Sample mannequin standing in for a video feed" /> : <span>Preview off</span>}
      </div>
      <div className="media-controls">
        <button ref={control} className={running ? 'stop' : 'proceed'}
          aria-haspopup={running ? undefined : 'dialog'}
          onClick={() => running ? setRunning(false) : dialog.current.showModal()}>
          {running ? 'Stop Camera' : 'Live Camera'}
        </button>
        <button disabled={running} onClick={advance}>{step === 0 ? 'Next layout' : 'Restart comparison'}</button>
        <p role="status">Layout {step + 1} of 2 · {running ? 'Simulation active' : 'Simulation stopped'}</p>
        <dialog ref={dialog} aria-labelledby="practice-heading" aria-describedby="media-explanation">
          <h2 id="practice-heading">Use your camera?</h2>
          <PreviewNotice camera grouped={order[step] === 'B'} />
          <button onClick={() => dialog.current.close()}>Cancel</button>{' '}
          <button className="proceed" onClick={() => { dialog.current.close(); setRunning(true); }}>Start Camera</button>
        </dialog>
      </div>
      <footer><Link to="/research">Exit practice</Link></footer>
    </article>
  );
}
