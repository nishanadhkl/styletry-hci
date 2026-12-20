import { Link } from 'react-router-dom';
import Collection from '../components/Collection';

export default function Home() {
  return (
    <div className="store">
      <section className="lookbook">
        <div>
          <span className="eyebrow">The virtual fitting room</span>
          <h1>Try the look.<br />Choose your view.</h1>
          <p>Pick a piece and see it on a mannequin. Switch to your own photo or camera only when you choose.</p>
          <Link className="browse" to="/shop">Shop the collection <span aria-hidden="true">→</span></Link>
          <Link className="about" to="/privacy">How previews work</Link>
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
        <Link to="/research">Explore the research →</Link></aside>
    </div>
  );
}
