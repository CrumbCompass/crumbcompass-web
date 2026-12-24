import PageHead from '../components/PageHead';
import ReviewForm from '../components/ReviewForm';
import { useBakeryRatingViewModel } from '../viewmodels/useBakeryRatingViewModel';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

const BakeryRating = () => {
  useDocumentMeta(staticPageMeta('/bakery-rating'));
  const { ready, itemId } = useBakeryRatingViewModel();

  return (
    <>
      <PageHead title="Rate a bakery">
        <p>Pick it, score it from 1 to 10 and say what it was like.</p>
      </PageHead>
      <div className="wrap section--tight">
        <div className="review-page">
          {ready ? <ReviewForm kind="bakery" itemId={itemId} /> : <p role="status">Checking that you&apos;re logged in…</p>}
        </div>
      </div>
    </>
  );
};

export default BakeryRating;
