import Project, { source } from './Project';
import { useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Link, NavLink, useLocation, useParams, Navigate } from 'react-router-dom';
import { Privacy, Research, NoticePractice } from './pages/Information';
import FittingRoom from './pages/FittingRoom';
import samples from './samples.json';
import './showcase.css';

const products = samples.map(([name, color, file, category, price], index) => {
  const id = file.replaceAll(' ', '-');
  const imageUrl = import.meta.env.BASE_URL + 'models/' + file + '.png';
  const variants = ['S', 'M', 'L'].map((size, i) => ({
    id: index * 3 + i + 1, size, color, price, imageUrl, active: true, stockQuantity: 1,
  }));
  return { id, name, category, imageUrl, variants, active: true };
});
const catalog = { getAll: async () => ({ data: products }) };

function Room() {
  const { id } = useParams();
  const product = products.find(item => item.id === id);
  if (!product) return <Navigate replace to="/shop" />;
  return <FittingRoom key={id} product={product} variant={product.variants[1]} productAPI={catalog} />;
}

function Intro() {
  return <div className="store">
    <section className="lookbook">
      <div>
        <span className="eyebrow">Research prototype · Nishana Dhakal</span>
        <h1>What does a camera permission tell you?</h1>
        <p>Compare a paragraph with a privacy label, then trace how a virtual fitting room turns a picture into body landmarks. Start with a mannequin, no camera needed.</p>
        <Link className="browse" to="/research/practice?order=AB">Compare privacy notices →</Link>
        <Link className="about" to="/try/blackTop">Try an outfit</Link>
      </div>
      <div className="spread" aria-hidden="true">
        {['umbrella','frock','maroonSkirt'].map(id =>
          <img key={id} src={products.find(item => item.id === id).imageUrl} alt="" />)}
      </div>
    </section>
    <aside className="byline">
      <Link to="/project">My contributions, architecture and tests →</Link>
      <a href={source}>View source on GitHub ↗</a>
    </aside>
    <section className="questions">
      <article><span className="eyebrow">Human–computer interaction</span>
        <h2>Can I say no?</h2><p>Compare identical wording in two layouts. Decline with Escape, then start and stop a simulated preview without a webcam.</p>
        <Link to="/research">Read the proposed study →</Link></article>
      <article><span className="eyebrow">Computer vision</span>
        <h2>What does the model infer?</h2><p>MediaPipe estimates body landmarks. A flat overlay follows them. Separate color and category rules rank outfits. Neither predicts fit.</p>
        <Link to="/try/jacket">Explore the jacket →</Link></article>
      <article><span className="eyebrow">Usable security</span>
        <h2>Where do frames go?</h2><p>Compare the data each mode uses. In live mode, hiding the tab ends capture. Browser permission can outlast a session.</p>
        <Link to="/privacy">Trace the data flow →</Link></article>
    </section>
    <Gallery />
  </div>;
}

function Gallery() {
  return <section className="collection">
    <header><h2>Choose a garment</h2><span>12 samples · No account required</span></header>
    <div className="pieces">{products.map(item =>
      <Link key={item.id} to={'/try/' + item.id} className="piece">
        <div className="piece-art"><img src={item.imageUrl} alt="" loading="lazy" /></div>
        <h3>{item.name} →</h3>
      </Link>)}</div>
  </section>;
}

function Site() {
  const { pathname, search } = useLocation();
  const main = useRef(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    main.current.focus({ preventScroll: true });
  }, [pathname, search]);
  return <>
    {pathname !== '/research/practice' && <nav className="lab-nav" aria-label="Prototype">
      <NavLink to="/">StyleTry · HCI</NavLink>
      <NavLink to="/project">Project</NavLink>
      <NavLink to="/shop">Garments</NavLink>
      <NavLink to="/research">Research</NavLink>
      <NavLink to="/privacy">Privacy</NavLink>
    </nav>}
    <main ref={main} tabIndex={-1} className="app-main">
      <Routes>
        <Route path="/" element={<Intro />} />
        <Route path="/project" element={<Project />} />
        <Route path="/shop" element={<div className="store"><Gallery /></div>} />
        <Route path="/try/:id" element={<Room />} />
        <Route path="/research" element={<Research />} />
        <Route path="/research/practice" element={<NoticePractice />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<Navigate replace to="/" />} />
      </Routes>
    </main>
    <footer className="lab-footer">StyleTry-HCI · Educational demo · <a href={import.meta.env.BASE_URL + 'licenses.txt'}>Software credits</a></footer>
  </>;
}

export default function Showcase() {
  return <HashRouter><Site /></HashRouter>;
}
