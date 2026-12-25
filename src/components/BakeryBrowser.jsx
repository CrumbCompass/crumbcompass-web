import { startTransition, useId, useOptimistic } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import BakeryRows, { BakeryRowsLoading } from './BakeryRows';
import { BAKERY_PARTS, BAKERY_SORTS, MIN_SCORES } from '../models/BakeryList';

const ANY = MIN_SCORES[0] - 0.5; // the far left of the slider: no minimum
const count = (n) => `${n} ${n === 1 ? 'bakery' : 'bakeries'}`;

// The bakery list with its filters beside it. `list` is useBakeryRankingsViewModel().
// With `limit` it is the short version on the homepage, with a link to the full one.
const BakeryBrowser = ({ list, title, limit = Infinity }) => {
  const id = useId();
  const { status, retry, bakeries, unrated, total, areas, area, sort, min, chooseArea, chooseSort, chooseMin, clearFilters, query } = list;
  const isShort = limit !== Infinity;
  // The filter lives in the URL, which React updates a moment later. Without this the slider
  // jumps back in between, and fast key presses get lost on a slow phone.
  const [shownMin, showMin] = useOptimistic(min);
  const slideTo = (score) =>
    startTransition(() => {
      showMin(score > ANY ? score : 0);
      chooseMin(score > ANY ? score : null);
    });

  return (
    <section className={`bakery-browser ${isShort ? '' : 'bakery-browser--full'}`} aria-labelledby={`${id}-title`}>
      <div className="bakery-filters">
        <h2 id={`${id}-title`}>{title}</h2>
        {status === 'ready' && total > 0 && (
          <>
            <fieldset>
              <legend>Neighbourhood</legend>
              <div className="chips">
                <button type="button" className="chip" aria-pressed={!area} onClick={() => chooseArea(null)}>All</button>
                {areas.map(({ slug, name }) => (
                  <button key={slug} type="button" className="chip" aria-pressed={slug === area?.slug} onClick={() => chooseArea(slug)}>{name}</button>
                ))}
              </div>
            </fieldset>
            {!unrated && (
              <div className="bakery-min">
                <label htmlFor={`${id}-min`}>Lowest score <output htmlFor={`${id}-min`}>{shownMin ? shownMin.toFixed(1) : 'any'}</output></label>
                <input
                  id={`${id}-min`}
                  type="range"
                  min={ANY}
                  max={MIN_SCORES.at(-1)}
                  step={0.5}
                  value={shownMin || ANY}
                  style={{ '--filled': `${(((shownMin || ANY) - ANY) / (MIN_SCORES.at(-1) - ANY)) * 100}%` }}
                  aria-valuetext={shownMin ? `${shownMin.toFixed(1)} or higher` : 'Any score'}
                  onChange={(e) => slideTo(Number(e.target.value))}
                />
              </div>
            )}
            {!unrated && !isShort && (
              <label className="bakery-sort">
                Sort by
                <select value={sort} onChange={(e) => chooseSort(e.target.value)}>
                  {[...BAKERY_SORTS, ...BAKERY_PARTS].map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
                </select>
              </label>
            )}
          </>
        )}
      </div>

      <div>
        {status === 'loading' && <BakeryRowsLoading />}
        {status === 'error' && (
          <div className="empty" role="alert">
            <h3>The bakeries didn&apos;t load</h3>
            <p>We couldn&apos;t reach the list just now.</p>
            <button type="button" className="btn" onClick={retry}>Try again</button>
          </div>
        )}
        {status === 'ready' && total === 0 && (
          <div className="empty">
            <h3>No bakeries yet</h3>
            <p>The list is empty. Come back soon.</p>
          </div>
        )}
        {status === 'ready' && total > 0 && (
          <>
            <p className="bakery-count" role="status">
              {bakeries.length === total ? count(total) : `${bakeries.length} of ${count(total)}`}{area && ` in ${area.name}`}{min > 0 && `, ${min.toFixed(1)} or higher`}{unrated && ', none rated yet'}
            </p>
            {bakeries.length > 0 ? (
              <BakeryRows bakeries={bakeries.slice(0, limit)} as="h3" />
            ) : (
              <div className="empty">
                <h3>{min > 0 ? 'No bakery fits' : `Nothing in ${area.name} yet`}</h3>
                <p>{min > 0 ? 'Lower the score, or pick another neighbourhood.' : 'Try another neighbourhood, or see them all.'}</p>
                <button type="button" className="btn" onClick={clearFilters}>Show all bakeries</button>
              </div>
            )}
            {bakeries.length > limit && <Link className="btn btn-secondary bakery-all" to={`/bakery-rankings${query}`}>See all {bakeries.length}</Link>}
          </>
        )}
      </div>
    </section>
  );
};

BakeryBrowser.propTypes = {
  list: PropTypes.object.isRequired,
  title: PropTypes.string.isRequired,
  limit: PropTypes.number,
};

export default BakeryBrowser;
