import { Link } from 'react-router-dom';
import Collection from '../components/Collection';

export default function Home() {
  return (
    <div className="store">
      <section className="lookbook">
        <div>
          <span className="eyebrow">Virtual fitting room · Privacy research</span>
          <h1>What does the<br />camera see?</h1>
          <p>Compare two camera notices in a simulation, or try clothing on a mannequin. Neither activity needs a webcam.</p>
          <Link className="browse" to="/research/practice?order=AB">Compare privacy notices <span aria-hidden="true">→</span></Link>
          <Link className="about" to="/shop">Shop the collection</Link>
        </div>
        <div className="spread" aria-hidden="true">
          <img src="/models/umbrella.png" alt="" />
          <img src="/models/frock.png" alt="" />
          <img src="/models/maroonSkirt.png" alt="" />
        </div>
      </section>
      <Collection title="New arrivals" category="new" featured />
      <aside className="study-link"><Link to="/shop/women">Shop women →</Link>
        <Link to="/shop/men">Shop men →</Link><Link to="/shop/sale">Browse sale →</Link>
        <Link to="/privacy">How previews work →</Link><Link to="/research">Explore the research →</Link></aside>
    </div>
  );
}
