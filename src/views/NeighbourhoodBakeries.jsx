import { Link, useParams } from 'react-router-dom';
import counter from '../assets/photos/counter.webp';
import shop from '../assets/photos/shop-pink.webp';
import seat from '../assets/photos/window.webp';
import BakeryAreas from '../components/BakeryAreas';
import BakeryRows, { BakeryRowsLoading } from '../components/BakeryRows';
import PageHead from '../components/PageHead';
import { ratingOf } from '../seo/meta';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { useNeighbourhoodBakeriesViewModel } from '../viewmodels/useNeighbourhoodBakeriesViewModel';

const BACK = { to: '/bakery-rankings', label: 'All bakeries' };
const PHOTOS = [shop, counter, seat];

// /bakeries-in/:slug, e.g. "Best bakeries in Nørrebro". Prerendered for search
// engines and AI search by scripts/prerender.mjs; this is the in-app version.
const NeighbourhoodBakeries = () => {
  const { slug } = useParams();
  const { status, retry, area, postcode, bakeries, otherAreas, pageMeta } = useNeighbourhoodBakeriesViewModel(slug);
  useDocumentMeta(pageMeta);

  if (!area) {
    return (
      <>
        <PageHead title="We don't know that neighbourhood">
          <p>Pick one below, or see every bakery in Copenhagen.</p>
          <div className="bakery-head-actions"><Link className="btn" to={BACK.to}>See all bakeries</Link></div>
        </PageHead>
        <div className="wrap section--tight"><BakeryAreas title="Neighbourhoods" areas={otherAreas} /></div>
      </>
    );
  }

  const isUnrated = status === 'ready' && !bakeries.some((b) => ratingOf(b).value);

  return (
    <>
      <PageHead title={`${isUnrated ? 'Bakeries' : 'Best bakeries'} in ${area.short}`} back={BACK} photos={PHOTOS}>
        <p>Postcode {postcode}, near {area.landmarks}.</p>
      </PageHead>

      <div className="wrap section--tight">
        {status === 'loading' && <BakeryRowsLoading rows={2} />}
        {status === 'error' && (
          <div className="empty" role="alert">
            <h2>The bakeries didn&apos;t load</h2>
            <p>We couldn&apos;t reach the list just now.</p>
            <button type="button" className="btn" onClick={retry}>Try again</button>
          </div>
        )}
        {status === 'ready' && bakeries.length === 0 && (
          <div className="empty">
            <h2>No bakeries here yet</h2>
            <p>We haven&apos;t listed one in {area.short}. There may be one nearby.</p>
            <Link className="btn" to={BACK.to}>See all bakeries</Link>
          </div>
        )}
        {bakeries.length > 0 && isUnrated && <p className="bakery-count">None rated yet.</p>}
        {bakeries.length > 0 && <BakeryRows bakeries={bakeries} />}
        <div className="bakery-after"><BakeryAreas title="Other neighbourhoods" areas={otherAreas} /></div>
      </div>
    </>
  );
};

export default NeighbourhoodBakeries;
