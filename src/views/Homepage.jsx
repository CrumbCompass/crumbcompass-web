import { Link } from 'react-router-dom';
import { useHomeViewModel } from '../viewmodels/useHomeViewModel';
import { useFacetedSearchViewModel } from '../viewmodels/useFacetedSearchViewModel';
import FacetedSearch from '../components/FacetedSearch';
import RatingStar from '../components/RatingStar';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

const HomePage = () => {
  useDocumentMeta(staticPageMeta('/'));
  const {
    topBakeries,
    loading: topBakeriesLoading,
    getBakeryDescription,
  } = useHomeViewModel();

  const {
    searchResults,
    isLoading: searchResultsLoading,
    handleSearch,
    formatBakeryNameForUrl,
    resetFilters,
    hasSearched
  } = useFacetedSearchViewModel();

  const isLoading = searchResultsLoading || topBakeriesLoading;

  // Helper function to get proper bakery rating
  const getDisplayRating = (bakery) => {
    // Try to get rating from different possible sources
    let rating = 0;

    if (typeof bakery.average_rating === 'number') {
      rating = bakery.average_rating;
    } else if (bakery.ratings && typeof bakery.ratings.overall === 'number') {
      rating = bakery.ratings.overall;
    }

    // Always divide by 2 to convert from 10-scale to 5-scale
    return rating.toFixed(1);
  };

  // Render a single Morning Light bakery card (preserves all data bindings + navigation)
  // The first card image is usually the page's largest paint: load it first.
  // Cards below the first row load lazily. (React 18 needs lowercase fetchpriority.)
  const renderBakeryCard = (bakery, index) => (
    <Link
      to={`/bakery/${encodeURIComponent(formatBakeryNameForUrl(bakery.name))}`}
      key={bakery.id}
      className="cc-card"
    >
      <div className="cc-card-tile">
        {bakery.imageUrl ? (
          <img
            src={bakery.imageUrl}
            alt={bakery.name}
            className="cc-card-img"
            width={400}
            height={152}
            decoding="async"
            loading={index < 3 ? 'eager' : 'lazy'}
            fetchpriority={index === 0 ? 'high' : undefined}
          />
        ) : (
          <div className="cc-card-ph" aria-hidden="true"></div>
        )}
      </div>
      <div className="cc-card-body">
        <h3 className="cc-card-name">{bakery.name}</h3>
        <p className="cc-card-desc">{getBakeryDescription(bakery)}</p>
        <div className="cc-card-ft">
          <span className="cc-sc"><RatingStar fill="full" /> {getDisplayRating(bakery)}</span>
          <span className="cc-card-rev">{bakery.review_count || 0} reviews</span>
        </div>
      </div>
    </Link>
  );

  return (
    <div className="container">
      {/* Hero section with golden light-wash and search */}
      <section className="cc-hero" aria-labelledby="cc-hero-h">
        <div className="cc-hero-in">
          <p className="cc-eyebrow">Copenhagen's bakery guide</p>
          <h1 id="cc-hero-h">Find the <em>perfect</em> bakery morning</h1>
          <p className="cc-hero-sub">
            Browse Copenhagen's bakeries and pastries, rated out of 10,
            so you always know what to bite into next.
          </p>
        </div>

        {/* Enhanced Faceted Search Component */}
        <FacetedSearch onSearch={handleSearch} />
      </section>

      {/* Promotional card section - only show when not in search mode */}
      {!hasSearched && (
        <section className="cc-promo">
          <div className="cc-promo-in">
            <p className="cc-sec-lbl">Pastry rankings</p>
            <h2>Discover your perfect pastry</h2>
            <p className="cc-promo-txt">
              Explore top-rated bakery creations tailored to your taste preferences
              with our curated rankings.
            </p>
            <Link to="/product-categories" className="cc-btn">View rankings</Link>
          </div>
        </section>
      )}

      {/* Results section */}
      <section className={`cc-results ${hasSearched ? 'search-active' : ''}`}>
        {hasSearched ? (
          <>
            <div className="cc-sec-hd">
              <div>
                <p className="cc-sec-lbl">Search results</p>
                <h2>Bakeries matching your search</h2>
                <p className="cc-results-count">
                  Found {searchResults.length} bakeries matching your criteria
                </p>
              </div>

              <button
                className="cc-reset"
                onClick={() => resetFilters()}
              >
                Reset filters
              </button>
            </div>

            {isLoading ? (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading bakeries...</p>
              </div>
            ) : searchResults.length > 0 ? (
              <div className="cc-grid">
                {searchResults.map((bakery, i) => renderBakeryCard(bakery, i))}
              </div>
            ) : (
              <div className="no-bakeries-message">
              </div>
            )}
          </>
        ) : (
          /* Featured Bakeries Display (non-search) */
          <>
            <div className="cc-sec-hd">
              <div>
                <p className="cc-sec-lbl">Featured this week</p>
                <h2>Copenhagen's coziest bakeries</h2>
              </div>
            </div>

            {isLoading ? (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading bakeries...</p>
              </div>
            ) : topBakeries.length > 0 ? (
              <>
                <div className="cc-grid">
                  {topBakeries.map((bakery, i) => renderBakeryCard(bakery, i))}
                </div>

                {/* View All Bakeries button */}
                <div className="cc-view-all">
                  <Link to="/bakery-rankings" className="cc-btn-outline">
                    View all bakeries
                  </Link>
                </div>
              </>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
};

export default HomePage;
