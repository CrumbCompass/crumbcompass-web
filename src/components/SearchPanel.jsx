import { useId, useState } from 'react';
import PropTypes from 'prop-types';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useCatalogue } from '../viewmodels/useCatalogue';
import { areaOf, searchCatalogue } from '../models/catalogue';
import { ratingOf } from '../seo/meta';
import PastryArt from './PastryArt';
import Score from './Score';

// Finds pastries, bakeries, streets and neighbourhoods while you type.
const SearchPanel = ({ onNavigate, label = null }) => {
  const id = useId();
  const [query, setQuery] = useState('');
  const { status, catalogue, retry } = useCatalogue();
  const found = searchCatalogue(query, catalogue);
  const total = found.products.length + found.bakeries.length + found.areas.length;
  const typed = query.trim() !== '';
  const navigate = useNavigate();

  const openFirst = (event) => {
    event.preventDefault();
    const [first] = [...found.areas, ...found.products, ...found.bakeries];
    if (!first) return;
    navigate(first.path);
    onNavigate?.();
  };

  return (
    <div className="search-panel">
      <form role="search" onSubmit={openFirst}>
        <label htmlFor={id} className={label ? undefined : 'visually-hidden'}>{label ?? 'Search pastries, bakeries and streets'}</label>
        <div className="search-field">
          <Search size={22} aria-hidden="true" />
          <input
            id={id}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={status === 'ready' && !catalogue.products.length ? 'Juno, Nørrebro' : 'Croissant, Juno, Nørrebro'}
            autoComplete="off"
            enterKeyHint="search"
          />
        </div>
      </form>

      <p className="visually-hidden" role="status">
        {typed && status === 'ready' ? `${total} results` : ''}
      </p>

      {/* tabIndex: Safari doesn't focus a clicked link, and the homepage closes this when focus leaves */}
      <div className="search-found" tabIndex={-1}>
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
              <Link to={area.path} onClick={onNavigate}><span className="found-name"><strong>{area.short}</strong><small>All bakeries here</small></span></Link>
            </li>
          ))}
          {found.products.map((product) => (
            <li key={`p${product.id}`}>
              <Link to={product.path} onClick={onNavigate}>
                <PastryArt art={product.art} size={44} />
                <span className="found-name"><strong>{product.name}</strong><small>{product.bakery?.name}</small></span>
                <Score value={ratingOf(product).value} />
              </Link>
            </li>
          ))}
          {found.bakeries.map((bakery) => (
            <li key={`b${bakery.id}`}>
              <Link to={bakery.path} onClick={onNavigate}>
                <span className="found-name"><strong>{bakery.name}</strong><small>{areaOf(bakery)}</small></span>
                <Score value={ratingOf(bakery).value} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      </div>
    </div>
  );
};

SearchPanel.propTypes = { onNavigate: PropTypes.func, label: PropTypes.string };

export default SearchPanel;
