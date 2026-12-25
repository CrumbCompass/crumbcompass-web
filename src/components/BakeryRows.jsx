import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { addressOf, areaOf, reviewText } from '../models/catalogue';
import { bakeryPath, ratingOf } from '../seo/meta';
import PastryArt from './PastryArt';
import Score from './Score';

// Ruled list of bakeries: score, name, address and the best rated pastry there.
const BakeryRows = ({ bakeries }) => (
  <ol className="row-list bakery-rows">
    {bakeries.map((bakery) => {
      const { value, count } = ratingOf(bakery);
      const facts = [bakery.part && `${bakery.part.name} ${bakery.part.value.toFixed(1)}`, bakery.best && `Best rated: ${bakery.best.name.toLowerCase()}`, count > 0 && reviewText(count)].filter(Boolean);
      return (
        <li key={bakery.id}>
          <Link className="row" to={bakeryPath(bakery.name)}>
            <Score value={value} />
            <div>
              <h2>{bakery.name}</h2>
              <p>{[addressOf(bakery), areaOf(bakery)].filter(Boolean).join(', ')}</p>
              {facts.length > 0 && <p>{facts.join('. ')}</p>}
            </div>
            {bakery.best?.art && <PastryArt art={bakery.best.art} />}
          </Link>
        </li>
      );
    })}
  </ol>
);

BakeryRows.propTypes = { bakeries: PropTypes.arrayOf(PropTypes.object).isRequired };

// Same height as the rows, so the page doesn't jump when they arrive
export const BakeryRowsLoading = ({ rows = 5 }) => (
  <div className="bakery-rows-loading">
    <p className="visually-hidden" role="status">Loading</p>
    {Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton" aria-hidden="true" />)}
  </div>
);

BakeryRowsLoading.propTypes = { rows: PropTypes.number };

export default BakeryRows;
