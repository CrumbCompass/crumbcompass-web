import { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { areaOf } from '../models/catalogue';
import { productPath, ratingOf } from '../seo/meta';
import RateButton from './RateButton';
import Score from './Score';
import { PASTRY_ART } from './pastryPhotos';

const LINES = {
  cardamom: 'Knotted by hand, sticky at the bottom.',
  snegle: 'Cinnamon, butter, too many layers to count.',
  croissant: 'Should leave crumbs on your coat.',
  spandauer: 'Custard in the middle, icing where it lands.',
  sourdough: 'Dark crust, open crumb, gone by Sunday.',
  rye: 'The loaf every Danish lunch stands on.',
};

// The bakery counter: six pastries side by side. The one you point at, tab to or tap
// opens and shows who bakes it best. `pastry` is the one that is open at first.
const readsWithKeyboard = (counter) => counter.querySelector('.counter-more :focus-visible');

const PastryCounter = ({ board, pastry, status, retry, hasProducts }) => {
  const [chosen, setChosen] = useState(null);
  const open = chosen ?? pastry;

  return (
    <section className="counter" aria-label="Choose a pastry">
      {board.map(({ key, name, path, pathName, leaders }) => {
        const isOpen = key === open;
        return (
          <div
            key={key}
            className="counter-tray on-band"
            data-pastry={key}
            data-open={isOpen || undefined}
            // On a phone the tray above closes and pulls this one up, maybe off the screen
            onTransitionEnd={(e) => isOpen && e.target === e.currentTarget && e.propertyName === 'height' && e.currentTarget.scrollIntoView({ block: 'nearest' })}
            onPointerEnter={(e) => e.pointerType === 'mouse' && !readsWithKeyboard(e.currentTarget.parentElement) && setChosen(key)}
          >
            <img src={PASTRY_ART[key]} alt="" width={560} height={560} />
            <div className="counter-in">
              <h2>
                <button type="button" aria-expanded={isOpen} aria-disabled={isOpen || undefined} aria-controls={`counter-${key}`} onClick={() => setChosen(key)} onFocus={(e) => e.target.matches(':focus-visible') && setChosen(key)}><span>{name}</span></button>
              </h2>
              <div id={`counter-${key}`} className="counter-more" hidden={!isOpen}>
                <p>{LINES[key]}</p>
                <div className="counter-tag">
                  {status === 'loading' && <div aria-hidden="true"><div className="skeleton" /><div className="skeleton" /></div>}
                  {status === 'error' && (
                    <>
                      <p>We couldn&apos;t reach the scores just now.</p>
                      <button type="button" className="btn" onClick={retry}>Try again</button>
                    </>
                  )}
                  {status === 'ready' && leaders.length > 0 && (
                    <>
                      <ol>
                        {leaders.map((product) => (
                          <li key={product.id}>
                            <Link to={productPath(product.id)}>
                              <Score value={ratingOf(product).value} /><strong>{product.bakery?.name ?? product.name}</strong><span>{areaOf(product.bakery)}</span>
                            </Link>
                          </li>
                        ))}
                      </ol>
                      <Link className="counter-all" to={path}>{pathName}</Link>
                    </>
                  )}
                  {status === 'ready' && leaders.length === 0 && (
                    <>
                      <p>Nobody has scored one yet. {hasProducts ? 'Yours would be the first.' : 'Start with the bakery you know best.'}</p>
                      {hasProducts ? <RateButton>Rate a {name.toLowerCase()}</RateButton> : <RateButton type="bakery">Rate a bakery</RateButton>}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
      <p className="visually-hidden" role="status">{{ loading: 'Loading scores', error: 'The scores didn\'t load' }[status]}</p>
    </section>
  );
};

PastryCounter.propTypes = {
  board: PropTypes.arrayOf(PropTypes.object).isRequired,
  pastry: PropTypes.string.isRequired,
  status: PropTypes.string.isRequired,
  retry: PropTypes.func.isRequired,
  hasProducts: PropTypes.bool.isRequired,
};

export default PastryCounter;
