import { Link, useParams } from 'react-router-dom';
import BakeryMenuTab from '../components/BakeryMenuTab';
import BakeryReviews from '../components/BakeryReviews';
import { BakeryRowsLoading } from '../components/BakeryRows';
import PageHead from '../components/PageHead';
import RateButton from '../components/RateButton';
import Score from '../components/Score';
import { reviewText } from '../models/BakeryList';
import { addressOf } from '../models/catalogue';
import { ratingOf } from '../seo/meta';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { useBakeryProfileViewModel } from '../viewmodels/useBakeryProfileViewModel';

const BACK = { to: '/bakery-rankings', label: 'All bakeries' };

const BakeryProfile = () => {
  const { bakeryName } = useParams();
  const {
    status, retry, pageMeta, bakery, products, area, website, map,
    reviewStatus, retryReviews, reviews, moreReviews, showMoreReviews, subScores, summary, formatDate,
  } = useBakeryProfileViewModel(bakeryName);
  useDocumentMeta(pageMeta);

  if (status === 'loading') {
    return (
      <>
        <PageHead title="Finding the bakery" back={BACK} plate={{ rim: 'Copenhagen' }} />
        <div className="wrap section--tight"><BakeryRowsLoading rows={3} /></div>
      </>
    );
  }

  if (status === 'error') {
    return (
      <PageHead title="This bakery didn't load" back={BACK}>
        <p role="alert">We couldn&apos;t reach the bakery list just now.</p>
        <div className="bakery-head-actions"><button type="button" className="btn" onClick={retry}>Try again</button></div>
      </PageHead>
    );
  }

  if (status === 'missing') {
    return (
      <PageHead title="We don't know that bakery">
        <p>The link may be old, or the bakery isn&apos;t listed yet.</p>
        <div className="bakery-head-actions"><Link className="btn" to={BACK.to}>See all bakeries</Link></div>
      </PageHead>
    );
  }

  const { value, count } = ratingOf(bakery);
  const [first] = products;
  const best = first && ratingOf(first).value ? first : null;
  // The photo shows the kind of pastry, so the rim never names the bakery
  const plate = best
    ? { art: best.art, rim: `${best.name}  ✦  ${ratingOf(best).value.toFixed(1)} out of 10  ✦  Copenhagen` }
    : { rim: area ? `${area.name}  ✦  Copenhagen` : 'Copenhagen' };

  return (
    <>
      <PageHead title={bakery.name} back={BACK} plate={plate}>
        <p>
          {[addressOf(bakery), bakery.zipCode].filter(Boolean).join(', ')}
          {area && <> <Link className="bakery-head-area" to={area.path}>{area.name}</Link></>}
        </p>
        <div className="bakery-head-score">
          <Score value={value} large />
          {count > 0 && <span>{reviewText(count)}</span>}
        </div>
        <div className="bakery-head-actions">
          <RateButton type="bakery" item={bakery}>Rate this bakery</RateButton>
          <a href={map}>Open in Google Maps</a>
          {website && <a href={website.url} rel="noopener">{website.label}</a>}
        </div>
      </PageHead>

      <div className="wrap section bakery-blocks">
        {products.length > 0 && <BakeryMenuTab products={products} />}
        <BakeryReviews
          bakery={bakery}
          status={reviewStatus}
          retry={retryReviews}
          reviews={reviews}
          more={moreReviews}
          showMore={showMoreReviews}
          subScores={subScores}
          summary={summary}
          formatDate={formatDate}
        />
      </div>
    </>
  );
};

export default BakeryProfile;
