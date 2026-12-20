import { useParams, useSearchParams } from 'react-router-dom';
import Collection from '../components/Collection';

const titles = { men: 'Men', women: 'Women', new: 'New arrivals', sale: 'Sale' };

export default function Shop() {
  const { category } = useParams();
  const [params] = useSearchParams();
  const query = params.get('q');
  const title = query ? 'Results for “' + query + '”' : titles[category] || 'All products';
  return <div className="store"><Collection key={title} {...{ title, category, query }} /></div>;
}
