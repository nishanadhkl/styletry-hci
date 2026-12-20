import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productAPI } from '../services/api';

const money = value => 'Rs ' + Number(value).toLocaleString('en-IN');

export default function Collection({ title, category, query, featured = false }) {
  const [page, setPage] = useState(0);
  const [result, setResult] = useState(null);
  const [retry, setRetry] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setResult(null);
    setFailed(false);
    productAPI.getAll({
      page, size: featured ? 4 : 12, q: query || undefined,
      category: ['men', 'women'].includes(category) ? category : undefined,
      sale: category === 'sale' || undefined, newest: category === 'new' || undefined,
    }).then(({ data }) => {
      if (!cancelled) setResult(data.data ?? data);
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [category, query, page, featured, retry]);

  const Heading = featured ? 'h2' : 'h1';
  const items = result?.content ?? result ?? [];
  return (
    <section className="collection">
      <header>
        <Heading>{title}</Heading>
        {featured ? <Link to="/shop/new">All new arrivals →</Link> :
          result && <span>{result.totalElements ?? items.length} {(result.totalElements ?? items.length) === 1 ? 'piece' : 'pieces'}</span>}
      </header>
      {failed ? <p role="alert">The collection could not load. <button onClick={() => setRetry(retry + 1)}>Try again</button></p>
        : !result ? <p role="status">Loading collection…</p>
        : !items.length ? <p role="status">No pieces found. <Link to="/shop">Browse all products</Link></p>
        : <div className="pieces">
          {items.map(item => (
            <Link className="piece" key={item.id} to={'/product/' + item.id}>
              <div className="piece-art">
                {item.imageUrl ? <img src={item.imageUrl} alt={item.name} loading="lazy" /> : <span>Image unavailable</span>}
                {item.stock === 0 ? <b>Sold out</b> : item.discountPercent > 0 ? <b>{item.discountPercent}% off</b> :
                  item.isNewArrival && <b>New</b>}
              </div>
              <small>{item.category}</small>
              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <footer><strong>{item.discountPercent > 0 && <del>{money(item.price)}</del>}
                {money(item.price * (1 - (item.discountPercent || 0) / 100))}</strong>
                <span>View product →</span></footer>
            </Link>
          ))}
        </div>}
      {!featured && result?.totalPages > 1 && <nav aria-label="Collection pages">
        <button disabled={result.first} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page + 1} of {result.totalPages}</span>
        <button disabled={result.last} onClick={() => setPage(page + 1)}>Next</button>
      </nav>}
    </section>
  );
}
