import counter from '../assets/photos/counter.webp';
import shop from '../assets/photos/shop-pink.webp';
import seat from '../assets/photos/window.webp';
import BakeryAreas from '../components/BakeryAreas';
import BakeryBrowser from '../components/BakeryBrowser';
import PageHead from '../components/PageHead';
import RateButton from '../components/RateButton';
import { staticPageMeta } from '../seo/meta';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { useBakeryRankingsViewModel } from '../viewmodels/useBakeryRankingsViewModel';

const PHOTOS = [counter, seat, shop];

const BakeryRankings = () => {
  useDocumentMeta(staticPageMeta('/bakery-rankings'));
  const list = useBakeryRankingsViewModel();

  return (
    <>
      <PageHead title={`${list.unrated ? 'Bakeries' : 'Best bakeries'} in Copenhagen`} photos={PHOTOS}>
        <p>{list.unrated ? 'No scores yet. The first bakery you rate goes to the top.' : 'Scored from 1 to 10 by the people who eat there.'}</p>
      </PageHead>

      <div className="wrap section--tight">
        <BakeryBrowser list={list} title="Narrow it down" />
        {list.status === 'ready' && list.total > 0 && (
          <div className="bakery-after">
            <BakeryAreas title="By neighbourhood" areas={list.areas} />
            <div>
              <h2>Know one of these?</h2>
              <p>Your score helps the next person choose.</p>
              <RateButton type="bakery">Rate a bakery</RateButton>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default BakeryRankings;
