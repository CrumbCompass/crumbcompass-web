import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useParams } from 'react-router-dom';
import PageHead from '../components/PageHead';
import PastryArt from '../components/PastryArt';
import RateButton from '../components/RateButton';
import ReviewItem from '../components/ReviewItem';
import ReviewSummary from '../components/ReviewSummary';
import Score from '../components/Score';
import { areaOf, reviewText } from '../models/catalogue';
import { rankingPath } from '../models/ProductRanking';
import { bakeryPath, productPath, ratingOf } from '../seo/meta';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { useProductProfileViewModel } from '../viewmodels/useProductProfileViewModel';

const PAGE = 5;
const BACK = { to: '/product-categories', label: 'All kinds of pastry' };

const ReviewList = ({ reviews, formatDate }) => {
  const [shown, setShown] = useState(PAGE);
  const listRef = useRef(null);

  // The button can disappear, so focus moves to the first review it added
  const showMore = () => {
    flushSync(() => setShown(shown + PAGE));
    const next = listRef.current.children[shown];
    next.tabIndex = -1;
    next.focus({ preventScroll: true });
  };

  return (
    <>
      <ul className="row-list" ref={listRef}>
        {reviews.slice(0, shown).map((r) => (
          <ReviewItem
            key={r.id}
            rating={r.overallRating}
            text={r.review}
            details={[['Taste', r.tasteRating], ['Price', r.priceRating], ['Presentation', r.presentationRating]]}
            meta={[r.username, formatDate(r.created_at)].filter(Boolean).join(', ')}
          />
        ))}
      </ul>
      {reviews.length > shown && (
        <button type="button" className="btn btn-secondary pastry-more" onClick={showMore}>Show more reviews</button>
      )}
    </>
  );
};

const Related = ({ id, title, products, more, byBakery = false }) => (
  <section aria-labelledby={id}>
    <h2 id={id}>{title}</h2>
    <ul className="row-list">
      {products.map((p) => {
        const { value, count } = ratingOf(p);
        const facts = [byBakery && areaOf(p.bakery), count > 0 && reviewText(count)].filter(Boolean);
        return (
          <li key={p.id}>
            <Link className="row" to={productPath(p.id)}>
              <Score value={value} />
              <div>
                <h3>{byBakery ? p.bakery?.name : p.name}</h3>
                {facts.length > 0 && <p>{facts.join(', ')}</p>}
              </div>
              {!byBakery && <PastryArt art={p.art} />}
            </Link>
          </li>
        );
      })}
    </ul>
    <Link className="btn btn-secondary" to={more.to}>{more.label}</Link>
  </section>
);

const ProductProfile = () => {
  const { productId } = useParams();
  const { status, retry, product, reviews, summary, scores, pageMeta, formatDate, category, kind, plate, sameBakery, sameKind } =
    useProductProfileViewModel(productId);
  useDocumentMeta(pageMeta);

  if (status === 'missing') {
    return (
      <PageHead title="We don't have that pastry" plate={{}}>
        <p>It may have left the menu, or the link is wrong.</p>
        <div className="pastry-actions"><Link className="btn" to={BACK.to}>See all pastries</Link></div>
      </PageHead>
    );
  }
  if (status === 'error') {
    return (
      <PageHead title="This pastry didn't load" back={BACK} plate={{}}>
        <p role="alert">We couldn&apos;t reach the scores just now.</p>
        <div className="pastry-actions"><button type="button" className="btn" onClick={retry}>Try again</button></div>
      </PageHead>
    );
  }
  if (status === 'loading') {
    return (
      <>
        <PageHead title="One moment" back={BACK} plate={{}}><p role="status">Getting this pastry</p></PageHead>
        <div className="wrap section--tight pastry-loading" aria-hidden="true">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton" />)}
        </div>
      </>
    );
  }

  const { bakery } = product;
  const kindPath = kind && rankingPath(category.id, kind.id);
  const hasFacts = scores.details.length > 0 || product.imageUrl || product.description;

  return (
    <>
      <PageHead
        title={<span className="pastry-name">{product.name}</span>}
        back={kind ? { to: kindPath, label: `${kind.name} ranking` } : BACK}
        plate={plate}
      >
        {bakery && (
          <p><Link to={bakeryPath(bakery.name)}>{bakery.name}</Link>{areaOf(bakery) && `, ${areaOf(bakery)}`}</p>
        )}
        <p className="pastry-score">
          <Score value={scores.value} large />
          {scores.count > 0 && <span><span aria-hidden="true">out of 10, </span>from {reviewText(scores.count)}</span>}
        </p>
        <div className="pastry-actions"><RateButton item={product}>Rate this pastry</RateButton></div>
      </PageHead>

      <div className={`wrap section pastry-body ${hasFacts ? '' : 'pastry-body--single'}`}>
        {hasFacts && (
          <div className="pastry-facts">
            {scores.details.length > 0 && (
              <>
                <h2>Score by score</h2>
                <dl>
                  {scores.details.map(([label, value]) => (
                    <div key={label}><dt>{label}</dt><dd><Score value={value} /></dd></div>
                  ))}
                </dl>
              </>
            )}
            {product.imageUrl && (
              <img src={product.imageUrl} alt={[product.name, bakery?.name].filter(Boolean).join(' from ')} width={480} height={360} />
            )}
            {product.description && <p>{product.description}</p>}
          </div>
        )}
        <section aria-labelledby="pastry-reviews">
          <h2 id="pastry-reviews">Reviews</h2>
          <ReviewSummary summary={summary} formatDate={formatDate} />
          {reviews.length > 0
            ? <ReviewList key={product.id} reviews={reviews} formatDate={formatDate} />
            : <p className="pastry-none">No reviews yet. Had one? Yours would be the first.</p>}
        </section>
      </div>

      {(sameKind.length > 0 || sameBakery.length > 0) && (
        <div className="pastry-related">
          <div className="wrap section">
            {sameKind.length > 0 && (
              <Related
                id="pastry-kind"
                title={`${kind.name} at other bakeries`}
                products={sameKind}
                more={{ to: kindPath, label: 'See the full ranking' }}
                byBakery
              />
            )}
            {sameBakery.length > 0 && (
              <Related
                id="pastry-bakery"
                title={`More from ${bakery.name}`}
                products={sameBakery}
                more={{ to: bakeryPath(bakery.name), label: 'Go to the bakery' }}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default ProductProfile;
