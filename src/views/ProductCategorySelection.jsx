import { Link } from 'react-router-dom';
import PageHead from '../components/PageHead';
import Plate from '../components/Plate';
import RateButton from '../components/RateButton';
import Score from '../components/Score';
import { staticPageMeta } from '../seo/meta';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { useProductCategoryViewModel } from '../viewmodels/useProductCategoryViewModel';

const bakeryText = (count) => `${count} ${count === 1 ? 'bakery' : 'bakeries'}`;

// The table seen from above: one plate per kind, on the same cobalt as the page head.
const ProductCategorySelection = () => {
  useDocumentMeta(staticPageMeta('/product-categories'));
  const { status, retry, categories, hasProducts } = useProductCategoryViewModel();
  const isEmpty = status === 'ready' && !hasProducts;

  return (
    <>
      <PageHead title="Pick a pastry">
        <p>
          {isEmpty
            ? 'No pastry has a score yet. Until then, start with the bakery you know best.'
            : 'Every plate opens a ranking: who bakes it, and what people gave it out of 10.'}
        </p>
        {isEmpty && <div className="kind-rate"><RateButton type="bakery">Rate a bakery</RateButton></div>}
      </PageHead>

      <div className="kind-table on-cobalt">
        <div className="wrap">
          <p className="visually-hidden" role="status">{status === 'loading' ? 'Loading pastries' : ''}</p>
          {status === 'loading' && (
            <ul className="kind-plates" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6].map((i) => <li key={i}><div className="skeleton" /></li>)}
            </ul>
          )}
          {status === 'error' && (
            <div className="kind-note" role="alert">
              <p>We couldn&apos;t reach the list of pastries just now.</p>
              <button type="button" className="btn" onClick={retry}>Try again</button>
            </div>
          )}
          {status === 'ready' && categories.length === 0 && (
            <div className="kind-note">
              <p>The table isn&apos;t set yet: no kinds of pastry are listed.</p>
              <Link className="btn btn-secondary" to="/bakery-rankings">See all bakeries</Link>
            </div>
          )}
          {categories.length > 0 && (
            <div className="kind-categories">
              {categories.map((category) => (
                <section
                  key={category.id}
                  aria-labelledby={`kind-${category.id}`}
                  style={{ '--kinds': Math.min(category.kinds.length, 3), '--kinds-phone': Math.min(category.kinds.length, 2) }}
                >
                  <div className="kind-heading">
                    <h2 id={`kind-${category.id}`}>{category.name}</h2>
                    <Link to={category.path}>All {category.name.toLowerCase()}, ranked</Link>
                  </div>
                  <ul className="kind-plates">
                    {category.kinds.map((kind) => (
                      <li key={kind.id}>
                        <Link to={kind.path}>
                          <Plate priority={false} art={kind.art} rim={kind.top ? `${kind.name}  ✦  ${kind.top.toFixed(1)} out of 10` : kind.name} />
                          <h3>{kind.name}</h3>
                          {kind.bakeryCount > 0 && (
                            <p><Score value={kind.top} /> {kind.top ? `best of ${bakeryText(kind.bakeryCount)}` : `At ${bakeryText(kind.bakeryCount)}`}</p>
                          )}
                          {hasProducts && kind.bakeryCount === 0 && <p>No bakery listed yet</p>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ProductCategorySelection;
