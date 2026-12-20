import { Link } from 'react-router-dom';

export const source = 'https://github.com/nishanadhkl/styletry-hci';

export default function Project() {
  return <article className="reading study project">
    <span className="eyebrow">Project notes · Nishana Dhakal</span>
    <h1>How StyleTry works</h1>
    <p className="intro">Can shoppers understand what happens to their images before deciding whether to use a camera?</p>
    <p>I developed StyleTry from my undergraduate shopping project to explore human–computer interaction, computer vision and usable security. I built the preview controls, connected a pretrained pose model to a clothing overlay and designed two versions of the camera notice.</p>
    <div className="switches">
      <Link to="/try/blackTop">Try the fitting room →</Link>
      <a href={source}>View source code ↗</a>
    </div>
    <h2>Inside the browser</h2>
    <p>Choose a path below the diagram to try it. The site host delivers code, model files and garment images. The preview runs on your device.</p>
    <figure className="paths">
      <figcaption>From input to preview</figcaption>
      <div>
        <section><h3>Quick Preview</h3><p>Bundled mannequin</p>
          <span aria-hidden="true">↓</span><p>Preset garment position</p></section>
        <section><h3>Photo or video</h3><p>Sample or chosen image, or camera after permission</p>
          <span aria-hidden="true">↓</span><p>MediaPipe estimates shoulder and hip positions</p></section>
      </div>
      <strong>Canvas draws the garment over the image</strong>
      <small>Manual controls let you adjust the overlay. No shopping server receives the preview.</small>
    </figure>
    <div className="switches"><Link to="/shop">Choose a mannequin outfit</Link><Link to="/try/jacket">Try the jacket with a sample</Link></div>
    <h2>What a score of 100 means</h2>
    <p>With the Black Top, both the Cream Skirt and Berry Skirt earn 60 points for garment type, 10 for a preview image and 5 for an active listing. A predefined color pairing adds 25 points for cream. This explains the difference between 100 and 75. The score cannot estimate size or personal preference.</p>
    <h2>What I tested</h2>
    <dl>
      <dt>Navigation</dt><dd>All 12 garment links opened and reloaded in a fresh Chrome session. I also checked for horizontal overflow at a width of 375 CSS pixels.</dd>
      <dt>Pose detection</dt><dd>The model located shoulders on the bundled mannequin. A single sample cannot establish accuracy across bodies, poses or lighting.</dd>
      <dt>Camera control</dt><dd>Automated tests used simulated video. Hiding the tab ended the active track in a local test. The browser may still remember permission.</dd>
    </dl>
    <p><a href={source + '/blob/hci-privacy-extension/docs/verification.md'}>Read the test conditions and limitations ↗</a></p>
    <h2>What I want to learn next</h2>
    <p>Would people recall more about camera processing and stopping capture if the notice used labeled sections? I designed a two-layout comparison with identical wording. The pilot is proposed. No participant results are available.</p>
    <footer><Link to="/research">Explore the study →</Link><Link to="/privacy">Review the privacy choices →</Link></footer>
  </article>;
}
