import { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import bun from '../assets/photos/knots.webp';
import loaf from '../assets/photos/counter.webp';
import money from '../assets/photos/tray.webp';
import near from '../assets/photos/shop-pink.webp';
import seat from '../assets/photos/window.webp';
import RateButton from './RateButton';
import Score from './Score';

const PHOTOS = { bun, seat, loaf, money, near };

// Five bakery windows. The one you point at, tab to or tap opens and shows who does it best.
const HomeWindows = ({ windows, status, retry }) => {
  const [open, setOpen] = useState(windows[0].key);
  return (
    <section className="home-windows wrap" aria-label="Find a bakery by what you want">
      {windows.map(({ key, title, rows, all, none }) => {
        const isOpen = key === open;
        return (
          <div
            key={key}
            className="home-window photo-window on-band on-night"
            data-open={isOpen || undefined}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(key)}
          >
            <img src={PHOTOS[key]} alt="" width={1100} height={1467} fetchPriority={key === windows[0].key ? 'high' : undefined} />
            <div className="home-window-in">
              <h2>
                <button type="button" aria-expanded={isOpen} aria-controls={`window-${key}`} onClick={() => setOpen(key)} onFocus={(e) => e.target.matches(':focus-visible') && setOpen(key)}>{title}</button>
              </h2>
              <div id={`window-${key}`} className="home-window-more" hidden={!isOpen}>
                {status === 'loading' && <div aria-label="Loading scores"><div className="skeleton" /><div className="skeleton" /></div>}
                {status === 'error' && (
                  <>
                    <p>We couldn&apos;t reach the scores just now.</p>
                    <button type="button" className="btn" onClick={retry}>Try again</button>
                  </>
                )}
                {status === 'ready' && rows.length > 0 && (
                  <>
                    <ol>
                      {rows.map((row) => (
                        <li key={row.id}><Link to={row.path}><Score value={row.value} /><strong>{row.name}</strong><span>{row.area}</span></Link></li>
                      ))}
                    </ol>
                    <Link className="home-window-all" to={all.path}>{all.label}</Link>
                  </>
                )}
                {status === 'ready' && rows.length === 0 && (
                  <>
                    <p>{none}</p>
                    <RateButton type="bakery">Rate a bakery</RateButton>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

HomeWindows.propTypes = {
  windows: PropTypes.arrayOf(PropTypes.object).isRequired,
  status: PropTypes.string.isRequired,
  retry: PropTypes.func.isRequired,
};

export default HomeWindows;
