import { Link } from 'react-router-dom';
import PageHead from '../components/PageHead';
import PhotoWindow from '../components/PhotoWindow';
import RateButton from '../components/RateButton';
import Score from '../components/Score';
import { staticPageMeta } from '../seo/meta';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { useProductCategoryViewModel } from '../viewmodels/useProductCategoryViewModel';

const bakeryText = (count) => `${count} ${count === 1 ? 'bakery' : 'bakeries'}`;

// Three or more: the first window is a double one, and the last fills up its row (4 across,
// 2 on a phone). One or two just share the width.
const span = (index, total, across) => {
  if (total < 3) return 1;
  const rest = index === total - 1 ? (across - ((total + 1) % across)) % across : 0;
  return (index === 0 ? 2 : 1) + rest;
};

// A street of windows: one per kind of pastry.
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
            : 'Every window opens a ranking: who bakes it, and what people gave it out of 10.'}
        </p>
        {isEmpty && (
          <div className="kind-rate">
            <RateButton type="bakery">Rate a bakery</RateButton>
            <Link className="btn btn-secondary" to="/bakery-rankings">See all bakeries</Link>
          </div>
        )}
      </PageHead>

      {!(isEmpty && categories.length === 0) && <div className="kind-street wrap">
        <p className="visually-hidden" role="status">{status === 'loading' ? 'Loading pastries' : ''}</p>
        {status === 'loading' && (
          <ul className="kind-windows" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((i) => <li key={i} style={{ '--wide': span(i, 6, 4), '--phone': span(i, 6, 2) }}><div className="skeleton" /></li>)}
          </ul>
        )}
        {status === 'error' && (
          <div className="empty" role="alert">
            <h2>The pastries didn&apos;t load</h2>
            <p>We couldn&apos;t reach the list just now.</p>
            <button type="button" className="btn" onClick={retry}>Try again</button>
          </div>
        )}
        {categories.map((category) => (
          <section key={category.id} aria-labelledby={`kind-${category.id}`} data-few={category.kinds.length < 3 ? category.kinds.length : undefined}>
            <div className="kind-heading">
              <h2 id={`kind-${category.id}`}>{category.name}</h2>
              <Link to={category.path}>All {category.name.toLowerCase()}, ranked</Link>
            </div>
            <ul className="kind-windows">
              {category.kinds.map((kind, i) => (
                <li key={kind.id} style={{ '--wide': span(i, category.kinds.length, 4), '--phone': span(i, category.kinds.length, 2) }}>
                  <Link to={kind.path}>
                    <PhotoWindow art={kind.art} name={kind.name}>
                      <div className="kind-name">
                        <h3>{kind.name}</h3>
                        {kind.bakeryCount > 0 && (
                          <p><Score value={kind.top} /> {kind.top ? `${kind.bakeryCount > 1 ? 'best of' : 'at'} ${bakeryText(kind.bakeryCount)}` : `At ${bakeryText(kind.bakeryCount)}`}</p>
                        )}
                        {hasProducts && kind.bakeryCount === 0 && <p>No bakery listed yet</p>}
                      </div>
                    </PhotoWindow>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>}
    </>
  );
};

export default ProductCategorySelection;
