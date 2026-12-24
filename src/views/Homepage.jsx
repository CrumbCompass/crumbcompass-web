/* Direction: Kaffebordet.
   THESIS          Ask for a pastry, get the bakery. Scores belong to the pastry.
   OWN-WORLD       Blue-and-white Danish porcelain; the plate's rim is a compass rose.
   STORY           Pick a pastry, see who bakes it best, go there, rate it.
   FIRST VIEWPORT  The question, the answer, and one large plate.
   FORM            Cobalt field, ruled white lists, custard for the answer and for what you act on. */
import { Link } from 'react-router-dom';
import Plate from '../components/Plate';
import RateButton from '../components/RateButton';
import Score from '../components/Score';
import SearchPanel from '../components/SearchPanel';
import windowPhoto from '../assets/photos/window.webp';
import { PASTRY_ART } from '../components/pastryPhotos';
import { addressOf, areaOf } from '../models/catalogue';
import { bakeryPath, productPath, ratingOf, staticPageMeta } from '../seo/meta';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { useHomeViewModel } from '../viewmodels/useHomeViewModel';

const reviewText = (count) => `${count} ${count === 1 ? 'review' : 'reviews'}`;

const HomePage = () => {
  useDocumentMeta(staticPageMeta('/'));
  const { status, retry, board, pastry, choosePastry, leaders, bakeries, bakeryCount, hasProducts } = useHomeViewModel();
  const name = pastry.name.toLowerCase();
  const [winner] = leaders;
  // The photo shows the kind of pastry, so the rim never names a bakery
  const rim = winner
    ? `${pastry.name}  ✦  ${ratingOf(winner).value.toFixed(1)} out of 10  ✦  Copenhagen`
    : `${pastry.name}  ✦  Copenhagen`;

  return (
    <>
      <section className="home-hero on-cobalt" aria-labelledby="home-title">
        <div className="home-stage wrap">
          <div className="home-ask">
            <h1 id="home-title">Who bakes the best <span>{name}?</span></h1>
            <div className="home-answer" aria-live="polite">
              {status === 'loading' && (
                <div aria-label="Loading scores"><div className="skeleton" /><div className="skeleton" /></div>
              )}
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
                          <Score value={ratingOf(product).value} />
                          <strong>{product.bakery?.name}</strong>
                          <span>{areaOf(product.bakery)}<br />{reviewText(ratingOf(product).count)}</span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                  <Link className="btn" to={pastry.path}>All {name} scores</Link>
                </>
              )}
              {status === 'ready' && leaders.length === 0 && (
                <>
                  <p>Nobody has scored one yet. {hasProducts ? 'Had a good one lately? Your score is the first.' : 'Start with the bakery you know best.'}</p>
                  {hasProducts ? <RateButton>Rate a {name}</RateButton> : <RateButton type="bakery">Rate a bakery</RateButton>}
                </>
              )}
            </div>
          </div>
          <Plate art={pastry.key} rim={rim} className="home-plate" />
        </div>
        <div className="home-pick" role="group" aria-label="Choose a pastry">
          {board.map((p) => (
            <button key={p.key} type="button" aria-pressed={p.key === pastry.key} onClick={() => choosePastry(p.key)}>
              <img src={PASTRY_ART[p.key]} alt="" width={54} height={54} />
              {p.name}
            </button>
          ))}
        </div>
      </section>

      <section className="section wrap" aria-labelledby="home-bakeries">
        <div className="home-find">
          <h2 id="home-bakeries">Or start with a bakery</h2>
          <SearchPanel />
        </div>
        {status === 'loading' && <div className="home-rows">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" />)}</div>}
        {status === 'error' && <p>The bakery list didn&apos;t load. <button type="button" className="btn-link" onClick={retry}>Try again</button></p>}
        {bakeries.length > 0 && (
          <>
            <ol className="row-list row-list--two home-rows">
              {bakeries.map((bakery) => {
                const { value, count } = ratingOf(bakery);
                return (
                  <li key={bakery.id}>
                    <Link className="row" to={bakeryPath(bakery.name)}>
                      <Score value={value} />
                      <div>
                        <h3>{bakery.name}</h3>
                        <p>{[addressOf(bakery), areaOf(bakery)].filter(Boolean).join(', ')}</p>
                        {(bakery.best || count > 0) && (
                          <p>{[bakery.best && `Best rated: ${bakery.best.name.toLowerCase()}`, count > 0 && reviewText(count)].filter(Boolean).join('. ')}</p>
                        )}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ol>
            <Link className="btn btn-secondary" to="/bakery-rankings">
              {bakeryCount > bakeries.length ? `See all ${bakeryCount} bakeries` : 'Browse by neighbourhood'}
            </Link>
          </>
        )}
      </section>

      <section className="home-rate" aria-labelledby="home-rate">
        <img src={windowPhoto} alt="A cinnamon swirl, a cream bun and black coffee on a white windowsill" width={1100} height={1467} loading="lazy" />
        <div>
          <h2 id="home-rate">Had a good one this morning?</h2>
          <p>Give it a score from 1 to 10. That is how the next person finds it.</p>
          {hasProducts ? <RateButton /> : <RateButton type="bakery">Rate a bakery</RateButton>}
        </div>
      </section>
    </>
  );
};

export default HomePage;
