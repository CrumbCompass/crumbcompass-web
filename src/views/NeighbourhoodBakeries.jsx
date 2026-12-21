import { Link, useParams } from 'react-router-dom';
import { useNeighbourhoodBakeriesViewModel } from '../viewmodels/useNeighbourhoodBakeriesViewModel';
import RatingStar from '../components/RatingStar';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { bakeryPath, SITE_NAME } from '../seo/meta';
import { neighbourhoodPath } from '../seo/neighbourhoods';

// /bakeries-in/:slug, e.g. "Best bakeries in Nørrebro". Prerendered for search
// engines and AI search by scripts/prerender.mjs; this is the in-app version.
const NeighbourhoodBakeries = () => {
  const { slug } = useParams();
  const { area, postcodes, items, loading, error, pageMeta } = useNeighbourhoodBakeriesViewModel(slug);
  useDocumentMeta(pageMeta);

  if (!area) {
    return (
      <div className="container">
        <div className="rankings-header">
          <h1>Neighbourhood not found</h1>
          <p>
            See <Link to="/bakery-rankings">every bakery in Copenhagen</Link> instead.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <nav aria-label="Breadcrumbs" className="breadcrumb">
        <ol>
          <li><Link to="/">{SITE_NAME}</Link></li>
          <li><Link to="/bakery-rankings">Best bakeries in Copenhagen</Link></li>
          <li><Link to={neighbourhoodPath(area)} aria-current="page">{area.short}</Link></li>
        </ol>
      </nav>

      <div className="rankings-header">
        <p className="rankings-eyebrow">Postcode {postcodes}{area.postal.startsWith('København') ? ` ${area.postal}` : ''}</p>
        <h1>Best bakeries in {area.short}, Copenhagen</h1>
        <p>Independent bakeries in {area.name}, near {area.landmarks}, ranked by our reviewers out of 10.</p>
      </div>

      <div className="bakery-rankings">
        {loading ? (
          <div className="loading">Loading bakeries...</div>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : items.length === 0 ? (
          <div className="no-results">
            No bakeries in {area.short} yet. See <Link to="/bakery-rankings">every bakery in Copenhagen</Link>.
          </div>
        ) : (
          <ol className="bakery-list neighbourhood-list">
            {items.map(({ bakery, rating }, index) => (
              <li key={bakery.id}>
                <Link to={bakeryPath(bakery.name)} className="bakery-card">
                  <div className="bakery-rank">{index + 1}</div>
                  <div className="bakery-details">
                    <h2>{bakery.name}</h2>
                    <p className="bakery-location">{bakery.address}</p>
                    <div className="bakery-rating">
                      {rating.value && rating.count > 0 ? (
                        <>
                          <span className="rating-value">{rating.value.toFixed(1)}</span>
                          <RatingStar fill="full" />
                          <span className="review-count">
                            ({rating.count} review{rating.count === 1 ? '' : 's'})
                          </span>
                        </>
                      ) : (
                        <span className="review-count">Not rated yet</span>
                      )}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
};

export default NeighbourhoodBakeries;
