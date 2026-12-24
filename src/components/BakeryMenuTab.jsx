import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { reviewText } from '../models/BakeryList';
import { productPath, ratingOf } from '../seo/meta';
import PastryArt from './PastryArt';
import Score from './Score';

// What a bakery makes, best rated first. "What to order" needs scores to be true.
const BakeryMenuTab = ({ products }) => (
  <section className="bakery-block" aria-labelledby="bakery-menu">
    <h2 id="bakery-menu">{ratingOf(products[0]).value ? 'What to order' : 'What they bake'}</h2>
    <ul className="row-list">
      {products.map((product) => {
        const { value, count } = ratingOf(product);
        return (
          <li key={product.id}>
            <Link className="row" to={productPath(product.id)}>
              <Score value={value} />
              <div>
                <h3>{product.name}</h3>
                {count > 0 && <p>{reviewText(count)}</p>}
              </div>
              <PastryArt art={product.art} />
            </Link>
          </li>
        );
      })}
    </ul>
  </section>
);

BakeryMenuTab.propTypes = { products: PropTypes.arrayOf(PropTypes.object).isRequired };

export default BakeryMenuTab;
