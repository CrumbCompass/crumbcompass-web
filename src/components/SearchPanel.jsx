import { useId, useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useCatalogue } from '../viewmodels/useCatalogue';
import { areaOf, searchCatalogue } from '../models/catalogue';
import { ratingOf } from '../seo/meta';
import PastryArt from './PastryArt';
import Score from './Score';

// Finds pastries, bakeries, streets and neighbourhoods while you type.
const SearchPanel = ({ onNavigate }) => {
  const id = useId();
  const [query, setQuery] = useState('');
  const { status, catalogue, retry } = useCatalogue();
  const found = searchCatalogue(query, catalogue);
  const total = found.products.length + found.bakeries.length + found.areas.length;
  const typed = query.trim() !== '';

  return (
    <div className="search-panel">
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor={id} className="visually-hidden">Search pastries, bakeries and streets</label>
        <div className="search-field">
          <Search size={22} aria-hidden="true" />
          <input
            id={id}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Croissant, Juno, Nørrebro"
            autoComplete="off"
            enterKeyHint="search"
          />
        </div>
      </form>

      <p className="visually-hidden" role="status">
        {typed && status === 'ready' ? `${total} results` : ''}
      </p>

      {typed && status === 'loading' && <p className="search-note">Getting the list…</p>}
      {status === 'error' && (
        <p className="search-note">
          We couldn&apos;t reach the bakery list. <button type="button" className="btn-link" onClick={retry}>Try again</button>
        </p>
      )}
      {typed && status === 'ready' && total === 0 && (
        <p className="search-note">Nothing matches &quot;{query.trim()}&quot;. Try a pastry, a street or a neighbourhood.</p>
      )}

      {typed && total > 0 && (
        <ul className="found-list">
          {found.areas.map((area) => (
            <li key={area.slug}>
              <Link to={area.path} onClick={onNavigate}><strong>{area.short}</strong><span>All bakeries here</span></Link>
            </li>
          ))}
          {found.products.map((product) => (
            <li key={`p${product.id}`}>
              <Link to={product.path} onClick={onNavigate}>
                <PastryArt art={product.art} size={44} />
                <strong>{product.name}</strong>
                <span>{product.bakery?.name}</span>
                <Score value={ratingOf(product).value} />
              </Link>
            </li>
          ))}
          {found.bakeries.map((bakery) => (
            <li key={`b${bakery.id}`}>
              <Link to={bakery.path} onClick={onNavigate}>
                <strong>{bakery.name}</strong>
                <span>{areaOf(bakery)}</span>
                <Score value={ratingOf(bakery).value} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

SearchPanel.propTypes = { onNavigate: PropTypes.func };

export default SearchPanel;
