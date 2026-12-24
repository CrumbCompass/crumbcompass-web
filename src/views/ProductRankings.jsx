import { useEffect, useId, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PageHead from '../components/PageHead';
import PastryArt from '../components/PastryArt';
import RateButton from '../components/RateButton';
import Score from '../components/Score';
import { areaOf } from '../models/catalogue';
import { reviewText } from '../models/ProductRanking';
import { productPath, ratingOf, staticPageMeta } from '../seo/meta';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { useProductRankingsViewModel } from '../viewmodels/useProductRankingsViewModel';

const BACK = { to: '/product-categories', label: 'All kinds of pastry' };

// Who leads, in words: the plate only shows the kind and the score.
const Lead = ({ leaders, ranked, isKind }) => {
  if (!leaders.length) return <p>Nobody has scored one here yet.</p>;
  const [first] = leaders;
  const { value, count } = ratingOf(first);
  const score = `${value.toFixed(1)} out of 10`;
  if (leaders.length > 1) return <p>{leaders.length} share first place with {score}.</p>;
  const bakery = first.bakery?.name;
  const name = isKind && bakery ? bakery : [first.name, bakery].filter(Boolean).join(' from ');
  const link = <Link to={productPath(first.id)}>{name}</Link>;
  return ranked.length === 1
    ? <p>{link} has the only score so far: {score}.</p>
    : <p>{link} comes first with {score}, from {reviewText(count)}.</p>;
};

// On the page of one kind the bakery is what differs, so it goes first.
const RankRow = ({ product, isKind, as: Heading = 'h2' }) => {
  const { value, count } = ratingOf(product);
  const bakery = product.bakery?.name;
  const [title, other] = isKind && bakery ? [bakery, product.name] : [product.name, bakery];
  return (
    <li>
      <Link className={`rank-row ${isKind ? '' : 'rank-row--art'}`} to={productPath(product.id)}>
        {product.position && (
          <>
            <span className="rank-position"><span className="visually-hidden">Number </span>{product.position}</span>
            <Score value={value} />
          </>
        )}
        <Heading>{title}</Heading>
        <p className="rank-where">{[other, areaOf(product.bakery)].filter(Boolean).join(', ')}</p>
        {count > 0 && <p className="rank-count">{reviewText(count)}</p>}
        {!isKind && <PastryArt art={product.art} size={72} />}
      </Link>
    </li>
  );
};

const ProductRankings = () => {
  const { pathname } = useLocation();
  useDocumentMeta(staticPageMeta('/product-rankings', pathname));
  const { status, retry, name, place, kind, area, areas, setArea, chips, ranked, unrated, leaders, plate } = useProductRankingsViewModel();
  const areaId = useId();
  const chipsRef = useRef(null);
  const isKind = Boolean(kind);

  // On a phone the chips scroll sideways: keep the chosen one in view
  useEffect(() => {
    const list = chipsRef.current;
    const chosen = list?.querySelector('[aria-current]');
    if (chosen) list.scrollLeft = chosen.offsetLeft - (list.clientWidth - chosen.offsetWidth) / 2;
  }, [pathname, status]);

  if (status === 'missing') {
    return (
      <PageHead title="We don't have that ranking" back={BACK} plate={{}}>
        <p>The link may be old, or the kind was renamed.</p>
      </PageHead>
    );
  }
  if (status === 'error') {
    return (
      <PageHead title="Pastry scores" back={BACK} plate={{}}>
        <p role="alert">We couldn&apos;t reach the scores just now.</p>
        <button type="button" className="btn rank-action" onClick={retry}>Try again</button>
      </PageHead>
    );
  }
  if (status === 'loading') {
    return (
      <>
        <PageHead title="Pastry scores" back={BACK} plate={{}}><p role="status">Getting the scores</p></PageHead>
        <div className="wrap section--tight rank-loading" aria-hidden="true">
          {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" />)}
        </div>
      </>
    );
  }

  const total = ranked.length + unrated.length;
  return (
    <>
      <PageHead title={ranked.length ? `The best ${name.toLowerCase()} in ${place}` : `${name} in ${place}`} back={BACK} plate={plate}>
        <Lead leaders={leaders} ranked={ranked} isKind={isKind} />
      </PageHead>

      <div className="wrap section--tight">
        <div className="rank-filters">
          <nav aria-label="Kind of pastry">
            <ul className="chips" ref={chipsRef}>
              {chips.map((chip) => (
                <li key={chip.path}><Link className="chip" to={chip.path} aria-current={chip.current ? 'page' : undefined}>{chip.name}</Link></li>
              ))}
            </ul>
          </nav>
          {(area || areas.length > 1) && (
            <div className="rank-area">
              <label htmlFor={areaId}>Neighbourhood</label>
              <select id={areaId} value={area?.slug ?? ''} onChange={(e) => setArea(e.target.value)}>
                <option value="">All of Copenhagen</option>
                {areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}
              </select>
            </div>
          )}
        </div>
        <p className="visually-hidden" role="status">{`${total} listed in ${place}`}</p>

        {ranked.length > 0 && (
          <ol className="row-list">
            {ranked.map((product) => <RankRow key={product.id} product={product} isKind={isKind} />)}
          </ol>
        )}

        {unrated.length > 0 && (
          <section className="rank-unrated" aria-labelledby="rank-unrated">
            <h2 id="rank-unrated">Not rated yet</h2>
            <ul className="row-list">
              {unrated.map((product) => <RankRow key={product.id} product={product} isKind={isKind} as="h3" />)}
            </ul>
          </section>
        )}

        {total === 0 && (
          <div className="empty">
            <h2>{area ? `None listed in ${area.short}` : 'None listed yet'}</h2>
            <p>{area ? 'Another neighbourhood may have one.' : 'We don\'t know a bakery that sells this yet. You can already rate the bakeries themselves.'}</p>
            {area
              ? <button type="button" className="btn" onClick={() => setArea('')}>Show all of Copenhagen</button>
              : <RateButton type="bakery">Rate a bakery</RateButton>}
          </div>
        )}

        {total > 0 && (
          <div className="rank-rate">
            <p>Had one of these lately? Your score counts here.</p>
            <RateButton />
          </div>
        )}
      </div>
    </>
  );
};

export default ProductRankings;
