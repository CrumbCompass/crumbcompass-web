/* Direction: Bakery counter.
   THESIS          You point at what you want. Then you hear who bakes it best.
   OWN-WORLD       The glass counter of a Copenhagen bakery: white tiles, trays in flat colours, price tags.
   STORY           Point at a pastry, see its scores, look at the bakeries, score what you ate.
   FIRST VIEWPORT  One sentence and six trays, one of them open.
   FORM            Flat colour per pastry, big cut-outs, heavy display type, white price tags. */
import { Link } from 'react-router-dom';
import counterPhoto from '../assets/photos/counter.webp';
import BakeryRows, { BakeryRowsLoading } from '../components/BakeryRows';
import PastryCounter from '../components/PastryCounter';
import RateButton from '../components/RateButton';
import SearchPanel from '../components/SearchPanel';
import { PASTRY_ART } from '../components/pastryPhotos';
import { staticPageMeta } from '../seo/meta';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { useHomeViewModel } from '../viewmodels/useHomeViewModel';

const HomePage = () => {
  useDocumentMeta(staticPageMeta('/'));
  const { status, retry, board, pastry, bakeries, bakeryCount, isRated, hasProducts } = useHomeViewModel();

  return (
    <>
      <div className="home-head wrap">
        <h1>Point at what you want.</h1>
        <p>We show you which Copenhagen bakery makes it best, scored from 1 to 10 by people who ate it.</p>
      </div>
      <PastryCounter board={board} pastry={pastry} status={status} retry={retry} hasProducts={hasProducts} />

      <section className="home-shops wrap section" aria-labelledby="home-shops">
        <div>
          <h2 id="home-shops">{status === 'ready' && !isRated ? 'Which one do you queue for?' : 'Top of the queue right now'}</h2>
          <SearchPanel />
          <img src={counterPhoto} alt="Loaves and pastries behind the glass of a bakery counter" width={1600} height={1200} loading="lazy" />
        </div>
        <div>
          {status === 'loading' && <BakeryRowsLoading />}
          {status === 'error' && (
            <div className="empty">
              <h3>The bakeries didn&apos;t load</h3>
              <button type="button" className="btn" onClick={retry}>Try again</button>
            </div>
          )}
          {bakeries.length > 0 && (
            <>
              <BakeryRows bakeries={bakeries} as="h3" />
              <Link className="btn btn-secondary home-all" to="/bakery-rankings">
                {bakeryCount > bakeries.length ? `See all ${bakeryCount} bakeries` : 'Filter by neighbourhood and score'}
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="home-rate on-band" data-pastry="raspberry" aria-labelledby="home-rate">
        <div className="wrap">
          <div>
            <h2 id="home-rate">Ate something great?</h2>
            <p>{hasProducts ? 'Score the pastry, not only the shop.' : 'Give the bakery a score from 1 to 10.'} It takes less time than the queue did.</p>
            {hasProducts ? <RateButton /> : <RateButton type="bakery">Rate a bakery</RateButton>}
          </div>
          <img src={PASTRY_ART.snegle} alt="" width={808} height={756} loading="lazy" />
        </div>
      </section>
    </>
  );
};

export default HomePage;
