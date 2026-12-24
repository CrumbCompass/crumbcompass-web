import BakeryAreas from '../components/BakeryAreas';
import BakeryRows, { BakeryRowsLoading } from '../components/BakeryRows';
import PageHead from '../components/PageHead';
import RateButton from '../components/RateButton';
import { BAKERY_SORTS } from '../models/BakeryList';
import { staticPageMeta } from '../seo/meta';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { useBakeryRankingsViewModel } from '../viewmodels/useBakeryRankingsViewModel';

const BakeryRankings = () => {
  useDocumentMeta(staticPageMeta('/bakery-rankings'));
  const { status, retry, bakeries, unrated, total, top, areas, area, sort, chooseArea, chooseSort } = useBakeryRankingsViewModel();

  return (
    <>
      <PageHead title="Best bakeries in Copenhagen" plate={{ art: top ? top.art : 'cardamom', rim: `${top?.name ?? 'Bakeries'}  ✦  Copenhagen` }}>
        <p>{unrated ? 'No scores yet. The first bakery you rate goes to the top.' : 'Scored from 1 to 10 by the people who eat there.'}</p>
      </PageHead>

      <div className="wrap section--tight">
        {status === 'loading' && <BakeryRowsLoading />}
        {status === 'error' && (
          <div className="empty" role="alert">
            <h2>The bakeries didn&apos;t load</h2>
            <p>We couldn&apos;t reach the list just now.</p>
            <button type="button" className="btn" onClick={retry}>Try again</button>
          </div>
        )}
        {status === 'ready' && total === 0 && (
          <div className="empty">
            <h2>No bakeries yet</h2>
            <p>The list is empty. Come back soon.</p>
          </div>
        )}
        {status === 'ready' && total > 0 && (
          <>
            <div className="bakery-tools">
              <div className="chips" role="group" aria-label="Neighbourhood">
                <button type="button" className="chip" aria-pressed={!area} onClick={() => chooseArea(null)}>All</button>
                {areas.map(({ slug, name }) => (
                  <button key={slug} type="button" className="chip" aria-pressed={slug === area?.slug} onClick={() => chooseArea(slug)}>{name}</button>
                ))}
              </div>
              {!unrated && (
                <label className="bakery-sort">
                  Sort by
                  <select value={sort} onChange={(e) => chooseSort(e.target.value)}>
                    {BAKERY_SORTS.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
                  </select>
                </label>
              )}
            </div>
            <p className="bakery-count" role="status">
              {bakeries.length} {bakeries.length === 1 ? 'bakery' : 'bakeries'}{area && ` in ${area.name}`}
            </p>
            {bakeries.length > 0 ? (
              <BakeryRows bakeries={bakeries} />
            ) : (
              <div className="empty">
                <h2>Nothing in {area.name} yet</h2>
                <p>Try another neighbourhood, or see them all.</p>
                <button type="button" className="btn" onClick={() => chooseArea(null)}>Show all bakeries</button>
              </div>
            )}
            <div className="bakery-after">
              <BakeryAreas title="By neighbourhood" areas={areas} />
              <div>
                <h2>Know one of these?</h2>
                <p>Your score helps the next person choose.</p>
                <RateButton type="bakery">Rate a bakery</RateButton>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default BakeryRankings;
