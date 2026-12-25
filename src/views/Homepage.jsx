/* Direction: Open window.
   THESIS          Walking past bakery windows. You stop at the one that has what you want.
   OWN-WORLD       Morning light on a Copenhagen street: wheat, saffron, crust, real photos.
   STORY           Search, or open a window; see who does it best; go there; score it.
   FIRST VIEWPORT  One search field and five windows, one of them open.
   FORM            Photo windows on plain wheat, ruled lists, saffron for what you act on. */
import BakeryBrowser from '../components/BakeryBrowser';
import HomeWindows from '../components/HomeWindows';
import ScorePicks from '../components/ScorePicks';
import SearchPanel from '../components/SearchPanel';
import { staticPageMeta } from '../seo/meta';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { useHomeViewModel } from '../viewmodels/useHomeViewModel';

const HomePage = () => {
  useDocumentMeta(staticPageMeta('/'));
  const { list, windows, hasProducts } = useHomeViewModel();

  return (
    <>
      <div className="home-find wrap">
        <h1>Find your <em>next bakery</em></h1>
        <SearchPanel label="Search Copenhagen" />
      </div>
      <HomeWindows windows={windows} status={list.status} retry={list.retry} />

      <div className="wrap section">
        <BakeryBrowser list={list} title="All bakeries" limit={8} />
      </div>

      <section className="home-rate" aria-labelledby="home-rate">
        <div className="wrap">
          <h2 id="home-rate">Had a good one <em>this morning?</em></h2>
          <p>Give {hasProducts ? 'the pastry' : 'the bakery'} a score from 1 to 10. That is how the next person finds it.</p>
          <ScorePicks type={hasProducts ? 'product' : 'bakery'} />
        </div>
      </section>
    </>
  );
};

export default HomePage;
