import PageHead from '../components/PageHead';
import ReviewForm from '../components/ReviewForm';
import { useProductRatingViewModel } from '../viewmodels/useProductRatingViewModel';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

const ProductRating = () => {
  useDocumentMeta(staticPageMeta('/product-rating'));
  const { ready, itemId } = useProductRatingViewModel();

  return (
    <>
      <PageHead title="Rate a pastry">
        <p>Pick it, score it from 1 to 10 and say what it was like.</p>
      </PageHead>
      <div className="wrap section--tight">
        <div className="review-page">
          {ready ? <ReviewForm kind="product" itemId={itemId} /> : <p role="status">Checking that you&apos;re logged in…</p>}
        </div>
      </div>
    </>
  );
};

export default ProductRating;
